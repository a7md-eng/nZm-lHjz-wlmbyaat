import { pgTable, serial, text, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reservationStatusEnum = pgEnum("reservation_status", ["pending", "active", "cancelled", "completed"]);

export const reservationsTable = pgTable("reservations", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").notNull(),
  customerId: integer("customer_id"),
  customerName: text("customer_name"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  playerCount: integer("player_count").notNull().default(1),
  notes: text("notes"),
  status: reservationStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReservationSchema = createInsertSchema(reservationsTable).omit({ id: true, createdAt: true });
export type InsertReservation = z.infer<typeof insertReservationSchema>;
export type Reservation = typeof reservationsTable.$inferSelect;
