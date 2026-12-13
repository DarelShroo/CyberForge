-- CyberForge · esquema inicial (v1)
--
-- Cuentas y perfiles, sesiones, progreso del alumno y estado de la importación
-- desde los JSON de versiones anteriores. Todas las marcas de tiempo son texto
-- ISO-8601 UTC, tal y como las produce la aplicación.
--
-- Convención de las columnas `extra`: guardan, como JSON, los campos de un
-- registro que el esquema aún no conoce, de modo que importar un documento
-- antiguo o más nuevo nunca descarta información.

-- ------------------------------------------------------------------ cuentas

CREATE TABLE users (
  id            TEXT PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE CHECK (username = lower(username) AND length(username) BETWEEN 3 AND 32),
  -- 'scrypt$N$r$p$<sal hex>$<hash hex>': autodescriptivo para poder endurecer los parámetros.
  password_hash TEXT NOT NULL CHECK (password_hash LIKE 'scrypt$%'),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  last_login_at TEXT,
  is_active     INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
) STRICT;

-- Hoy hay un perfil por cuenta (con el mismo id); el esquema no lo impide en el futuro.
CREATE TABLE profiles (
  id                TEXT PRIMARY KEY,
  user_id           TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  display_name      TEXT NOT NULL,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL,
  adopted_legacy_at TEXT
) STRICT;
CREATE INDEX idx_profiles_user ON profiles (user_id);

-- De cada sesión solo se guarda el SHA-256 del token.
CREATE TABLE sessions (
  token_hash   TEXT PRIMARY KEY,
  profile_id   TEXT NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  created_at   TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
) STRICT;
CREATE INDEX idx_sessions_profile ON sessions (profile_id);
CREATE INDEX idx_sessions_last_seen ON sessions (last_seen_at);

-- ----------------------------------------------------------------- progreso

-- Una fila por perfil: lo que no cuelga de ninguna asignatura, tema ni laboratorio.
CREATE TABLE progress_state (
  profile_id    TEXT PRIMARY KEY REFERENCES profiles (id) ON DELETE CASCADE,
  last_activity TEXT CHECK (last_activity IS NULL OR json_valid(last_activity)),
  extra         TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra))
) STRICT;

CREATE TABLE subject_visits (
  profile_id  TEXT NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  subject_id  TEXT NOT NULL,
  first_visit TEXT,
  last_visit  TEXT,
  extra       TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra)),
  PRIMARY KEY (profile_id, subject_id)
) STRICT;

CREATE TABLE topic_progress (
  profile_id  TEXT NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  subject_id  TEXT NOT NULL,
  topic_id    TEXT NOT NULL,
  first_visit TEXT,
  last_visit  TEXT,
  extra       TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra)),
  PRIMARY KEY (profile_id, subject_id, topic_id)
) STRICT;

-- Secciones leídas, en el orden en que se leyeron (seq).
CREATE TABLE topic_sections_read (
  profile_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  topic_id   TEXT NOT NULL,
  section_id TEXT NOT NULL,
  seq        INTEGER NOT NULL,
  PRIMARY KEY (profile_id, subject_id, topic_id, section_id),
  FOREIGN KEY (profile_id, subject_id, topic_id)
    REFERENCES topic_progress (profile_id, subject_id, topic_id) ON DELETE CASCADE
) STRICT;

CREATE TABLE exercise_progress (
  profile_id            TEXT NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  subject_id            TEXT NOT NULL,
  topic_id              TEXT NOT NULL,
  exercise_id           TEXT NOT NULL,
  attempts              INTEGER NOT NULL DEFAULT 0,
  correct               INTEGER NOT NULL DEFAULT 0 CHECK (correct IN (0, 1)),
  last_result           INTEGER CHECK (last_result IS NULL OR last_result IN (0, 1)),
  last_attempt          TEXT,
  solved_at             TEXT,
  solution_viewed_at    TEXT,
  solution_before_solve INTEGER CHECK (solution_before_solve IS NULL OR solution_before_solve IN (0, 1)),
  extra                 TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra)),
  PRIMARY KEY (profile_id, subject_id, topic_id, exercise_id)
) STRICT;

-- Evaluaciones de tema ('assessment') y exámenes de unidad o asignatura ('exam').
-- scope_key es la clave que usa la aplicación: '<asignatura>/<tema>',
-- 'unit:<asignatura>/<unidad>' o 'subject:<asignatura>'.
CREATE TABLE evaluations (
  id          INTEGER PRIMARY KEY,
  profile_id  TEXT NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('assessment', 'exam')),
  scope_key   TEXT NOT NULL,
  best        REAL,
  first_score REAL,
  passed_at   TEXT,
  -- Intento en curso (preguntas servidas aún sin responder).
  pending     TEXT CHECK (pending IS NULL OR json_valid(pending)),
  extra       TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra)),
  UNIQUE (profile_id, kind, scope_key)
) STRICT;

CREATE TABLE evaluation_attempts (
  evaluation_id INTEGER NOT NULL REFERENCES evaluations (id) ON DELETE CASCADE,
  seq           INTEGER NOT NULL,
  at            TEXT,
  score         REAL,
  passed        INTEGER NOT NULL CHECK (passed IN (0, 1)),
  total         INTEGER,
  correct_count INTEGER,
  wrong         TEXT CHECK (wrong IS NULL OR json_valid(wrong)),
  extra         TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra)),
  PRIMARY KEY (evaluation_id, seq)
) STRICT;

CREATE TABLE lab_progress (
  profile_id    TEXT NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  lab_id        TEXT NOT NULL,
  started_at    TEXT,
  session       TEXT,
  resets        INTEGER NOT NULL DEFAULT 0,
  best_score    REAL,
  completed_at  TEXT,
  last_activity TEXT,
  extra         TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra)),
  PRIMARY KEY (profile_id, lab_id)
) STRICT;

-- Comprobaciones superadas de la sesión de laboratorio en curso.
CREATE TABLE lab_checks (
  profile_id  TEXT NOT NULL,
  lab_id      TEXT NOT NULL,
  activity_id TEXT NOT NULL,
  passed      INTEGER NOT NULL CHECK (passed IN (0, 1)),
  message     TEXT,
  checked_at  TEXT,
  extra       TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra)),
  PRIMARY KEY (profile_id, lab_id, activity_id),
  FOREIGN KEY (profile_id, lab_id) REFERENCES lab_progress (profile_id, lab_id) ON DELETE CASCADE
) STRICT;

-- Intentos de la evaluación final de cada laboratorio.
CREATE TABLE lab_attempts (
  profile_id   TEXT NOT NULL,
  lab_id       TEXT NOT NULL,
  seq          INTEGER NOT NULL,
  finished_at  TEXT,
  score        REAL,
  passed       INTEGER NOT NULL CHECK (passed IN (0, 1)),
  passed_count INTEGER,
  total        INTEGER,
  results      TEXT CHECK (results IS NULL OR json_valid(results)),
  extra        TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(extra)),
  PRIMARY KEY (profile_id, lab_id, seq),
  FOREIGN KEY (profile_id, lab_id) REFERENCES lab_progress (profile_id, lab_id) ON DELETE CASCADE
) STRICT;

CREATE TABLE concept_favorites (
  profile_id   TEXT NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  concept_id   TEXT NOT NULL,
  favorited_at TEXT NOT NULL,
  PRIMARY KEY (profile_id, concept_id)
) STRICT;

-- ------------------------------------------------- importación desde JSON

-- Progreso de la versión anterior (un único perfil compartido) pendiente de
-- reclamar con un código de un solo uso. Se conserva tras reclamarlo.
CREATE TABLE legacy_progress (
  id                    INTEGER PRIMARY KEY,
  content_sha256        TEXT NOT NULL UNIQUE,
  document              TEXT NOT NULL CHECK (json_valid(document)),
  claim_code            TEXT NOT NULL,
  imported_at           TEXT NOT NULL,
  claimed_by_profile_id TEXT REFERENCES profiles (id) ON DELETE SET NULL,
  claimed_at            TEXT
) STRICT;
-- Como mucho un documento sin reclamar a la vez.
CREATE UNIQUE INDEX idx_legacy_progress_open ON legacy_progress ((1)) WHERE claimed_at IS NULL;

-- Qué ficheros JSON ya se importaron (y su huella), para no repetir la importación.
CREATE TABLE json_imports (
  source      TEXT PRIMARY KEY,
  sha256      TEXT NOT NULL,
  imported_at TEXT NOT NULL
) STRICT;
