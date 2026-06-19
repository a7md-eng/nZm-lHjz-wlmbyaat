import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable } from "@workspace/db";
import { eq, ilike, and, asc } from "drizzle-orm";

const router = Router();

function serializeProduct(p: typeof productsTable.$inferSelect) {
  return {
    ...p,
    purchaseCost: parseFloat(p.purchaseCost as string),
    sellingPrice: parseFloat(p.sellingPrice as string),
    isLowStock: p.quantity <= p.minQuantity,
    createdAt: p.createdAt.toISOString(),
  };
}

// GET /api/products
router.get("/", async (req, res) => {
  try {
    const { search, category } = req.query;
    const conditions = [];
    if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
    if (category) conditions.push(eq(productsTable.category, category as string));
    const products = await db.select().from(productsTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(productsTable.name));
    res.json(products.map(serializeProduct));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/products
router.post("/", async (req, res) => {
  try {
    const { name, barcode, category, purchaseCost, sellingPrice, quantity, minQuantity, notes, isActive } = req.body;
    const [product] = await db.insert(productsTable).values({
      name, barcode: barcode ?? null, category,
      purchaseCost: String(purchaseCost ?? 0),
      sellingPrice: String(sellingPrice),
      quantity: quantity ?? 0,
      minQuantity: minQuantity ?? 5,
      notes: notes ?? null,
      isActive: isActive !== false,
    }).returning();
    res.status(201).json(serializeProduct(product));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
    if (!product) return void res.status(404).json({ error: "Not found" });
    res.json(serializeProduct(product));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/products/:id
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, barcode, category, purchaseCost, sellingPrice, quantity, minQuantity, notes, isActive } = req.body;
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (barcode !== undefined) updates.barcode = barcode;
    if (category !== undefined) updates.category = category;
    if (purchaseCost !== undefined) updates.purchaseCost = String(purchaseCost);
    if (sellingPrice !== undefined) updates.sellingPrice = String(sellingPrice);
    if (quantity !== undefined) updates.quantity = quantity;
    if (minQuantity !== undefined) updates.minQuantity = minQuantity;
    if (notes !== undefined) updates.notes = notes;
    if (isActive !== undefined) updates.isActive = isActive;
    const [product] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
    if (!product) return void res.status(404).json({ error: "Not found" });
    res.json(serializeProduct(product));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/products/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.status(204).end();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
