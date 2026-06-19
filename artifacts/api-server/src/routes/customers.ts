import { Router } from "express";
import { db } from "@workspace/db";
import { customersTable, sessionsTable } from "@workspace/db";
import { eq, ilike, desc, sql } from "drizzle-orm";

const router = Router();

// GET /api/customers
router.get("/", async (req, res) => {
  try {
    const { search } = req.query;

    const customersRaw = await db.select().from(customersTable)
      .where(search ? ilike(customersTable.name, `%${search}%`) : undefined)
      .orderBy(customersTable.name)
      .limit(100);

    // Compute totals
    const result = await Promise.all(customersRaw.map(async (c) => {
      const sessions = await db.select().from(sessionsTable)
        .where(eq(sessionsTable.customerId, c.id));
      const totalSpent = sessions.reduce((sum, s) => sum + parseFloat(s.paidAmount as string), 0);
      return {
        ...c,
        totalSessions: sessions.length,
        totalSpent,
        createdAt: c.createdAt.toISOString(),
      };
    }));

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/customers
router.post("/", async (req, res) => {
  try {
    const { name, phone } = req.body;
    const [customer] = await db.insert(customersTable).values({ name, phone: phone ?? null }).returning();
    res.status(201).json({ ...customer, totalSessions: 0, totalSpent: 0, createdAt: customer.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/customers/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, id));
    if (!customer) return void res.status(404).json({ error: "Not found" });

    const sessions = await db.select().from(sessionsTable)
      .where(eq(sessionsTable.customerId, id))
      .orderBy(desc(sessionsTable.createdAt))
      .limit(20);

    const totalSpent = sessions.reduce((sum, s) => sum + parseFloat(s.paidAmount as string), 0);

    res.json({
      ...customer,
      totalSessions: sessions.length,
      totalSpent,
      createdAt: customer.createdAt.toISOString(),
      recentSessions: sessions.map(s => ({
        ...s,
        totalPrice: parseFloat(s.totalPrice as string),
        paidAmount: parseFloat(s.paidAmount as string),
        startTime: s.startTime.toISOString(),
        endTime: s.endTime?.toISOString() ?? null,
        createdAt: s.createdAt.toISOString(),
        deviceName: null,
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
