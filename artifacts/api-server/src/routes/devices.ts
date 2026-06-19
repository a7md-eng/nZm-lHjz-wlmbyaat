import { Router } from "express";
import { db } from "@workspace/db";
import { devicesTable, sessionsTable } from "@workspace/db";
import { eq, asc, inArray } from "drizzle-orm";

const router = Router();

// Compute device status
async function computeDeviceStatus(device: typeof devicesTable.$inferSelect): Promise<string> {
  if (device.isPaused) return "paused";
  if (!device.currentSessionId) {
    // Check for upcoming reservations
    return "available";
  }
  // Check session time remaining
  const session = await db.select().from(sessionsTable).where(eq(sessionsTable.id, device.currentSessionId!)).limit(1);
  if (!session[0]) return "available";
  const s = session[0];
  if (s.endTime) {
    const now = new Date();
    const end = new Date(s.endTime);
    const diffMin = (end.getTime() - now.getTime()) / 60000;
    if (diffMin <= 0) return "expired";
    if (diffMin <= 10) return "ending_soon";
  }
  return "active";
}

// GET /api/devices
router.get("/", async (req, res) => {
  try {
    const devices = await db.select().from(devicesTable).orderBy(asc(devicesTable.sortOrder), asc(devicesTable.id));
    const result = await Promise.all(devices.map(async (d) => ({
      ...d,
      hourlyPrice: parseFloat(d.hourlyPrice),
      additionalPlayerPrice: parseFloat(d.additionalPlayerPrice),
      status: await computeDeviceStatus(d),
    })));
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/devices
router.post("/", async (req, res) => {
  try {
    const { name, category, hourlyPrice, additionalPlayerPrice, maxPlayers, notes, isActive } = req.body;
    const maxSort = await db.select({ s: devicesTable.sortOrder }).from(devicesTable).orderBy(asc(devicesTable.sortOrder));
    const nextSort = maxSort.length > 0 ? Math.max(...maxSort.map(r => r.s)) + 1 : 0;
    const [device] = await db.insert(devicesTable).values({
      name, category,
      hourlyPrice: String(hourlyPrice),
      additionalPlayerPrice: String(additionalPlayerPrice ?? 0),
      maxPlayers: maxPlayers ?? 1,
      notes: notes ?? null,
      isActive: isActive !== false,
      sortOrder: nextSort,
    }).returning();
    res.status(201).json({ ...device, hourlyPrice: parseFloat(device.hourlyPrice), additionalPlayerPrice: parseFloat(device.additionalPlayerPrice), status: "available" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/devices/pause-all
router.post("/pause-all", async (req, res) => {
  try {
    await db.update(devicesTable).set({ isPaused: true });
    res.status(204).end();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/devices/resume-all
router.post("/resume-all", async (req, res) => {
  try {
    await db.update(devicesTable).set({ isPaused: false });
    res.status(204).end();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/devices/reorder
router.patch("/reorder", async (req, res) => {
  try {
    const { order } = req.body as { order: number[] };
    await Promise.all(order.map((id, idx) =>
      db.update(devicesTable).set({ sortOrder: idx }).where(eq(devicesTable.id, id))
    ));
    res.status(204).end();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/devices/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, id));
    if (!device) return void res.status(404).json({ error: "Not found" });
    res.json({ ...device, hourlyPrice: parseFloat(device.hourlyPrice), additionalPlayerPrice: parseFloat(device.additionalPlayerPrice), status: await computeDeviceStatus(device) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/devices/:id
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, category, hourlyPrice, additionalPlayerPrice, maxPlayers, notes, isActive, sortOrder } = req.body;
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (category !== undefined) updates.category = category;
    if (hourlyPrice !== undefined) updates.hourlyPrice = String(hourlyPrice);
    if (additionalPlayerPrice !== undefined) updates.additionalPlayerPrice = String(additionalPlayerPrice);
    if (maxPlayers !== undefined) updates.maxPlayers = maxPlayers;
    if (notes !== undefined) updates.notes = notes;
    if (isActive !== undefined) updates.isActive = isActive;
    if (sortOrder !== undefined) updates.sortOrder = sortOrder;
    const [device] = await db.update(devicesTable).set(updates).where(eq(devicesTable.id, id)).returning();
    if (!device) return void res.status(404).json({ error: "Not found" });
    res.json({ ...device, hourlyPrice: parseFloat(device.hourlyPrice), additionalPlayerPrice: parseFloat(device.additionalPlayerPrice), status: await computeDeviceStatus(device) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/devices/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(devicesTable).where(eq(devicesTable.id, id));
    res.status(204).end();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/devices/:id/pause
router.post("/:id/pause", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [device] = await db.update(devicesTable).set({ isPaused: true }).where(eq(devicesTable.id, id)).returning();
    if (!device) return void res.status(404).json({ error: "Not found" });
    res.json({ ...device, hourlyPrice: parseFloat(device.hourlyPrice), additionalPlayerPrice: parseFloat(device.additionalPlayerPrice), status: "paused" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/devices/:id/resume
router.post("/:id/resume", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [device] = await db.update(devicesTable).set({ isPaused: false }).where(eq(devicesTable.id, id)).returning();
    if (!device) return void res.status(404).json({ error: "Not found" });
    res.json({ ...device, hourlyPrice: parseFloat(device.hourlyPrice), additionalPlayerPrice: parseFloat(device.additionalPlayerPrice), status: await computeDeviceStatus(device) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
