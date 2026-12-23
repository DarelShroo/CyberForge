/** Cliente de la API. Los errores llevan el mensaje del servidor y su código HTTP. */
import type {
  AssessmentResult, CheckResult, ConceptDetail, Environment, ExecResult, ExerciseAnswerResult, ExerciseSolution,
  Account, AccountSession, AuthStatus, Coverage, EvaluationStart, EvaluationStatus, EvidenceResult, FinishResult, LabDetail, Profile, LabSummary, Library, ProgressOverview, Ranking, SubjectDetail, SubjectSummary, TerminalOutput, TopicDetail,
} from './types';

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code = '') {
    super(message);
  }
}

const BASE = '/api/v1';

/**
 * Token CSRF de la sesión actual. Lo entrega el servidor al entrar y en
 * /auth/status; se guarda solo en memoria y acompaña a cada cambio.
 */
let csrfToken: string | null = null;

function send(method: string, path: string, body: unknown, keepalive = false): Promise<Response> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (csrfToken && method !== 'GET') headers['X-CSRF-Token'] = csrfToken;
  return fetch(`${BASE}${path}`, {
    method, headers, keepalive, credentials: 'same-origin',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

async function request<T>(method: string, path: string, body?: unknown, retry = true): Promise<T> {
  let res: Response;
  try {
    res = await send(method, path, body);
  } catch {
    throw new ApiError('No se puede conectar con el servidor de CyberForge.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.ok && data && typeof data === 'object' && 'csrfToken' in data) csrfToken = data.csrfToken as string | null;
  // Se ha vuelto a entrar desde otra pestaña: el token de esta ya no vale.
  if (res.status === 403 && data.code === 'CSRF' && retry) {
    await request('GET', '/auth/status');
    return request<T>(method, path, body, false);
  }
  if (!res.ok) {
    // Sesión caducada o cerrada en otra pestaña: volver a la pantalla de acceso.
    if (res.status === 401 && !path.startsWith('/auth/') && !location.hash.startsWith('#/acceso')) {
      const next = location.hash.slice(1) || '/';
      location.hash = `#/acceso?next=${encodeURIComponent(next)}`;
    }
    throw new ApiError(data.message || `Error ${res.status}`, res.status, data.code);
  }
  return data as T;
}

const enc = encodeURIComponent;
const topicPath = (s: string, t: string) => `/subjects/${enc(s)}/topics/${enc(t)}`;
const labPath = (l: string) => `/labs/${enc(l)}`;

/** Rutas base de las evaluaciones (ver backend/src/evaluations). */
export const evaluationPath = {
  topic: (s: string, t: string) => `${topicPath(s, t)}/assessment`,
  unit: (s: string, u: string) => `/subjects/${enc(s)}/units/${enc(u)}/exam`,
  subject: (s: string) => `/subjects/${enc(s)}/exam`,
};

export const api = {
  authStatus: () => request<AuthStatus>('GET', '/auth/status'),
  login: (username: string, password: string) => request<{ profile: Profile }>('POST', '/auth/login', { username, password }),
  register: (body: { username: string; password: string; name?: string; claimCode?: string }) =>
    request<{ profile: Profile; adoptedLegacy: boolean }>('POST', '/auth/register', body),
  logout: () => request<{ ok: true }>('POST', '/auth/logout', {}),
  changePassword: (current: string, password: string) => request<{ ok: true }>('POST', '/auth/password', { current, password }),
  forgotPassword: (identifier: string) => request<{ ok: true }>('POST', '/auth/password/forgot', { identifier }),
  resetPassword: (token: string, password: string) => request<{ ok: true }>('POST', '/auth/password/reset', { token, password }),
  account: () => request<Account>('GET', '/auth/me'),
  updateProfile: (name: string) => request<{ profile: Profile }>('PATCH', '/auth/profile', { name }),
  setEmail: (email: string | null, password: string) => request<{ pending: boolean }>('PUT', '/auth/email', { email, password }),
  verifyEmail: (token: string) => request<{ ok: true }>('POST', '/auth/email/verify', { token }),
  sessions: () => request<AccountSession[]>('GET', '/auth/sessions'),
  closeSession: (id: string) => request<{ ok: true }>('DELETE', `/auth/sessions/${enc(id)}`),
  closeOtherSessions: () => request<{ ok: true; count: number }>('DELETE', '/auth/sessions'),

  subjects: () => request<SubjectSummary[]>('GET', '/subjects'),
  subject: (id: string) => request<SubjectDetail>('GET', `/subjects/${enc(id)}`),
  coverage: (id: string) => request<Coverage>('GET', `/subjects/${enc(id)}/coverage`),
  topic: (s: string, t: string) => request<TopicDetail>('GET', topicPath(s, t)),
  markRead: (s: string, t: string, section: string) =>
    request<{ progress: TopicDetail['progress'] }>('POST', `${topicPath(s, t)}/sections/${enc(section)}/read`, {}),
  answerExercise: (s: string, t: string, ex: string, answer: unknown) =>
    request<ExerciseAnswerResult>('POST', `${topicPath(s, t)}/exercises/${enc(ex)}`, { answer }),
  exerciseSolution: (s: string, t: string, ex: string) =>
    request<ExerciseSolution>('POST', `${topicPath(s, t)}/exercises/${enc(ex)}/solution`, {}),
  evaluationStatus: (base: string) => request<EvaluationStatus>('GET', base),
  evaluationStart: (base: string) => request<EvaluationStart>('POST', `${base}/attempt`, {}),
  evaluationSubmit: (base: string, attemptId: string, answers: Record<string, unknown>) =>
    request<AssessmentResult>('POST', base, { attemptId, answers }),

  environment: () => request<Environment>('GET', '/environment'),
  labs: () => request<LabSummary[]>('GET', '/labs'),
  lab: (id: string) => request<LabDetail>('GET', labPath(id)),
  startLab: (id: string) => request<Pick<LabDetail, 'environmentStatus' | 'progress'>>('POST', `${labPath(id)}/start`, {}),
  resetLab: (id: string) => request<Pick<LabDetail, 'environmentStatus' | 'progress'>>('POST', `${labPath(id)}/reset`, {}),
  exec: (id: string, command: string) => request<ExecResult>('POST', `${labPath(id)}/exec`, { command }),
  check: (id: string, activity: string) => request<CheckResult>('POST', `${labPath(id)}/activities/${enc(activity)}/check`, {}),
  submitEvidence: (id: string, activity: string, body: { fields: Record<string, string>; answers: Record<string, unknown> }) =>
    request<EvidenceResult>('POST', `${labPath(id)}/activities/${enc(activity)}/evidence`, body),
  finishLab: (id: string) => request<FinishResult>('POST', `${labPath(id)}/finish`, {}),
  terminalOpen: (id: string, cols: number, rows: number) => request<{ id: string }>('POST', `${labPath(id)}/terminal`, { cols, rows }),
  terminalOutput: (term: string, since: number) => request<TerminalOutput>('GET', `/terminal/${enc(term)}/output?since=${since}`),
  terminalInput: (term: string, data: string) => request<{ ok: true }>('POST', `/terminal/${enc(term)}/input`, { data }),
  terminalResize: (term: string, cols: number, rows: number) => request<{ ok: true }>('POST', `/terminal/${enc(term)}/resize`, { cols, rows }),
  terminalClose: (term: string) => request<{ ok: true }>('POST', `/terminal/${enc(term)}/close`, {}),
  /** Al salir de la página: la petición sigue aunque se cierre la pestaña. */
  terminalAbandon: (term: string) => { send('POST', `/terminal/${enc(term)}/close`, {}, true).catch(() => {}); },

  concepts: () => request<Library>('GET', '/concepts'),
  concept: (id: string) => request<ConceptDetail>('GET', `/concepts/${enc(id)}`),
  setFavorite: (id: string, favorite: boolean) => request<{ favorites: string[] }>('PUT', `/concepts/${enc(id)}/favorite`, { favorite }),

  progress: () => request<ProgressOverview>('GET', '/progress'),
  resetProgress: (scope: 'all' | 'subject' | 'lab', id?: string) =>
    request<{ ok: true; environmentRestored: boolean }>('POST', '/progress/reset', { scope, id }),

  adminRanking: () => request<Ranking>('GET', '/admin/ranking'),
};
