CREATE TABLE "daily_study_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"study_date" text NOT NULL,
	"active_seconds" integer DEFAULT 0 NOT NULL,
	"last_exam_type_id" text,
	"last_section_type_id" text,
	"last_activity_label" text,
	"last_progress_summary" text,
	"last_city" text,
	"last_province" text,
	"last_country_code" text,
	"last_country_name" text,
	"last_lat" double precision,
	"last_lng" double precision,
	"is_local_dev" boolean DEFAULT false NOT NULL,
	"last_heartbeat_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "dailyStudyLog_user_date_unique" UNIQUE("user_id","study_date")
);
--> statement-breakpoint
CREATE TABLE "user_study_presence_pref" (
	"user_id" text PRIMARY KEY NOT NULL,
	"show_on_study_map" boolean DEFAULT true NOT NULL,
	"count_in_anonymous_total" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "daily_study_log" ADD CONSTRAINT "daily_study_log_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_study_presence_pref" ADD CONSTRAINT "user_study_presence_pref_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dailyStudyLog_userId_idx" ON "daily_study_log" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "dailyStudyLog_studyDate_lastHeartbeatAt_idx" ON "daily_study_log" USING btree ("study_date","last_heartbeat_at");