import { pgTable, serial, text, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  currency: text("currency").notNull().default("SYP"),
  language: text("language").notNull().default("ar"),
  theme: text("theme").notNull().default("dark"),
  notificationsEnabled: boolean("notifications_enabled").notNull().default(true),
  notifyAt10Min: boolean("notify_at_10min").notNull().default(true),
  notifyAt5Min: boolean("notify_at_5min").notNull().default(true),
  notifyAt1Min: boolean("notify_at_1min").notNull().default(true),
  enableCustomerHistory: boolean("enable_customer_history").notNull().default(true),
  enablePartialPayment: boolean("enable_partial_payment").notNull().default(true),
  enableReceiptSystem: boolean("enable_receipt_system").notNull().default(false),
  enablePasswordDelete: boolean("enable_password_delete").notNull().default(false),
  deletePassword: text("delete_password"),
  extensionOptions: jsonb("extension_options").notNull().default([15, 30, 60]),
  loungeName: text("lounge_name"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true, updatedAt: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;
