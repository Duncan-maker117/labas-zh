CREATE TABLE "daily_usage_quota" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"quota_date" text NOT NULL,
	"practice_used" integer DEFAULT 0 NOT NULL,
	"ai_used" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "dailyUsageQuota_user_date_unique" UNIQUE("user_id","quota_date")
);
--> statement-breakpoint
CREATE TABLE "redemption_code" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"plan_code" text NOT NULL,
	"duration_days" integer NOT NULL,
	"bonus_tokens" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'unused' NOT NULL,
	"created_by_user_id" text,
	"redeemed_by_user_id" text,
	"redeemed_at" timestamp,
	"expires_at" timestamp,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "redemption_code_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "user_subscription" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"plan_code" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"starts_at" timestamp DEFAULT now() NOT NULL,
	"ends_at" timestamp NOT NULL,
	"source" text DEFAULT 'redemption_code' NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_subscription_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
ALTER TABLE "daily_usage_quota" ADD CONSTRAINT "daily_usage_quota_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redemption_code" ADD CONSTRAINT "redemption_code_created_by_user_id_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redemption_code" ADD CONSTRAINT "redemption_code_redeemed_by_user_id_user_id_fk" FOREIGN KEY ("redeemed_by_user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_subscription" ADD CONSTRAINT "user_subscription_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dailyUsageQuota_userId_idx" ON "daily_usage_quota" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "dailyUsageQuota_quotaDate_idx" ON "daily_usage_quota" USING btree ("quota_date");--> statement-breakpoint
CREATE INDEX "redemptionCode_status_idx" ON "redemption_code" USING btree ("status");--> statement-breakpoint
CREATE INDEX "redemptionCode_planCode_idx" ON "redemption_code" USING btree ("plan_code");--> statement-breakpoint
CREATE INDEX "redemptionCode_redeemedByUserId_idx" ON "redemption_code" USING btree ("redeemed_by_user_id");--> statement-breakpoint
CREATE INDEX "userSubscription_userId_idx" ON "user_subscription" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "userSubscription_endsAt_idx" ON "user_subscription" USING btree ("ends_at");