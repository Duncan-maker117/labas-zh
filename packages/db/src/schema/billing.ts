import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  integer,
  timestamp,
  uuid,
  index,
  unique,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const userSubscription = pgTable(
  "user_subscription",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    planCode: text("plan_code").notNull(), // "monthly" | "half_year" | "yearly"
    status: text("status").default("active").notNull(), // "active" | "expired" | "cancelled"
    startsAt: timestamp("starts_at").defaultNow().notNull(),
    endsAt: timestamp("ends_at").notNull(),
    source: text("source").default("redemption_code").notNull(), // "redemption_code" | "admin_grant" | "payment_order"
    note: text("note"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("userSubscription_userId_idx").on(table.userId),
    index("userSubscription_endsAt_idx").on(table.endsAt),
  ],
);

export const dailyUsageQuota = pgTable(
  "daily_usage_quota",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    quotaDate: text("quota_date").notNull(), // YYYY-MM-DD (Asia/Shanghai)
    practiceUsed: integer("practice_used").default(0).notNull(),
    aiUsed: integer("ai_used").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    unique("dailyUsageQuota_user_date_unique").on(table.userId, table.quotaDate),
    index("dailyUsageQuota_userId_idx").on(table.userId),
    index("dailyUsageQuota_quotaDate_idx").on(table.quotaDate),
  ],
);

export const redemptionCode = pgTable(
  "redemption_code",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull().unique(),
    planCode: text("plan_code").notNull(), // "monthly" | "half_year" | "yearly"
    durationDays: integer("duration_days").notNull(),
    bonusTokens: integer("bonus_tokens").default(0).notNull(),
    status: text("status").default("unused").notNull(), // "unused" | "redeemed" | "revoked"
    createdByUserId: text("created_by_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    redeemedByUserId: text("redeemed_by_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    redeemedAt: timestamp("redeemed_at"),
    expiresAt: timestamp("expires_at"),
    note: text("note"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("redemptionCode_status_idx").on(table.status),
    index("redemptionCode_planCode_idx").on(table.planCode),
    index("redemptionCode_redeemedByUserId_idx").on(table.redeemedByUserId),
  ],
);

export const userSubscriptionRelations = relations(userSubscription, ({ one }) => ({
  user: one(user, {
    fields: [userSubscription.userId],
    references: [user.id],
  }),
}));

export const dailyUsageQuotaRelations = relations(dailyUsageQuota, ({ one }) => ({
  user: one(user, {
    fields: [dailyUsageQuota.userId],
    references: [user.id],
  }),
}));

export const redemptionCodeRelations = relations(redemptionCode, ({ one }) => ({
  createdBy: one(user, {
    fields: [redemptionCode.createdByUserId],
    references: [user.id],
    relationName: "redemptionCode_createdBy",
  }),
  redeemedBy: one(user, {
    fields: [redemptionCode.redeemedByUserId],
    references: [user.id],
    relationName: "redemptionCode_redeemedBy",
  }),
}));
