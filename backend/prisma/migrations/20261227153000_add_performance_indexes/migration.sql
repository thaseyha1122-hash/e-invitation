-- CreateIndex
CREATE INDEX IF NOT EXISTS "events_user_id_created_at_idx" ON "events"("user_id", "created_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "rsvps_event_id_submitted_at_idx" ON "rsvps"("event_id", "submitted_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "payments_status_created_at_idx" ON "payments"("status", "created_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "activity_logs_created_at_idx" ON "activity_logs"("created_at");
