import { Router } from "express";
import { db } from "@workspace/db";
import { sessionsTable, devicesTable, customersTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";

const router = Router();

function calcPrice(hourlyPrice: number, additionalPlayerPrice: number, playerCount: number, durationMinutes: number): number {
  const basePerHour = hourlyPrice + (additionalPlayerPrice * Math.max(0, playerCount - 1));
  return parseFloat((basePerHour * durationMinutes / 60).toFixed(2));
}

function serializeSession(s: typeof sessionsTable.$inferSelect, deviceName?: string | null) {
  return {
    ...s,
    totalPrice: parseFloat(s.totalPrice as string),
    paidAmount: parseFloat(s.paidAmount as string),
    startTime: s.startTime.toISOString(),
    endTime: s.endTime ? s.endTime.toISOString() : null,
    createdAt: s.createdAt.toISOString(),
    deviceName: deviceName ?? null,
  };
}

// GET /api/sessions
router.get("/", async (req, res) => {
  try {
    const { deviceId, status, date } = req.query;
    const conditions = [];
    if (deviceId) conditions.push(eq(sessionsTable.deviceId, parseInt(deviceId as string)));
    if (status) conditions.push(eq(sessionsTable.status, status as "active" | "paused" | "ended" | "archived"));

    const sessions = await db.select({
      session: sessionsTable,
      deviceName: devicesTable.name,
    })
      .from(sessionsTable)
      .leftJoin(devicesTable, eq(sessionsTable.deviceId, devicesTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(sessionsTable.createdAt))
      .limit(200);

    res.json(sessions.map(r => serializeSession(r.session, r.deviceName)));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/sessions
router.post("/", async (req, res) => {
  try {
    const { deviceId, customerName, customerId, sessionType, playerCount, startTime, endTime, durationMinutes, totalPrice, notes, reservationId } = req.body;

    // Get device pricing
    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, deviceId));
    if (!device) return void res.status(404).json({ error: "Device not found" });

    const hourly = parseFloat(device.hourlyPrice);
    const additional = parseFloat(device.additionalPlayerPrice);
    const players = playerCount ?? 1;

    let finalPrice = totalPrice ?? 0;
    let finalDuration = durationMinutes ?? null;

    if (sessionType === "hourly" && durationMinutes) {
      finalPrice = calcPrice(hourly, additional, players, durationMinutes);
    } else if (sessionType === "manual" && startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);
      finalDuration = Math.round((end.getTime() - start.getTime()) / 60000);
      finalPrice = calcPrice(hourly, additional, players, finalDuration);
    } else if (sessionType === "fixed" && totalPrice !== undefined) {
      finalPrice = totalPrice;
    }

    const [session] = await db.insert(sessionsTable).values({
      deviceId,
      customerName: customerName ?? null,
      customerId: customerId ?? null,
      sessionType,
      playerCount: players,
      startTime: new Date(startTime),
      endTime: endTime ? new Date(endTime) : null,
      durationMinutes: finalDuration,
      totalPrice: String(finalPrice),
      paidAmount: "0",
      paymentStatus: "unpaid",
      status: "active",
      notes: notes ?? null,
      reservationId: reservationId ?? null,
    }).returning();

    // Update device currentSessionId
    await db.update(devicesTable).set({ currentSessionId: session.id }).where(eq(devicesTable.id, deviceId));

    // Create/update customer if name provided
    if (customerName && !customerId) {
      const existing = await db.select().from(customersTable).where(sql`lower(${customersTable.name}) = lower(${customerName})`).limit(1);
      if (!existing[0]) {
        await db.insert(customersTable).values({ name: customerName });
      }
    }

    res.status(201).json(serializeSession(session, device.name));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/sessions/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [result] = await db.select({ session: sessionsTable, deviceName: devicesTable.name })
      .from(sessionsTable)
      .leftJoin(devicesTable, eq(sessionsTable.deviceId, devicesTable.id))
      .where(eq(sessionsTable.id, id));
    if (!result) return void res.status(404).json({ error: "Not found" });
    res.json(serializeSession(result.session, result.deviceName));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/sessions/:id
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { customerName, playerCount, endTime, durationMinutes, totalPrice, notes, status } = req.body;
    const updates: Record<string, unknown> = {};
    if (customerName !== undefined) updates.customerName = customerName;
    if (playerCount !== undefined) updates.playerCount = playerCount;
    if (endTime !== undefined) updates.endTime = endTime ? new Date(endTime) : null;
    if (durationMinutes !== undefined) updates.durationMinutes = durationMinutes;
    if (totalPrice !== undefined) updates.totalPrice = String(totalPrice);
    if (notes !== undefined) updates.notes = notes;
    if (status !== undefined) updates.status = status;
    const [session] = await db.update(sessionsTable).set(updates).where(eq(sessionsTable.id, id)).returning();
    if (!session) return void res.status(404).json({ error: "Not found" });
    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, session.deviceId));
    res.json(serializeSession(session, device?.name));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/sessions/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, id));
    if (session) {
      await db.update(devicesTable).set({ currentSessionId: null }).where(eq(devicesTable.currentSessionId, id));
    }
    await db.delete(sessionsTable).where(eq(sessionsTable.id, id));
    res.status(204).end();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/sessions/:id/end
router.post("/:id/end", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, id));
    if (!existing) return void res.status(404).json({ error: "Not found" });

    const endTime = req.body?.endTime ? new Date(req.body.endTime) : new Date();
    const durationMinutes = Math.round((endTime.getTime() - existing.startTime.getTime()) / 60000);

    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, existing.deviceId));
    const hourly = device ? parseFloat(device.hourlyPrice) : 0;
    const additional = device ? parseFloat(device.additionalPlayerPrice) : 0;
    const totalPrice = existing.sessionType === "open"
      ? calcPrice(hourly, additional, existing.playerCount, durationMinutes)
      : parseFloat(existing.totalPrice as string);

    const [session] = await db.update(sessionsTable).set({
      endTime,
      durationMinutes,
      totalPrice: String(totalPrice),
      status: "ended",
    }).where(eq(sessionsTable.id, id)).returning();

    await db.update(devicesTable).set({ currentSessionId: null }).where(eq(devicesTable.id, existing.deviceId));

    res.json(serializeSession(session, device?.name));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/sessions/:id/extend
router.post("/:id/extend", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { minutes } = req.body;
    const [existing] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, id));
    if (!existing) return void res.status(404).json({ error: "Not found" });

    const newDuration = (existing.durationMinutes ?? 0) + minutes;
    const newEndTime = existing.endTime
      ? new Date(existing.endTime.getTime() + minutes * 60000)
      : null;

    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, existing.deviceId));
    const hourly = device ? parseFloat(device.hourlyPrice) : 0;
    const additional = device ? parseFloat(device.additionalPlayerPrice) : 0;
    const newPrice = calcPrice(hourly, additional, existing.playerCount, newDuration);

    const [session] = await db.update(sessionsTable).set({
      durationMinutes: newDuration,
      endTime: newEndTime,
      totalPrice: String(newPrice),
    }).where(eq(sessionsTable.id, id)).returning();

    res.json(serializeSession(session, device?.name));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/sessions/:id/move
router.post("/:id/move", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { targetDeviceId } = req.body;
    const [existing] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, id));
    if (!existing) return void res.status(404).json({ error: "Not found" });

    // Clear old device
    await db.update(devicesTable).set({ currentSessionId: null }).where(eq(devicesTable.id, existing.deviceId));

    // Move session
    const [session] = await db.update(sessionsTable).set({ deviceId: targetDeviceId }).where(eq(sessionsTable.id, id)).returning();

    // Set new device
    await db.update(devicesTable).set({ currentSessionId: id }).where(eq(devicesTable.id, targetDeviceId));

    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, targetDeviceId));
    res.json(serializeSession(session, device?.name));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/sessions/:id/pay
router.post("/:id/pay", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { amount, paymentStatus } = req.body;
    const [session] = await db.update(sessionsTable).set({
      paidAmount: String(amount),
      paymentStatus,
    }).where(eq(sessionsTable.id, id)).returning();
    if (!session) return void res.status(404).json({ error: "Not found" });
    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, session.deviceId));
    res.json(serializeSession(session, device?.name));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
