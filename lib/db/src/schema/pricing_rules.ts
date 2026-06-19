import { pgTable, serial, text, numeric, integer, boolean, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pricingRuleTypeEnum = pgEnum("pricing_rule_type", ["day_period", "night_period", "weekday", "month", "season", "event"]);

export const pricingRulesTable = pgTable("pricing_rules", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  ruleType: pricingRuleTypeEnum("rule_type").notNull(),
  priceOverride: numeric("price_override", { precision: 10, scale: 2 }).notNull(),
  startTime: text("start_time"),
  endTime: text("end_time"),
  daysOfWeek: jsonb("days_of_week"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPricingRuleSchema = createInsertSchema(pricingRulesTable).omit({ id: true, createdAt: true });
export type InsertPricingRule = z.infer<typeof insertPricingRuleSchema>;
export type PricingRule = typeof pricingRulesTable.$inferSelect;
