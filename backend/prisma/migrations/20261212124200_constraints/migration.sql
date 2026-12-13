-- Restricciones de integridad que Prisma no expresa en el esquema.

-- Identidad
ALTER TABLE "users"
  ADD CONSTRAINT "users_username_format" CHECK ("username" ~ '^[a-z0-9][a-z0-9._-]{2,31}$'),
  ADD CONSTRAINT "users_email_lowercase" CHECK ("email" IS NULL OR "email" = lower("email")),
  ADD CONSTRAINT "users_email_verified" CHECK (("email" IS NULL) = ("email_verified_at" IS NULL)),
  -- Nunca texto plano: solo los dos formatos de hash conocidos.
  ADD CONSTRAINT "users_password_format" CHECK ("password_hash" LIKE '$argon2id$%' OR "password_hash" LIKE 'scrypt$%');
ALTER TABLE "audit_events"
  ADD CONSTRAINT "audit_events_outcome" CHECK ("outcome" IN ('success', 'failure', 'denied'));

-- Catálogo
ALTER TABLE "topics"
  ADD CONSTRAINT "topics_pass_score" CHECK ("pass_score" IS NULL OR "pass_score" BETWEEN 0 AND 100),
  ADD CONSTRAINT "topics_assessment_size" CHECK ("assessment_size" IS NULL OR "assessment_size" > 0);
ALTER TABLE "exercises"
  ADD CONSTRAINT "exercises_type" CHECK ("type" IN ('choice', 'multi', 'input', 'order', 'match', 'case'));
ALTER TABLE "assessment_questions"
  ADD CONSTRAINT "assessment_questions_type" CHECK ("type" IN ('choice', 'multi', 'input', 'order', 'match', 'case'));
ALTER TABLE "concept_relations"
  ADD CONSTRAINT "concept_relations_not_self" CHECK ("concept_id" <> "related_id");

-- Progreso
ALTER TABLE "exercise_progress"
  ADD CONSTRAINT "exercise_progress_attempts" CHECK ("attempts" >= 0);
ALTER TABLE "evaluations"
  ADD CONSTRAINT "evaluations_scope" CHECK (
    ("kind" = 'TOPIC'   AND "topic_id" IS NOT NULL AND "unit_id" IS NULL) OR
    ("kind" = 'UNIT'    AND "unit_id"  IS NOT NULL AND "topic_id" IS NULL) OR
    ("kind" = 'SUBJECT' AND "unit_id"  IS NULL     AND "topic_id" IS NULL)),
  ADD CONSTRAINT "evaluations_scores" CHECK (
    ("best_score" IS NULL OR "best_score" BETWEEN 0 AND 100) AND
    ("first_score" IS NULL OR "first_score" BETWEEN 0 AND 100));
ALTER TABLE "evaluation_attempts"
  ADD CONSTRAINT "evaluation_attempts_result" CHECK (
    "status" = 'PENDING' OR ("score" IS NOT NULL AND "score" BETWEEN 0 AND 100 AND "passed" IS NOT NULL));
-- Como mucho un intento en curso por evaluación (dos pestañas no crean dos).
CREATE UNIQUE INDEX "evaluation_attempts_one_pending" ON "evaluation_attempts" ("evaluation_id") WHERE "status" = 'PENDING';
ALTER TABLE "lab_progress"
  ADD CONSTRAINT "lab_progress_resets" CHECK ("resets" >= 0),
  ADD CONSTRAINT "lab_progress_best" CHECK ("best_score" IS NULL OR "best_score" BETWEEN 0 AND 100);
ALTER TABLE "lab_attempts"
  ADD CONSTRAINT "lab_attempts_score" CHECK ("score" BETWEEN 0 AND 100);
ALTER TABLE "last_activity"
  ADD CONSTRAINT "last_activity_target" CHECK (num_nonnulls("topic_id", "lab_id") = 1);

-- Como mucho un progreso heredado pendiente de reclamar.
CREATE UNIQUE INDEX "legacy_progress_one_open" ON "legacy_progress" ((1)) WHERE "claimed_at" IS NULL;
