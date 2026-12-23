/** Permisos de cada agente y revisión que exige cada zona. validate-config.mjs comprueba que coinciden con .claude/agents/ y con el árbol. */
import { matchesGlob } from 'node:path';

/** Sin herramientas de edición y con Bash limitado a consultas y comprobaciones. */
export const READ_ONLY = new Set(['software-architect', 'security-engineer', 'code-reviewer']);

/** Su informe lleva un veredicto, que cuenta como revisión independiente. */
export const REVIEWERS = new Set(['code-reviewer', 'security-engineer']);

/** Rutas que puede tocar cada agente. Límites en docs/engineering/multi-agent-architecture.md. */
export const SCOPES = {
  'backend-engineer': { allow: ['backend/**'], deny: ['backend/prisma/**'] },
  'frontend-engineer': { allow: ['web/**', 'tests/playwright/**', 'tests/*.test.js', 'vite.config.mts'] },
  'laboratory-engineer': {
    allow: ['content/labs/**', 'lab-env/**', 'lab-runner/**', 'tests/e2e/**', 'backend/test/support/fake-lab.ts', 'backend/test/fixtures/**'],
    deny: ['lab-runner/deploy/**'],
  },
  'qa-engineer': { allow: ['backend/test/**', 'tests/**'] },
  'qa-automation-engineer': {
    allow: ['backend/test/**', 'tests/**', 'playwright.config.ts', 'backend/jest.config.mjs', 'scripts/auditoria/**', 'scripts/test-*.sh', 'scripts/lib/**', '.github/workflows/**'],
  },
  'database-engineer': { allow: ['backend/prisma/**', 'backend/src/**', 'backend/test/**', 'docs/migration/**'] },
  'devops-engineer': {
    allow: ['Dockerfile', '.dockerignore', 'docker-compose*.yml', 'deploy/**', 'lab-runner/deploy/**', 'lab-runner/Dockerfile', 'lab-env/Dockerfile', 'scripts/**', '.github/**', 'docs/operations/**', 'docs/deployment/**'],
  },
  'documentation-engineer': { allow: ['docs/**', 'README.md', 'CONTRIBUTING.md', 'backend/README.md'] },
  'curriculum-specialist': { allow: ['content/**', 'docs/curso/**'], deny: ['content/labs/*/runtime/**', 'content/labs/_common/**'] },
};

export const PROJECT_AGENTS = new Set([...READ_ONLY, ...Object.keys(SCOPES)]);

const BOTH = ['code-reviewer', 'security-engineer'];
/** Zonas en las que un fallo es más caro: el control de cierre pide estas revisiones. */
export const CRITICAL = [
  { area: 'evaluación', reviewers: ['code-reviewer'], paths: ['backend/src/evaluations/**', 'backend/src/subjects/subjects.service.ts', 'backend/src/catalog/{grading,questions,question-view,content-validator,evidence-spec}.ts', 'content/labs/*/runtime/**'] },
  { area: 'progreso y esquema', reviewers: ['code-reviewer'], paths: ['backend/prisma/**', 'backend/src/progress/**', 'backend/src/database/**'] },
  { area: 'identidad, permisos y auditoría', reviewers: BOTH, paths: ['backend/src/{auth,admin,users,audit}/**', 'backend/src/common/**'] },
  { area: 'aislamiento y exposición', reviewers: BOTH, paths: ['backend/src/laboratories/**', 'lab-runner/**', 'lab-env/**', 'docker-compose*.yml', 'Dockerfile'] },
];

/** Revisores que exige un fichero; vacío si no es crítico. */
export const reviewersOf = (rel) => [...new Set(CRITICAL.filter((c) => c.paths.some((g) => matchesGlob(rel, g))).flatMap((c) => c.reviewers))];
