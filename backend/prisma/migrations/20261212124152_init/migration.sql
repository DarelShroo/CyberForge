-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'TEACHER', 'ADMIN');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "EvaluationKind" AS ENUM ('TOPIC', 'UNIT', 'SUBJECT');

-- CreateEnum
CREATE TYPE "AttemptStatus" AS ENUM ('PENDING', 'SUBMITTED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "username" VARCHAR(32) NOT NULL,
    "email" VARCHAR(254),
    "email_verified_at" TIMESTAMPTZ(3),
    "password_hash" TEXT NOT NULL,
    "password_changed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "role" "Role" NOT NULL DEFAULT 'STUDENT',
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "last_login_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "deleted_at" TIMESTAMPTZ(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profiles" (
    "user_id" UUID NOT NULL,
    "display_name" VARCHAR(60) NOT NULL,
    "adopted_legacy_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "token_hash" CHAR(64) NOT NULL,
    "user_id" UUID NOT NULL,
    "ip" VARCHAR(45),
    "user_agent" VARCHAR(256),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),
    "revoke_reason" VARCHAR(40),

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "used_at" TIMESTAMPTZ(3),

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_verification_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "used_at" TIMESTAMPTZ(3),

    CONSTRAINT "email_verification_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_events" (
    "id" BIGSERIAL NOT NULL,
    "at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" VARCHAR(60) NOT NULL,
    "outcome" VARCHAR(10) NOT NULL,
    "actor_id" UUID,
    "target_type" VARCHAR(40),
    "target_id" VARCHAR(200),
    "request_id" VARCHAR(64),
    "ip" VARCHAR(45),
    "user_agent" VARCHAR(256),
    "metadata" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "audit_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_failures" (
    "id" BIGSERIAL NOT NULL,
    "queue" VARCHAR(40) NOT NULL,
    "job_name" VARCHAR(80) NOT NULL,
    "job_id" VARCHAR(200) NOT NULL,
    "attempts" INTEGER NOT NULL,
    "error" TEXT NOT NULL,
    "data" JSONB NOT NULL DEFAULT '{}',
    "failed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_failures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_revisions" (
    "id" SERIAL NOT NULL,
    "checksum" CHAR(64) NOT NULL,
    "published_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subjects" INTEGER NOT NULL,
    "units" INTEGER NOT NULL,
    "topics" INTEGER NOT NULL,
    "sections" INTEGER NOT NULL,
    "exercises" INTEGER NOT NULL,
    "questions" INTEGER NOT NULL,
    "laboratories" INTEGER NOT NULL,
    "concepts" INTEGER NOT NULL,
    "library_title" TEXT NOT NULL,
    "library_description" TEXT NOT NULL,
    "library_levels" TEXT[],

    CONSTRAINT "content_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum_modules" (
    "code" VARCHAR(10) NOT NULL,
    "name" TEXT NOT NULL,
    "hours" INTEGER NOT NULL,
    "ects" INTEGER NOT NULL,

    CONSTRAINT "curriculum_modules_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "learning_outcomes" (
    "id" VARCHAR(20) NOT NULL,
    "module_code" VARCHAR(10) NOT NULL,
    "code" VARCHAR(10) NOT NULL,
    "position" INTEGER NOT NULL,
    "text" TEXT NOT NULL,

    CONSTRAINT "learning_outcomes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessment_criteria" (
    "id" VARCHAR(20) NOT NULL,
    "outcome_id" VARCHAR(20) NOT NULL,
    "letter" VARCHAR(4) NOT NULL,
    "position" INTEGER NOT NULL,
    "text" TEXT NOT NULL,

    CONSTRAINT "assessment_criteria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subjects" (
    "id" VARCHAR(64) NOT NULL,
    "module_code" VARCHAR(10),
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "icon" VARCHAR(40) NOT NULL,
    "description" TEXT NOT NULL,
    "objectives" TEXT[],
    "competencies" TEXT[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "units" (
    "id" VARCHAR(130) NOT NULL,
    "subject_id" VARCHAR(64) NOT NULL,
    "slug" VARCHAR(64) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "number" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unit_outcomes" (
    "unit_id" VARCHAR(130) NOT NULL,
    "position" INTEGER NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "text" TEXT,
    "note" TEXT,
    "criteria" TEXT[],

    CONSTRAINT "unit_outcomes_pkey" PRIMARY KEY ("unit_id","position")
);

-- CreateTable
CREATE TABLE "topics" (
    "id" VARCHAR(130) NOT NULL,
    "subject_id" VARCHAR(64) NOT NULL,
    "unit_id" VARCHAR(130),
    "slug" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "level" VARCHAR(20) NOT NULL,
    "estimated_minutes" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "objectives" TEXT[],
    "pass_score" INTEGER,
    "assessment_size" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topic_sections" (
    "id" VARCHAR(200) NOT NULL,
    "topic_id" VARCHAR(130) NOT NULL,
    "slug" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "markdown" TEXT NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "topic_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercises" (
    "id" VARCHAR(200) NOT NULL,
    "topic_id" VARCHAR(130) NOT NULL,
    "slug" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,
    "type" VARCHAR(10) NOT NULL,
    "definition" JSONB NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessment_questions" (
    "id" VARCHAR(200) NOT NULL,
    "topic_id" VARCHAR(130) NOT NULL,
    "slug" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,
    "type" VARCHAR(10) NOT NULL,
    "definition" JSONB NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "assessment_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laboratories" (
    "id" VARCHAR(64) NOT NULL,
    "topic_id" VARCHAR(130) NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "level" VARCHAR(20) NOT NULL,
    "estimated_minutes" INTEGER NOT NULL,
    "scenario" TEXT NOT NULL,
    "conclusion" TEXT,
    "environment" JSONB NOT NULL,
    "suggested_commands" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "laboratories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lab_activities" (
    "id" VARCHAR(130) NOT NULL,
    "lab_id" VARCHAR(64) NOT NULL,
    "slug" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,
    "check_script" VARCHAR(64) NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "hints" TEXT[],
    "suggested_commands" TEXT[],
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "lab_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topic_laboratories" (
    "topic_id" VARCHAR(130) NOT NULL,
    "lab_id" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "topic_laboratories_pkey" PRIMARY KEY ("topic_id","lab_id")
);

-- CreateTable
CREATE TABLE "topic_criteria" (
    "topic_id" VARCHAR(130) NOT NULL,
    "criterion_id" VARCHAR(20) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "topic_criteria_pkey" PRIMARY KEY ("topic_id","criterion_id")
);

-- CreateTable
CREATE TABLE "exercise_criteria" (
    "exercise_id" VARCHAR(200) NOT NULL,
    "criterion_id" VARCHAR(20) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "exercise_criteria_pkey" PRIMARY KEY ("exercise_id","criterion_id")
);

-- CreateTable
CREATE TABLE "question_criteria" (
    "question_id" VARCHAR(200) NOT NULL,
    "criterion_id" VARCHAR(20) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "question_criteria_pkey" PRIMARY KEY ("question_id","criterion_id")
);

-- CreateTable
CREATE TABLE "laboratory_criteria" (
    "lab_id" VARCHAR(64) NOT NULL,
    "criterion_id" VARCHAR(20) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "laboratory_criteria_pkey" PRIMARY KEY ("lab_id","criterion_id")
);

-- CreateTable
CREATE TABLE "lab_activity_criteria" (
    "activity_id" VARCHAR(130) NOT NULL,
    "criterion_id" VARCHAR(20) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "lab_activity_criteria_pkey" PRIMARY KEY ("activity_id","criterion_id")
);

-- CreateTable
CREATE TABLE "concept_categories" (
    "id" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" VARCHAR(40) NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "concept_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "concepts" (
    "id" VARCHAR(64) NOT NULL,
    "category_id" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "acronym" TEXT,
    "aliases" TEXT[],
    "level" VARCHAR(20) NOT NULL,
    "definition" TEXT NOT NULL,
    "explanation" TEXT,
    "importance" TEXT,
    "how_it_works" TEXT,
    "risks" TEXT,
    "examples" TEXT[],
    "advantages" TEXT[],
    "limitations" TEXT[],
    "tools" TEXT[],
    "tags" TEXT[],
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "added_on" CHAR(10) NOT NULL,
    "archived_at" TIMESTAMPTZ(3),

    CONSTRAINT "concepts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "concept_relations" (
    "concept_id" VARCHAR(64) NOT NULL,
    "related_id" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "concept_relations_pkey" PRIMARY KEY ("concept_id","related_id")
);

-- CreateTable
CREATE TABLE "concept_topics" (
    "concept_id" VARCHAR(64) NOT NULL,
    "position" INTEGER NOT NULL,
    "topic_id" VARCHAR(130) NOT NULL,
    "section_id" VARCHAR(200),

    CONSTRAINT "concept_topics_pkey" PRIMARY KEY ("concept_id","position")
);

-- CreateTable
CREATE TABLE "subject_visits" (
    "user_id" UUID NOT NULL,
    "subject_id" VARCHAR(64) NOT NULL,
    "first_visit_at" TIMESTAMPTZ(3),
    "last_visit_at" TIMESTAMPTZ(3),

    CONSTRAINT "subject_visits_pkey" PRIMARY KEY ("user_id","subject_id")
);

-- CreateTable
CREATE TABLE "topic_progress" (
    "user_id" UUID NOT NULL,
    "topic_id" VARCHAR(130) NOT NULL,
    "first_visit_at" TIMESTAMPTZ(3),
    "last_visit_at" TIMESTAMPTZ(3),

    CONSTRAINT "topic_progress_pkey" PRIMARY KEY ("user_id","topic_id")
);

-- CreateTable
CREATE TABLE "section_reads" (
    "user_id" UUID NOT NULL,
    "section_id" VARCHAR(200) NOT NULL,
    "seq" SERIAL NOT NULL,
    "read_at" TIMESTAMPTZ(3),

    CONSTRAINT "section_reads_pkey" PRIMARY KEY ("user_id","section_id")
);

-- CreateTable
CREATE TABLE "exercise_progress" (
    "user_id" UUID NOT NULL,
    "exercise_id" VARCHAR(200) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "solved" BOOLEAN NOT NULL DEFAULT false,
    "last_result" BOOLEAN,
    "last_attempt_at" TIMESTAMPTZ(3),
    "solved_at" TIMESTAMPTZ(3),
    "solution_viewed_at" TIMESTAMPTZ(3),
    "solution_before_solve" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "exercise_progress_pkey" PRIMARY KEY ("user_id","exercise_id")
);

-- CreateTable
CREATE TABLE "evaluations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "kind" "EvaluationKind" NOT NULL,
    "scope_key" VARCHAR(140) NOT NULL,
    "subject_id" VARCHAR(64) NOT NULL,
    "unit_id" VARCHAR(130),
    "topic_id" VARCHAR(130),
    "best_score" INTEGER,
    "first_score" INTEGER,
    "passed_at" TIMESTAMPTZ(3),

    CONSTRAINT "evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluation_attempts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "evaluation_id" UUID NOT NULL,
    "seq" SERIAL NOT NULL,
    "status" "AttemptStatus" NOT NULL,
    "created_at" TIMESTAMPTZ(3),
    "submitted_at" TIMESTAMPTZ(3),
    "score" INTEGER,
    "passed" BOOLEAN,
    "total" INTEGER,
    "correct_count" INTEGER,

    CONSTRAINT "evaluation_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attempt_questions" (
    "attempt_id" UUID NOT NULL,
    "question_id" VARCHAR(200) NOT NULL,
    "position" INTEGER NOT NULL,
    "option_order" INTEGER[],
    "correct" BOOLEAN,

    CONSTRAINT "attempt_questions_pkey" PRIMARY KEY ("attempt_id","question_id")
);

-- CreateTable
CREATE TABLE "lab_progress" (
    "user_id" UUID NOT NULL,
    "lab_id" VARCHAR(64) NOT NULL,
    "started_at" TIMESTAMPTZ(3),
    "machine_session" VARCHAR(120),
    "resets" INTEGER NOT NULL DEFAULT 0,
    "best_score" INTEGER,
    "completed_at" TIMESTAMPTZ(3),
    "last_activity_at" TIMESTAMPTZ(3),

    CONSTRAINT "lab_progress_pkey" PRIMARY KEY ("user_id","lab_id")
);

-- CreateTable
CREATE TABLE "lab_checks" (
    "user_id" UUID NOT NULL,
    "lab_id" VARCHAR(64) NOT NULL,
    "activity_id" VARCHAR(130) NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "message" TEXT,
    "checked_at" TIMESTAMPTZ(3),

    CONSTRAINT "lab_checks_pkey" PRIMARY KEY ("user_id","activity_id")
);

-- CreateTable
CREATE TABLE "lab_attempts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "lab_id" VARCHAR(64) NOT NULL,
    "seq" SERIAL NOT NULL,
    "finished_at" TIMESTAMPTZ(3),
    "score" INTEGER NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "passed_count" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,

    CONSTRAINT "lab_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lab_attempt_results" (
    "attempt_id" UUID NOT NULL,
    "activity_id" VARCHAR(130) NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "message" TEXT,

    CONSTRAINT "lab_attempt_results_pkey" PRIMARY KEY ("attempt_id","activity_id")
);

-- CreateTable
CREATE TABLE "concept_favorites" (
    "user_id" UUID NOT NULL,
    "concept_id" VARCHAR(64) NOT NULL,
    "favorited_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "concept_favorites_pkey" PRIMARY KEY ("user_id","concept_id")
);

-- CreateTable
CREATE TABLE "last_activity" (
    "user_id" UUID NOT NULL,
    "topic_id" VARCHAR(130),
    "lab_id" VARCHAR(64),
    "at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "last_activity_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "legacy_progress" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "content_sha256" CHAR(64) NOT NULL,
    "document" JSONB NOT NULL,
    "claim_code_hash" CHAR(64) NOT NULL,
    "imported_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "claimed_by_id" UUID,
    "claimed_at" TIMESTAMPTZ(3),

    CONSTRAINT "legacy_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_records" (
    "source" VARCHAR(200) NOT NULL,
    "sha256" CHAR(64) NOT NULL,
    "imported_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "summary" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "import_records_pkey" PRIMARY KEY ("source")
);

-- CreateTable
CREATE TABLE "import_issues" (
    "id" BIGSERIAL NOT NULL,
    "source" VARCHAR(200) NOT NULL,
    "path" VARCHAR(400) NOT NULL,
    "reason" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "import_issues_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_created_at_id_idx" ON "users"("created_at", "id");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_hash_key" ON "sessions"("token_hash");

-- CreateIndex
CREATE INDEX "sessions_user_id_revoked_at_idx" ON "sessions"("user_id", "revoked_at");

-- CreateIndex
CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_token_hash_key" ON "password_reset_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "password_reset_tokens_user_id_idx" ON "password_reset_tokens"("user_id");

-- CreateIndex
CREATE INDEX "password_reset_tokens_expires_at_idx" ON "password_reset_tokens"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "email_verification_tokens_token_hash_key" ON "email_verification_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "email_verification_tokens_user_id_idx" ON "email_verification_tokens"("user_id");

-- CreateIndex
CREATE INDEX "email_verification_tokens_expires_at_idx" ON "email_verification_tokens"("expires_at");

-- CreateIndex
CREATE INDEX "audit_events_at_idx" ON "audit_events"("at" DESC);

-- CreateIndex
CREATE INDEX "audit_events_actor_id_at_idx" ON "audit_events"("actor_id", "at" DESC);

-- CreateIndex
CREATE INDEX "audit_events_action_at_idx" ON "audit_events"("action", "at" DESC);

-- CreateIndex
CREATE INDEX "job_failures_failed_at_idx" ON "job_failures"("failed_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "learning_outcomes_module_code_code_key" ON "learning_outcomes"("module_code", "code");

-- CreateIndex
CREATE UNIQUE INDEX "assessment_criteria_outcome_id_letter_key" ON "assessment_criteria"("outcome_id", "letter");

-- CreateIndex
CREATE INDEX "subjects_module_code_idx" ON "subjects"("module_code");

-- CreateIndex
CREATE UNIQUE INDEX "units_subject_id_slug_key" ON "units"("subject_id", "slug");

-- CreateIndex
CREATE INDEX "topics_unit_id_idx" ON "topics"("unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "topics_subject_id_slug_key" ON "topics"("subject_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "topic_sections_topic_id_slug_key" ON "topic_sections"("topic_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "exercises_topic_id_slug_key" ON "exercises"("topic_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "assessment_questions_topic_id_slug_key" ON "assessment_questions"("topic_id", "slug");

-- CreateIndex
CREATE INDEX "laboratories_topic_id_idx" ON "laboratories"("topic_id");

-- CreateIndex
CREATE UNIQUE INDEX "lab_activities_lab_id_slug_key" ON "lab_activities"("lab_id", "slug");

-- CreateIndex
CREATE INDEX "topic_laboratories_lab_id_idx" ON "topic_laboratories"("lab_id");

-- CreateIndex
CREATE INDEX "topic_criteria_criterion_id_idx" ON "topic_criteria"("criterion_id");

-- CreateIndex
CREATE INDEX "exercise_criteria_criterion_id_idx" ON "exercise_criteria"("criterion_id");

-- CreateIndex
CREATE INDEX "question_criteria_criterion_id_idx" ON "question_criteria"("criterion_id");

-- CreateIndex
CREATE INDEX "laboratory_criteria_criterion_id_idx" ON "laboratory_criteria"("criterion_id");

-- CreateIndex
CREATE INDEX "lab_activity_criteria_criterion_id_idx" ON "lab_activity_criteria"("criterion_id");

-- CreateIndex
CREATE INDEX "concepts_category_id_idx" ON "concepts"("category_id");

-- CreateIndex
CREATE INDEX "concept_relations_related_id_idx" ON "concept_relations"("related_id");

-- CreateIndex
CREATE INDEX "concept_topics_topic_id_idx" ON "concept_topics"("topic_id");

-- CreateIndex
CREATE INDEX "concept_topics_section_id_idx" ON "concept_topics"("section_id");

-- CreateIndex
CREATE INDEX "subject_visits_subject_id_idx" ON "subject_visits"("subject_id");

-- CreateIndex
CREATE INDEX "topic_progress_topic_id_idx" ON "topic_progress"("topic_id");

-- CreateIndex
CREATE INDEX "section_reads_section_id_idx" ON "section_reads"("section_id");

-- CreateIndex
CREATE INDEX "exercise_progress_exercise_id_idx" ON "exercise_progress"("exercise_id");

-- CreateIndex
CREATE INDEX "evaluations_subject_id_idx" ON "evaluations"("subject_id");

-- CreateIndex
CREATE INDEX "evaluations_unit_id_idx" ON "evaluations"("unit_id");

-- CreateIndex
CREATE INDEX "evaluations_topic_id_idx" ON "evaluations"("topic_id");

-- CreateIndex
CREATE UNIQUE INDEX "evaluations_user_id_scope_key_key" ON "evaluations"("user_id", "scope_key");

-- CreateIndex
CREATE INDEX "evaluation_attempts_evaluation_id_seq_idx" ON "evaluation_attempts"("evaluation_id", "seq");

-- CreateIndex
CREATE INDEX "attempt_questions_question_id_idx" ON "attempt_questions"("question_id");

-- CreateIndex
CREATE INDEX "lab_progress_lab_id_idx" ON "lab_progress"("lab_id");

-- CreateIndex
CREATE INDEX "lab_checks_user_id_lab_id_idx" ON "lab_checks"("user_id", "lab_id");

-- CreateIndex
CREATE INDEX "lab_checks_activity_id_idx" ON "lab_checks"("activity_id");

-- CreateIndex
CREATE INDEX "lab_attempts_user_id_lab_id_seq_idx" ON "lab_attempts"("user_id", "lab_id", "seq");

-- CreateIndex
CREATE INDEX "lab_attempt_results_activity_id_idx" ON "lab_attempt_results"("activity_id");

-- CreateIndex
CREATE INDEX "concept_favorites_concept_id_idx" ON "concept_favorites"("concept_id");

-- CreateIndex
CREATE INDEX "last_activity_topic_id_idx" ON "last_activity"("topic_id");

-- CreateIndex
CREATE INDEX "last_activity_lab_id_idx" ON "last_activity"("lab_id");

-- CreateIndex
CREATE UNIQUE INDEX "legacy_progress_content_sha256_key" ON "legacy_progress"("content_sha256");

-- CreateIndex
CREATE INDEX "legacy_progress_claimed_by_id_idx" ON "legacy_progress"("claimed_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "import_issues_source_path_key" ON "import_issues"("source", "path");

-- AddForeignKey
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_verification_tokens" ADD CONSTRAINT "email_verification_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_outcomes" ADD CONSTRAINT "learning_outcomes_module_code_fkey" FOREIGN KEY ("module_code") REFERENCES "curriculum_modules"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_criteria" ADD CONSTRAINT "assessment_criteria_outcome_id_fkey" FOREIGN KEY ("outcome_id") REFERENCES "learning_outcomes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_module_code_fkey" FOREIGN KEY ("module_code") REFERENCES "curriculum_modules"("code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "units" ADD CONSTRAINT "units_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unit_outcomes" ADD CONSTRAINT "unit_outcomes_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_sections" ADD CONSTRAINT "topic_sections_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_questions" ADD CONSTRAINT "assessment_questions_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laboratories" ADD CONSTRAINT "laboratories_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_activities" ADD CONSTRAINT "lab_activities_lab_id_fkey" FOREIGN KEY ("lab_id") REFERENCES "laboratories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_laboratories" ADD CONSTRAINT "topic_laboratories_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_laboratories" ADD CONSTRAINT "topic_laboratories_lab_id_fkey" FOREIGN KEY ("lab_id") REFERENCES "laboratories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_criteria" ADD CONSTRAINT "topic_criteria_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_criteria" ADD CONSTRAINT "topic_criteria_criterion_id_fkey" FOREIGN KEY ("criterion_id") REFERENCES "assessment_criteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_criteria" ADD CONSTRAINT "exercise_criteria_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_criteria" ADD CONSTRAINT "exercise_criteria_criterion_id_fkey" FOREIGN KEY ("criterion_id") REFERENCES "assessment_criteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_criteria" ADD CONSTRAINT "question_criteria_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "assessment_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_criteria" ADD CONSTRAINT "question_criteria_criterion_id_fkey" FOREIGN KEY ("criterion_id") REFERENCES "assessment_criteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laboratory_criteria" ADD CONSTRAINT "laboratory_criteria_lab_id_fkey" FOREIGN KEY ("lab_id") REFERENCES "laboratories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laboratory_criteria" ADD CONSTRAINT "laboratory_criteria_criterion_id_fkey" FOREIGN KEY ("criterion_id") REFERENCES "assessment_criteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_activity_criteria" ADD CONSTRAINT "lab_activity_criteria_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "lab_activities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_activity_criteria" ADD CONSTRAINT "lab_activity_criteria_criterion_id_fkey" FOREIGN KEY ("criterion_id") REFERENCES "assessment_criteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concepts" ADD CONSTRAINT "concepts_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "concept_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_relations" ADD CONSTRAINT "concept_relations_concept_id_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_relations" ADD CONSTRAINT "concept_relations_related_id_fkey" FOREIGN KEY ("related_id") REFERENCES "concepts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_topics" ADD CONSTRAINT "concept_topics_concept_id_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_topics" ADD CONSTRAINT "concept_topics_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_topics" ADD CONSTRAINT "concept_topics_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "topic_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_visits" ADD CONSTRAINT "subject_visits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_visits" ADD CONSTRAINT "subject_visits_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_progress" ADD CONSTRAINT "topic_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_progress" ADD CONSTRAINT "topic_progress_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_reads" ADD CONSTRAINT "section_reads_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "section_reads" ADD CONSTRAINT "section_reads_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "topic_sections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_progress" ADD CONSTRAINT "exercise_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_progress" ADD CONSTRAINT "exercise_progress_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_attempts" ADD CONSTRAINT "evaluation_attempts_evaluation_id_fkey" FOREIGN KEY ("evaluation_id") REFERENCES "evaluations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempt_questions" ADD CONSTRAINT "attempt_questions_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "evaluation_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempt_questions" ADD CONSTRAINT "attempt_questions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "assessment_questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_progress" ADD CONSTRAINT "lab_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_progress" ADD CONSTRAINT "lab_progress_lab_id_fkey" FOREIGN KEY ("lab_id") REFERENCES "laboratories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_checks" ADD CONSTRAINT "lab_checks_user_id_lab_id_fkey" FOREIGN KEY ("user_id", "lab_id") REFERENCES "lab_progress"("user_id", "lab_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_checks" ADD CONSTRAINT "lab_checks_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "lab_activities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_attempts" ADD CONSTRAINT "lab_attempts_user_id_lab_id_fkey" FOREIGN KEY ("user_id", "lab_id") REFERENCES "lab_progress"("user_id", "lab_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_attempt_results" ADD CONSTRAINT "lab_attempt_results_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "lab_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_attempt_results" ADD CONSTRAINT "lab_attempt_results_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "lab_activities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_favorites" ADD CONSTRAINT "concept_favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concept_favorites" ADD CONSTRAINT "concept_favorites_concept_id_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "last_activity" ADD CONSTRAINT "last_activity_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "last_activity" ADD CONSTRAINT "last_activity_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "last_activity" ADD CONSTRAINT "last_activity_lab_id_fkey" FOREIGN KEY ("lab_id") REFERENCES "laboratories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legacy_progress" ADD CONSTRAINT "legacy_progress_claimed_by_id_fkey" FOREIGN KEY ("claimed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
