/**
 * Pruebas de los controles de Claude Code: node --test .claude/hooks/hooks.test.mjs
 * Ejecutan los hooks como lo hace Claude Code: un proceso, JSON por stdin.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const HOOKS = dirname(fileURLToPath(import.meta.url));
let root;
let project;

const git = (...args) => execFileSync('git', ['-C', project, ...args], { encoding: 'utf8' });
const put = (path, text) => {
  mkdirSync(dirname(join(project, path)), { recursive: true });
  writeFileSync(join(project, path), text);
};

before(() => {
  root = mkdtempSync(join(tmpdir(), 'cf-hooks-'));
  project = join(root, 'CyberForge');
  mkdirSync(join(root, 'CETI'), { recursive: true });
  writeFileSync(join(root, 'CETI/tema.md'), 'original');
  mkdirSync(project);
  git('init', '-q');
  git('config', 'user.name', 'Prueba');
  git('config', 'user.email', 'prueba@example.org');
  put('backend/prisma/migrations/1_init/migration.sql', 'SELECT 1;');
  put('backend/test/unit/a.spec.ts', "test('a', () => {});\n");
  put('README.md', 'hola\n');
  git('add', '.');
  git('commit', '-qm', 'inicio');
});
after(() => rmSync(root, { recursive: true, force: true }));

function run(script, input, args = []) {
  const r = spawnSync(process.execPath, [join(HOOKS, script), ...args], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: project },
  });
  return { ...r, json: r.stdout.trim() ? JSON.parse(r.stdout) : null };
}
/** 'deny' | 'ask' | 'pass' */
function decide(tool_name, tool_input, agent_type) {
  const r = run('guard.mjs', { hook_event_name: 'PreToolUse', cwd: project, tool_name, tool_input, agent_type });
  assert.equal(r.status, 0, r.stderr);
  return r.json?.hookSpecificOutput.permissionDecision ?? 'pass';
}
const bash = (command, agent) => decide('Bash', { command }, agent);
const write = (path, content = 'x', agent) => decide('Write', { file_path: join(project, path), content }, agent);

function table(expected, commands, agent) {
  for (const c of commands) assert.equal(bash(c, agent), expected, c);
}

test('CETI se lee, pero no se escribe', () => {
  table('pass', [
    'cat ../CETI/tema.md',
    'cd ../CETI && ls -la && grep -rn "x" .',
    'cp ../CETI/tema.md /tmp/copia.md',
    'pdftotext ../CETI/a.pdf - | head',
    'pdfinfo ../CETI/a.pdf',
    '(cd ../CETI && ls) | cmp - /tmp/lista && touch README.md',
    'n=$(cd ../CETI && ls | wc -l); touch README.md',
    'python3 scripts/curso/inventario.py /home/u/projects/CETI',
    'git commit -m "Material de CETI integrado"',
  ]);
  table('deny', [
    'rm ../CETI/tema.md',
    'echo x > ../CETI/tema.md',
    'cp README.md ../CETI/',
    'mv ../CETI/tema.md .',
    'sed -i s/a/b/ ../CETI/tema.md',
    'pdftotext ../CETI/a.pdf',
    'cd ../CETI && touch nuevo',
    'cd ../CETI && (touch nuevo)',
    '(ls; cd ../CETI; touch nuevo)',
    "bash -c 'rm ../CETI/tema.md'",
    'echo "$(rm ../CETI/tema.md)"',
  ]);
  assert.equal(decide('Edit', { file_path: join(root, 'CETI/tema.md'), old_string: 'a', new_string: 'b' }), 'deny');
  assert.equal(decide('Edit', { file_path: '../CETI/tema.md', old_string: 'a', new_string: 'b' }), 'deny');
});

test('secretos: .env fuera del alcance; claves reales no se escriben', () => {
  table('deny', ['cat .env', 'grep X ./.env', 'cp .env /tmp/x', 'source .env', 'cat .env.production']);
  table('pass', ['cat deploy/env.example', 'ls .cache/e2e.env', 'grep -n "process.env" vite.config.mts', 'git commit -m "Documenta .env"']);
  assert.equal(write('.env'), 'deny');
  assert.equal(write('.env.example'), 'pass');
  const key = `ghp_${'a1'.repeat(18)}`;
  assert.equal(write('backend/src/x.ts', `const k = '${key}';`), 'deny');
  assert.equal(write('content/labs/x/runtime/setup.sh', `K=${key}`), 'pass', 'los laboratorios usan secretos ficticios');
});

test('ficheros protegidos: migraciones confirmadas y generados', () => {
  assert.equal(write('backend/prisma/migrations/1_init/migration.sql'), 'deny');
  assert.equal(write('backend/prisma/migrations/2_nueva/migration.sql'), 'pass');
  assert.equal(write('backend/src/generated/prisma/client.ts'), 'deny');
  assert.equal(write('web/dist/index.html'), 'deny');
});

test('desactivar una prueba o una comprobación pide permiso', () => {
  const edit = (old_string, new_string) =>
    decide('Edit', { file_path: join(project, 'backend/test/unit/a.spec.ts'), old_string, new_string });
  assert.equal(edit("test('a'", "test.skip('a'"), 'ask');
  assert.equal(edit("test('a'", "test.only('a'"), 'ask');
  assert.equal(edit('const a = 1;', '// @ts-ignore\nconst a = 1;'), 'ask');
  assert.equal(edit("test('a'", "test('b'"), 'pass');
  assert.equal(edit("test.skip('a'", "test('a'"), 'pass', 'reactivarla no molesta');
  assert.equal(write('backend/test/unit/a.spec.ts', "test.skip('a', () => {});\n"), 'ask');
});

test('operaciones destructivas o externas', () => {
  table('ask', [
    'git push origin main',
    'git -C . push',
    'cd backend && git reset --hard HEAD~1',
    'git checkout -- .',
    'git checkout .',
    'git restore README.md',
    'git stash',
    'git clean -fd',
    'git branch -D x',
    'git commit --amend -m x',
    'scripts/deploy-homelab.sh',
    'bash scripts/restore.sh copia.dump',
    'ssh homelab-debian uptime',
    'docker compose up -d --build',
    'docker compose down',
    'docker volume rm cyberforge_postgres-data',
    'npm install lodash',
    'npm audit fix',
    'npm --prefix backend update',
    'timeout 30 git push',
    'for i in 1; do git push; done',
    'gh pr create --title x --body y',
    'gh release create v1',
    'docker stop cyberforge-api-1',
    'docker exec cyberforge-postgres-1 psql',
  ]);
  table('deny', [
    'docker compose down -v',
    'docker compose -p cyberforge down --volumes',
    'npx prisma migrate reset',
    'cd backend && npx prisma db push',
    'curl -X POST http://127.0.0.1:8080/api/v1/auth/login',
    `curl localhost:8080/api -d '{"a":1}'`,
    'CYBERFORGE_E2E_URL=http://127.0.0.1:8080 npx playwright test',
  ]);
  table('pass', [
    'git status && git diff',
    'git stash list',
    'git checkout -b rama',
    'npm ci --prefix backend',
    'npm run build',
    'docker compose -p cyberforge-e2e down -v',
    'docker compose ps',
    'bash -n scripts/deploy-homelab.sh && bash -n scripts/restore.sh',
    'curl -s http://127.0.0.1:8080/health',
    'curl -X POST http://127.0.0.1:18080/api',
    'echo "git push"',
    'rg -n "localhost:8080" tests/playwright',
    'rg -n "prisma db push" backend/README.md',
    'git commit -m "Documenta que prisma migrate reset borra datos"',
    'docker exec cyberforge-e2e-api-1 id',
    'gh pr view 3',
    "git commit -F - <<'X'\ngit push\ndocker compose down -v\nX",
  ]);
});

test('commits: sin atribución a la IA y sin secretos', () => {
  table('deny', [
    'git commit -m "x\n\nCo-Authored-By: Claude <noreply@anthropic.com>"',
    "git commit -F - <<'X'\ntexto\n\nCo-authored-by: Alguien <a@b.c>\nX",
    'gh pr create --title x --body "Generated with [Claude Code](https://claude.com)"',
  ]);
  assert.equal(bash('git commit -m "Cambio normal"'), 'pass');
  assert.equal(bash('git commit -m "Prohíbe Co-authored-by: en los commits"'), 'pass', 'hablar de la norma no la incumple');
  put('README.md', `hola\nAKIA${'ABCDEFGH12345678'}\n`);
  assert.equal(bash('git commit -am "Cambio"'), 'deny');
  assert.equal(bash('git commit -m "Solo lo preparado"'), 'pass', 'lo no preparado puede ser de otra sesión');
  git('add', 'README.md');
  assert.equal(bash('git commit -m "Cambio"'), 'deny');
  git('reset', '-q');
  put('README.md', 'hola\n');
});

test('los agentes de revisión solo leen', () => {
  for (const agent of ['code-reviewer', 'software-architect', 'security-engineer']) {
    table('pass', [
      'git diff HEAD -- backend/src | head -200',
      'git log --oneline -5 2>/dev/null',
      'rg -n "foo|bar" backend/src',
      "sed -n '1,40p' README.md",
      'npm run test:unit --prefix backend -- test/unit/grading.spec.ts 2>&1 | tail -20',
      'npm run lint',
      'npm audit --omit=dev',
      'find . -name "*.ts" | wc -l',
      'grep -n "a > b" README.md',
      'cat README.md > /dev/stdout',
    ], agent);
    table('deny', [
      'echo x > README.md',
      'sed -i s/a/b/ README.md',
      'git commit -m x',
      'git diff --output=x',
      'GIT_EXTERNAL_DIFF=./x git diff',
      'npm run lint -- --fix',
      'npm install',
      'node -e "1"',
      'python3 x.py',
      'cat README.md | tee copia',
      'find . -name x -delete',
      'ls $(touch x)',
      'ls `touch x`',
      'uniq a b',
      'sort -o README.md README.md',
      "bash -c 'touch x'",
      'cat <<X > f\na\nX',
    ], agent);
    assert.equal(write('docs/x.md', 'x', agent), 'deny');
  }
  assert.equal(bash('node -e "1"', 'senior-developer'), 'pass');
});

test('cada agente escribe solo en su ámbito', () => {
  const cases = [
    ['qa-engineer', 'backend/test/unit/b.spec.ts', 'backend/src/catalog/grading.ts'],
    ['qa-automation-engineer', 'tests/playwright/x.spec.ts', 'web/src/App.vue'],
    ['documentation-engineer', 'docs/api/API.md', 'backend/src/main.ts'],
    ['curriculum-specialist', 'content/subjects/a/topic.json', 'content/labs/a/runtime/setup.sh'],
    ['database-engineer', 'backend/prisma/schema.prisma', 'web/src/App.vue'],
    ['devops-engineer', 'lab-runner/main.go', 'backend/src/main.ts'],
    ['senior-developer', 'backend/src/main.ts', '.claude/settings.json'],
  ];
  for (const [agent, yes, no] of cases) {
    assert.equal(write(yes, 'x', agent), 'pass', `${agent} ${yes}`);
    assert.equal(write(no, 'x', agent), 'deny', `${agent} ${no}`);
  }
  assert.equal(write('backend/src/main.ts'), 'pass', 'la sesión principal no tiene ámbito');
});

test('un fallo del propio guion bloquea', () => {
  // 2 bloquea por sí solo; cualquier otro código depende de onFailure.
  assert.equal(run('guard.mjs', 'no es json').status, 2);
});

const report = (over = {}) =>
  Object.entries({
    Objetivo: 'x', 'Archivos inspeccionados': 'a', 'Archivos modificados': 'Ninguno', 'Análisis': 'x',
    'Decisiones técnicas': 'x', 'Comprobaciones ejecutadas': '`npm test` → 3/3', Resultados: 'x',
    'Problemas encontrados': 'x', Limitaciones: 'x', 'Riesgos pendientes': 'x', ...over,
  }).filter(([, v]) => v !== null).map(([k, v]) => `## ${k}\n${v}`).join('\n\n');

test('informe de subagente: se devuelve una vez si faltan apartados o evidencias', () => {
  const stop = (last_assistant_message, over = {}) =>
    run('subagent-report.mjs', { hook_event_name: 'SubagentStop', session_id: 's', agent_id: 'a1', agent_type: 'qa-engineer', stop_hook_active: false, last_assistant_message, ...over });
  assert.equal(stop(report()).json, null);
  assert.equal(stop('Todo correcto, tests superados.').json.decision, 'block');
  assert.match(stop(report({ Limitaciones: null })).json.reason, /Limitaciones/);
  assert.match(stop(report({ 'Comprobaciones ejecutadas': 'Todo pasa.' })).json.reason, /orden/);
  assert.equal(stop(report({ 'Comprobaciones ejecutadas': 'No ejecutadas: solo lectura.' })).json, null);
  assert.equal(stop('Todo correcto.', { stop_hook_active: true }).json, null, 'no insiste en bucle');
  assert.equal(stop('Todo correcto.', { agent_type: 'Explore' }).json, null, 'solo los agentes del proyecto');
});

test('informe entregado con SubagentHandback: se rechaza una vez y no se pierde', () => {
  const hand = (message) =>
    run('subagent-report.mjs', { hook_event_name: 'PreToolUse', session_id: 's', agent_id: 'h1', agent_type: 'code-reviewer', tool_name: 'SubagentHandback', tool_input: { message } }).json?.hookSpecificOutput.permissionDecision;
  assert.equal(hand('Todo bien'), 'deny');
  assert.equal(hand('Todo bien'), undefined);
});

test('control de cierre: ejecuta lo afectado, bloquea una vez y no repite lo ya superado', () => {
  const areas = { demo: { paths: ['demo'], checks: [['node', 'demo/check.mjs']] } };
  put('areas.json', JSON.stringify(areas));
  put('demo/check.mjs', 'process.exit(0);\n');
  const gate = (event, over = {}) => {
    const r = spawnSync(process.execPath, [join(HOOKS, 'quality-gate.mjs'), '--hook'], {
      input: JSON.stringify({ hook_event_name: event, session_id: 'g', stop_hook_active: false, background_tasks: [], ...over }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: project, CYBERFORGE_GATE_AREAS: join(project, 'areas.json') },
    });
    return { ...r, json: r.stdout.trim() ? JSON.parse(r.stdout) : null };
  };
  gate('SessionStart');
  assert.equal(gate('Stop').json, null, 'sin cambios no se ejecuta nada');

  put('demo/check.mjs', "console.log('fallo aposta'); process.exit(1);\n");
  const running = gate('Stop', { background_tasks: [{ type: 'subagent', status: 'running' }] });
  assert.equal(running.json, null, 'con subagentes trabajando se espera');
  const failed = gate('Stop');
  assert.equal(failed.json.decision, 'block');
  assert.match(failed.json.reason, /fallo aposta/);
  const again = gate('Stop', { stop_hook_active: true });
  assert.equal(again.json.decision, undefined, 'no bloquea dos veces seguidas');
  assert.match(again.json.systemMessage, /NO superado/);

  const missing = { demo: { ...areas.demo, needs: 'no-existe' } };
  put('areas.json', JSON.stringify(missing));
  assert.match(gate('Stop').json.systemMessage, /NO comprobado/);
  assert.match(gate('Stop').json.systemMessage, /NO comprobado/, 'lo no comprobado no cuenta como superado');
  put('areas.json', JSON.stringify(areas));
  const manual = spawnSync(process.execPath, [join(HOOKS, 'quality-gate.mjs')], {
    stdio: ['pipe', 'pipe', 'pipe'], input: 'ruido que no es de un hook', encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: project, CYBERFORGE_GATE_AREAS: join(project, 'areas.json') },
  });
  assert.equal(manual.status, 1, 'a mano y sin zonas las comprueba todas');
  assert.match(manual.stdout, /fallo aposta/);

  put('demo/check.mjs', 'process.exit(0); // arreglado\n');
  assert.match(gate('Stop').json.systemMessage, /demo/);
  assert.equal(gate('Stop').json, null, 'lo superado no se repite');
});
