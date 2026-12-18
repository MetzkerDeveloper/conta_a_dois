-- Invalidate sessions created under the previous seven-day policy.
-- Users retain their accounts, passwords and financial records.
DELETE FROM "sessions" WHERE "expires_at" > "updated_at" + interval '1 hour';
