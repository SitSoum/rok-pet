CREATE TABLE "telegram_nudges" (
	"user_id" text PRIMARY KEY NOT NULL,
	"round" uuid NOT NULL,
	"reminders" integer DEFAULT 0 NOT NULL,
	"last_sent_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "matches" ADD COLUMN "telegram_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "matches" ADD COLUMN "seen_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "telegram_nudges" ADD CONSTRAINT "telegram_nudges_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Matches made before Telegram alerts count as sent, so nobody gets messages about old ones
UPDATE "matches" SET "telegram_at" = "created_at" WHERE "telegram_at" IS NULL;
