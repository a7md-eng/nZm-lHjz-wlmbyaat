import { Router } from "express";
import { db } from "@workspace/db";
import { sessionsTable, devicesTable, customersTable } from "@workspace/db";
import { eq, gte, and, sql } from "drizzle-orm";

const router = Router();

// GET /api/stats/dashboard
router.get("/dashboard", async (req, res) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const todaySessions = await db.select().from(sessionsTable)
      .where(gte(sessionsTable.startTime, startOfDay));

    const monthSessions = await db.select().from(sessionsTable)
      .where(gte(sessionsTable.startTime, startOfMonth));

    const activeSessions = await db.select().from(sessionsTable)
      .where(eq(sessionsTable.status, "active"));

    const devices = await db.select().from(devicesTable);
    const customers = await db.select().from(customersTable);

    const dailyRevenue = todaySessions.reduce((sum, s) => sum + parseFloat(s.totalPrice as string), 0);
    const monthlyRevenue = monthSessions.reduce((sum, s) => sum + parseFloat(s.totalPrice as string), 0);

    const pausedDevices = devices.filter(d => d.isPaused).length;
    const activeDevicesCount = devices.filter(d => d.currentSessionId !== null && !d.isPaused).length;
    const availableDevices = devices.filter(d => !d.currentSessionId && !d.isPaused).length;

    const endedToday = todaySessions.filter(s => s.status === "ended" && s.durationMinutes);
    const avgDuration = endedToday.length > 0
      ? endedToday.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0) / endedToday.length
      : 0;

    res.json({
      dailyRevenue,
      monthlyRevenue,
      activeSessions: activeSessions.length,
      totalDevices: devices.length,
      availableDevices,
      activeDevices: activeDevicesCount,
      pausedDevices,
      todaySessions: todaySessions.length,
      averageSessionDuration: Math.round(avgDuration),
      totalCustomers: customers.length,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/stats/devices
router.get("/devices", async (req, res) => {
  try {
    const devices = await db.select().from(devicesTable);
    const result = await Promise.all(devices.map(async (device) => {
      const sessions = await db.select().from(sessionsTable)
        .where(and(eq(sessionsTable.deviceId, device.id), eq(sessionsTable.status, "ended")));
      const totalRevenue = sessions.reduce((sum, s) => sum + parseFloat(s.totalPrice as string), 0);
      const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0);
      const totalHours = totalMinutes / 60;

      // Utilization: hours used / total available hours (30 days * 24h)
      const availableHours = 30 * 24;
      const utilizationRate = Math.min(100, (totalHours / availableHours) * 100);

      return {
        deviceId: device.id,
        deviceName: device.name,
        totalSessions: sessions.length,
        totalRevenue,
        totalHours: parseFloat(totalHours.toFixed(1)),
        utilizationRate: parseFloat(utilizationRate.toFixed(1)),
      };
    }));
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/stats/revenue?period=daily|monthly|yearly
router.get("/revenue", async (req, res) => {
  try {
    const period = (req.query.period as string) ?? "monthly";
    const now = new Date();
    const result: { label: string; revenue: number; sessions: number }[] = [];

    if (period === "daily") {
      // Last 30 days
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const end = new Date(start.getTime() + 86400000);
        const sessions = await db.select().from(sessionsTable)
          .where(and(gte(sessionsTable.startTime, start), sql`${sessionsTable.startTime} < ${end}`));
        result.push({
          label: `${date.getDate()}/${date.getMonth() + 1}`,
          revenue: sessions.reduce((sum, s) => sum + parseFloat(s.totalPrice as string), 0),
          sessions: sessions.length,
        });
      }
    } else if (period === "monthly") {
      // Last 12 months
      const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const start = new Date(date.getFullYear(), date.getMonth(), 1);
        const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
        const sessions = await db.select().from(sessionsTable)
          .where(and(gte(sessionsTable.startTime, start), sql`${sessionsTable.startTime} < ${end}`));
        result.push({
          label: months[date.getMonth()],
          revenue: sessions.reduce((sum, s) => sum + parseFloat(s.totalPrice as string), 0),
          sessions: sessions.length,
        });
      }
    } else {
      // Last 5 years
      for (let i = 4; i >= 0; i--) {
        const year = now.getFullYear() - i;
        const start = new Date(year, 0, 1);
        const end = new Date(year + 1, 0, 1);
        const sessions = await db.select().from(sessionsTable)
          .where(and(gte(sessionsTable.startTime, start), sql`${sessionsTable.startTime} < ${end}`));
        result.push({
          label: String(year),
          revenue: sessions.reduce((sum, s) => sum + parseFloat(s.totalPrice as string), 0),
          sessions: sessions.length,
        });
      }
    }

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
