import { Router } from "express";
import { db } from "@workspace/db";
import { reservationsTable, devicesTable, sessionsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router = Router();

function serializeReservation(r: typeof reservationsTable.$inferSelect, deviceName?: string | null, hasConflict = false) {
  return {
    ...r,
    startTime: r.startTime.toISOString(),
    endTime: r.endTime ? r.endTime.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
    deviceName: deviceName ?? null,
    hasConflict,
  };
}

// GET /api/reservations
router.get("/", async (req, res) => {
  try {
    const { deviceId, date } = req.query;
    const conditions = [];
    if (deviceId) conditions.push(eq(reservationsTable.deviceId, parseInt(deviceId as string)));

    const reservations = await db.select({ r: reservationsTable, deviceName: devicesTable.name })
      .from(reservationsTable)
      .leftJoin(devicesTable, eq(reservationsTable.deviceId, devicesTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(reservationsTable.startTime))
      .limit(200);

    res.json(reservations.map(({ r, deviceName }) => serializeReservation(r, deviceName)));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/reservations
router.post("/", async (req, res) => {
  try {
    const { deviceId, customerName, customerId, startTime, endTime, playerCount, notes } = req.body;

    const [reservation] = await db.insert(reservationsTable).values({
      deviceId,
      customerName: customerName ?? null,
      customerId: customerId ?? null,
      startTime: new Date(startTime),
      endTime: endTime ? new Date(endTime) : null,
      playerCount: playerCount ?? 1,
      notes: notes ?? null,
      status: "pending",
    }).returning();

    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, deviceId));
    res.status(201).json(serializeReservation(reservation, device?.name));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/reservations/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [result] = await db.select({ r: reservationsTable, deviceName: devicesTable.name })
      .from(reservationsTable)
      .leftJoin(devicesTable, eq(reservationsTable.deviceId, devicesTable.id))
      .where(eq(reservationsTable.id, id));
    if (!result) return void res.status(404).json({ error: "Not found" });
    res.json(serializeReservation(result.r, result.deviceName));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/reservations/:id
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { customerName, startTime, endTime, playerCount, notes, status } = req.body;
    const updates: Record<string, unknown> = {};
    if (customerName !== undefined) updates.customerName = customerName;
    if (startTime !== undefined) updates.startTime = new Date(startTime);
    if (endTime !== undefined) updates.endTime = endTime ? new Date(endTime) : null;
    if (playerCount !== undefined) updates.playerCount = playerCount;
    if (notes !== undefined) updates.notes = notes;
    if (status !== undefined) updates.status = status;
    const [reservation] = await db.update(reservationsTable).set(updates).where(eq(reservationsTable.id, id)).returning();
    if (!reservation) return void res.status(404).json({ error: "Not found" });
    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, reservation.deviceId));
    res.json(serializeReservation(reservation, device?.name));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/reservations/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(reservationsTable).where(eq(reservationsTable.id, id));
    res.status(204).end();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/reservations/:id/start
router.post("/:id/start", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [reservation] = await db.select().from(reservationsTable).where(eq(reservationsTable.id, id));
    if (!reservation) return void res.status(404).json({ error: "Not found" });

    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, reservation.deviceId));
    if (!device) return void res.status(404).json({ error: "Device not found" });

    const hourly = parseFloat(device.hourlyPrice);
    const additional = parseFloat(device.additionalPlayerPrice);
    const now = new Date();
    const endTime = reservation.endTime;
    let durationMinutes: number | null = null;
    let totalPrice = 0;

    if (endTime) {
      durationMinutes = Math.round((endTime.getTime() - now.getTime()) / 60000);
      if (durationMinutes > 0) {
        totalPrice = parseFloat((hourly * durationMinutes / 60 + additional * Math.max(0, reservation.playerCount - 1) * durationMinutes / 60).toFixed(2));
      }
    }

    const [session] = await db.insert(sessionsTable).values({
      deviceId: reservation.deviceId,
      customerName: reservation.customerName,
      customerId: reservation.customerId,
      sessionType: endTime ? "manual" : "open",
      playerCount: reservation.playerCount,
      startTime: now,
      endTime: endTime ?? null,
      durationMinutes,
      totalPrice: String(totalPrice),
      paidAmount: "0",
      paymentStatus: "unpaid",
      status: "active",
      notes: reservation.notes,
      reservationId: id,
    }).returning();

    await db.update(devicesTable).set({ currentSessionId: session.id }).where(eq(devicesTable.id, reservation.deviceId));
    await db.update(reservationsTable).set({ status: "active" }).where(eq(reservationsTable.id, id));

    res.status(201).json({
      ...session,
      totalPrice: parseFloat(session.totalPrice as string),
      paidAmount: parseFloat(session.paidAmount as string),
      startTime: session.startTime.toISOString(),
      endTime: session.endTime ? session.endTime.toISOString() : null,
      createdAt: session.createdAt.toISOString(),
      deviceName: device.name,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
