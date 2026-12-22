/** Permisos de escritura de cada agente. validate-config.mjs comprueba que coinciden con .claude/agents/. */

/** Sin herramientas de edición y con Bash limitado a consultas y comprobaciones. */
export const READ_ONLY = new Set(['software-architect', 'security-engineer', 'code-reviewer']);

/** Rutas que puede tocar cada agente con Edit y Write. Bash no se limita por ruta: ver docs/engineering/multi-agent-architecture.md. */
export const SCOPES = {
  'senior-developer': {
    allow: ['backend/**', 'web/**', 'tests/**', 'lab-runner/**', 'lab-env/**', 'content/labs/**', 'scripts/**'],
    deny: ['backend/prisma/**'],
  },
  'qa-engineer': { allow: ['backend/test/**', 'tests/**'] },
  'qa-automation-engineer': {
    allow: ['backend/test/**', 'tests/**', 'playwright.config.ts', 'backend/jest.config.mjs', 'scripts/auditoria/**', 'scripts/test-*.sh', 'scripts/lib/**', '.github/workflows/**'],
  },
  'database-engineer': { allow: ['backend/prisma/**', 'backend/src/**', 'backend/test/**', 'docs/migration/**'] },
  'devops-engineer': {
    allow: ['Dockerfile', '.dockerignore', 'docker-compose*.yml', 'deploy/**', 'lab-env/**', 'lab-runner/**', 'scripts/**', '.github/**', 'docs/operations/**', 'docs/deployment/**'],
  },
  'documentation-engineer': { allow: ['docs/**', 'README.md', 'CONTRIBUTING.md', 'backend/README.md'] },
  'curriculum-specialist': { allow: ['content/**', 'docs/curso/**'], deny: ['content/labs/*/runtime/**', 'content/labs/_common/**'] },
};

export const PROJECT_AGENTS = new Set([...READ_ONLY, ...Object.keys(SCOPES)]);
