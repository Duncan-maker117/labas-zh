import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  boolean,
  integer,
  doublePrecision,
  timestamp,
  uuid,
  index,
  unique,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const userStudyPresencePref = pgTable("user_study_presence_pref", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  showOnStudyMap: boolean("show_on_study_map").default(true).notNull(),
  countInAnonymousTotal: boolean("count_in_anonymous_total").default(true).notNull(),
  preferredCity: text("preferred_city"),
  preferredProvince: text("preferred_province"),
  preferredCountryCode: text("preferred_country_code"),
  preferredCountryName: text("preferred_country_name"),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const dailyStudyLog = pgTable(
  "daily_study_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    studyDate: text("study_date").notNull(), // YYYY-MM-DD (Asia/Shanghai)
    activeSeconds: integer("active_seconds").default(0).notNull(),
    lastExamTypeId: text("last_exam_type_id"),
    lastSectionTypeId: text("last_section_type_id"),
    lastActivityLabel: text("last_activity_label"),
    lastProgressSummary: text("last_progress_summary"),
    lastCity: text("last_city"),
    lastProvince: text("last_province"),
    lastCountryCode: text("last_country_code"),
    lastCountryName: text("last_country_name"),
    lastLat: doublePrecision("last_lat"),
    lastLng: doublePrecision("last_lng"),
    isLocalDev: boolean("is_local_dev").default(false).notNull(),
    lastHeartbeatAt: timestamp("last_heartbeat_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    unique("dailyStudyLog_user_date_unique").on(table.userId, table.studyDate),
    index("dailyStudyLog_userId_idx").on(table.userId),
    index("dailyStudyLog_studyDate_lastHeartbeatAt_idx").on(
      table.studyDate,
      table.lastHeartbeatAt,
    ),
  ],
);

export const userStudyPresencePrefRelations = relations(
  userStudyPresencePref,
  ({ one }) => ({
    user: one(user, {
      fields: [userStudyPresencePref.userId],
      references: [user.id],
    }),
  }),
);

export const dailyStudyLogRelations = relations(dailyStudyLog, ({ one }) => ({
  user: one(user, {
    fields: [dailyStudyLog.userId],
    references: [user.id],
  }),
}));
