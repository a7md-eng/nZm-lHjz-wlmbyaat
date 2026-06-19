import { pgTable, serial, text, numeric, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const devicesTable = pgTable("devices", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  hourlyPrice: numeric("hourly_price", { precision: 10, scale: 2 }).notNull(),
  additionalPlayerPrice: numeric("additional_player_price", { precision: 10, scale: 2 }).notNull().default("0"),
  maxPlayers: integer("max_players").notNull().default(1),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  isPaused: boolean("is_paused").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  currentSessionId: integer("current_session_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDeviceSchema = createInsertSchema(devicesTable).omit({ id: true, createdAt: true });
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Device = typeof devicesTable.$inferSelect;
