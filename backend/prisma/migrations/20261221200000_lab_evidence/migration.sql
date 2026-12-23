-- Actividades que se hacen en el equipo del alumno y se verifican con las
-- evidencias que entrega. Solo añade: lo existente no cambia.
ALTER TABLE "lab_activities" ALTER COLUMN "check_script" DROP NOT NULL;
ALTER TABLE "lab_activities" ADD COLUMN "evidence" JSONB;
ALTER TABLE "lab_activities"
  ADD CONSTRAINT "lab_activities_one_verification" CHECK (num_nonnulls("check_script", "evidence") = 1);

ALTER TABLE "lab_checks" ADD COLUMN "outcome" VARCHAR(12);
ALTER TABLE "lab_checks" ADD COLUMN "facts" JSONB NOT NULL DEFAULT '{}';
ALTER TABLE "lab_checks"
  ADD CONSTRAINT "lab_checks_outcome" CHECK ("outcome" IN ('correct', 'incomplete', 'incorrect', 'unverifiable'));
