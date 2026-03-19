CREATE TYPE "public"."attendance_source" AS ENUM('qr_scan', 'manual', 'import');--> statement-breakpoint
CREATE TYPE "public"."attendance_status" AS ENUM('present', 'late', 'absent');--> statement-breakpoint
CREATE TYPE "public"."attendance_mode" AS ENUM('qr_only', 'manual_only', 'qr_and_manual');--> statement-breakpoint
CREATE TYPE "public"."church_event_type" AS ENUM('mass', 'worship_service', 'prayer_meeting', 'youth_event', 'special_event');--> statement-breakpoint
CREATE TYPE "public"."livestream_provider" AS ENUM('youtube', 'facebook', 'custom');--> statement-breakpoint
CREATE TYPE "public"."livestream_status" AS ENUM('draft', 'live', 'ended');--> statement-breakpoint
CREATE TYPE "public"."member_gender" AS ENUM('male', 'female', 'prefer_not_to_say');--> statement-breakpoint
CREATE TYPE "public"."member_status" AS ENUM('active', 'inactive', 'visitor');--> statement-breakpoint
CREATE TABLE "church_permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"description" text NOT NULL,
	"category" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "church_permissions_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "church_roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"is_system_role" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "church_roles_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "church_role_permissions" (
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "church_role_permissions_pk" PRIMARY KEY("role_id","permission_id")
);
--> statement-breakpoint
CREATE TABLE "church_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"church_name" text NOT NULL,
	"logo_url" text,
	"primary_color" text NOT NULL,
	"secondary_color" text NOT NULL,
	"timezone" text NOT NULL,
	"attendance_qr_expiry_policy" text DEFAULT 'static' NOT NULL,
	"default_event_type" text DEFAULT 'mass' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "church_user_roles" (
	"user_id" text NOT NULL,
	"role_id" uuid NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "church_user_roles_pk" PRIMARY KEY("user_id","role_id")
);
--> statement-breakpoint
CREATE TABLE "ministries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ministries_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"member_code" text NOT NULL,
	"first_name" text NOT NULL,
	"middle_name" text,
	"last_name" text NOT NULL,
	"suffix" text,
	"full_name_display" text NOT NULL,
	"birth_date" timestamp with time zone,
	"gender" "member_gender" DEFAULT 'prefer_not_to_say' NOT NULL,
	"phone" text,
	"email" text,
	"address" text,
	"membership_status" "member_status" DEFAULT 'active' NOT NULL,
	"ministry_id" uuid,
	"qr_token" text NOT NULL,
	"notes" text,
	"photo_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "members_member_code_unique" UNIQUE("member_code"),
	CONSTRAINT "members_qr_token_unique" UNIQUE("qr_token")
);
--> statement-breakpoint
CREATE TABLE "church_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"event_type" "church_event_type" DEFAULT 'mass' NOT NULL,
	"event_date" timestamp with time zone NOT NULL,
	"start_time" timestamp with time zone,
	"end_time" timestamp with time zone,
	"attendance_mode" "attendance_mode" DEFAULT 'qr_and_manual' NOT NULL,
	"qr_window_start" timestamp with time zone,
	"qr_window_end" timestamp with time zone,
	"location" text,
	"created_by_user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attendance_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"member_id" uuid NOT NULL,
	"event_id" uuid NOT NULL,
	"attendance_source" "attendance_source" DEFAULT 'qr_scan' NOT NULL,
	"scanned_by_user_id" text,
	"scanned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" "attendance_status" DEFAULT 'present' NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "livestream_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status" "livestream_status" DEFAULT 'draft' NOT NULL,
	"provider_type" "livestream_provider" DEFAULT 'youtube' NOT NULL,
	"embed_url" text,
	"stream_url" text,
	"thumbnail_url" text,
	"started_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"created_by_user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "church_role_permissions" ADD CONSTRAINT "church_role_permissions_role_id_church_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."church_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_role_permissions" ADD CONSTRAINT "church_role_permissions_permission_id_church_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."church_permissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_user_roles" ADD CONSTRAINT "church_user_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_user_roles" ADD CONSTRAINT "church_user_roles_role_id_church_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."church_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_ministry_id_ministries_id_fk" FOREIGN KEY ("ministry_id") REFERENCES "public"."ministries"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "church_events" ADD CONSTRAINT "church_events_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_event_id_church_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."church_events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_scanned_by_user_id_users_id_fk" FOREIGN KEY ("scanned_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "livestream_sessions" ADD CONSTRAINT "livestream_sessions_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "church_permissions_key_idx" ON "church_permissions" USING btree ("key");--> statement-breakpoint
CREATE INDEX "church_permissions_category_idx" ON "church_permissions" USING btree ("category");--> statement-breakpoint
CREATE INDEX "church_roles_slug_idx" ON "church_roles" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "church_role_permissions_permission_idx" ON "church_role_permissions" USING btree ("permission_id");--> statement-breakpoint
CREATE INDEX "church_user_roles_role_idx" ON "church_user_roles" USING btree ("role_id");--> statement-breakpoint
CREATE INDEX "ministries_name_idx" ON "ministries" USING btree ("name");--> statement-breakpoint
CREATE INDEX "members_code_idx" ON "members" USING btree ("member_code");--> statement-breakpoint
CREATE INDEX "members_last_name_idx" ON "members" USING btree ("last_name");--> statement-breakpoint
CREATE INDEX "members_ministry_idx" ON "members" USING btree ("ministry_id");--> statement-breakpoint
CREATE INDEX "members_status_idx" ON "members" USING btree ("membership_status");--> statement-breakpoint
CREATE INDEX "church_events_date_idx" ON "church_events" USING btree ("event_date");--> statement-breakpoint
CREATE INDEX "church_events_type_idx" ON "church_events" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "church_events_created_by_idx" ON "church_events" USING btree ("created_by_user_id");--> statement-breakpoint
CREATE INDEX "attendance_records_member_idx" ON "attendance_records" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "attendance_records_event_idx" ON "attendance_records" USING btree ("event_id");--> statement-breakpoint
CREATE INDEX "attendance_records_scanned_by_idx" ON "attendance_records" USING btree ("scanned_by_user_id");--> statement-breakpoint
CREATE INDEX "livestream_sessions_status_idx" ON "livestream_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "livestream_sessions_started_idx" ON "livestream_sessions" USING btree ("started_at");
