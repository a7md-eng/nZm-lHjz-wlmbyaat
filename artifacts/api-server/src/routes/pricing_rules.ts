import { Router } from "express";
import { db } from "@workspace/db";
import { pricingRulesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router = Router();

function serialize(r: typeof pricingRulesTable.$inferSelect) {
  return {
    ...r,
    priceOverride: parseFloat(r.priceOverride as string),
    createdAt: r.createdAt.toISOString(),
  };
}

// GET /api/pricing-rules
router.get("/", async (req, res) => {
  try {
    const rules = await db.select().from(pricingRulesTable).orderBy(asc(pricingRulesTable.id));
    res.json(rules.map(serialize));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/pricing-rules
router.post("/", async (req, res) => {
  try {
    const { name, ruleType, priceOverride, startTime, endTime, daysOfWeek, startDate, endDate, isActive } = req.body;
    const [rule] = await db.insert(pricingRulesTable).values({
      name, ruleType,
      priceOverride: String(priceOverride),
      startTime: startTime ?? null,
      endTime: endTime ?? null,
      daysOfWeek: daysOfWeek ?? null,
      startDate: startDate ?? null,
      endDate: endDate ?? null,
      isActive: isActive !== false,
    }).returning();
    res.status(201).json(serialize(rule));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/pricing-rules/:id
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, priceOverride, startTime, endTime, daysOfWeek, startDate, endDate, isActive } = req.body;
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (priceOverride !== undefined) updates.priceOverride = String(priceOverride);
    if (startTime !== undefined) updates.startTime = startTime;
    if (endTime !== undefined) updates.endTime = endTime;
    if (daysOfWeek !== undefined) updates.daysOfWeek = daysOfWeek;
    if (startDate !== undefined) updates.startDate = startDate;
    if (endDate !== undefined) updates.endDate = endDate;
    if (isActive !== undefined) updates.isActive = isActive;
    const [rule] = await db.update(pricingRulesTable).set(updates).where(eq(pricingRulesTable.id, id)).returning();
    if (!rule) return void res.status(404).json({ error: "Not found" });
    res.json(serialize(rule));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/pricing-rules/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(pricingRulesTable).where(eq(pricingRulesTable.id, id));
    res.status(204).end();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
