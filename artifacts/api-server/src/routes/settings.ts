import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function ensureSettings() {
  const existing = await db.select().from(settingsTable).limit(1);
  if (existing.length === 0) {
    const [created] = await db.insert(settingsTable).values({
      currency: "SYP",
      language: "ar",
      theme: "dark",
      notificationsEnabled: true,
      notifyAt10Min: true,
      notifyAt5Min: true,
      notifyAt1Min: true,
      enableCustomerHistory: true,
      enablePartialPayment: true,
      enableReceiptSystem: false,
      enablePasswordDelete: false,
    }).returning();
    return created;
  }
  return existing[0];
}

// GET /api/settings
router.get("/", async (req, res) => {
  try {
    const settings = await ensureSettings();
    res.json({ ...settings, updatedAt: settings.updatedAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/settings
router.patch("/", async (req, res) => {
  try {
    const settings = await ensureSettings();
    const updates: Record<string, unknown> = {};
    const fields = [
      "currency", "language", "theme",
      "notificationsEnabled", "notifyAt10Min", "notifyAt5Min", "notifyAt1Min",
      "enableCustomerHistory", "enablePartialPayment", "enableReceiptSystem",
      "enablePasswordDelete", "deletePassword", "extensionOptions", "loungeName"
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined && req.body[f] !== null) updates[f] = req.body[f];
    }
    updates.updatedAt = new Date();
    const [updated] = await db.update(settingsTable).set(updates).where(eq(settingsTable.id, settings.id)).returning();
    res.json({ ...updated, updatedAt: updated.updatedAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
