import { pgTable, serial, text, numeric, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sessionTypeEnum = pgEnum("session_type", ["hourly", "manual", "open", "fixed"]);
export const sessionStatusEnum = pgEnum("session_status", ["active", "paused", "ended", "archived"]);
export const paymentStatusEnum = pgEnum("payment_status", ["unpaid", "partial", "paid"]);

export const sessionsTable = pgTable("sessions", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").notNull(),
  customerId: integer("customer_id"),
  customerName: text("customer_name"),
  sessionType: sessionTypeEnum("session_type").notNull(),
  playerCount: integer("player_count").notNull().default(1),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  durationMinutes: integer("duration_minutes"),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }).notNull().default("0"),
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  paymentStatus: paymentStatusEnum("payment_status").notNull().default("unpaid"),
  status: sessionStatusEnum("status").notNull().default("active"),
  notes: text("notes"),
  reservationId: integer("reservation_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSessionSchema = createInsertSchema(sessionsTable).omit({ id: true, createdAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessionsTable.$inferSelect;
