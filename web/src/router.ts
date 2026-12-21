import { createRouter, createWebHashHistory } from 'vue-router';
import { useAuth } from './composables/useAuth';

/**
 * Rutas con hash: el contenido (Markdown, fichas de la biblioteca) enlaza a
 * «#/asignaturas/…», «#/biblioteca/conceptos/…», «?seccion=…», «?tab=…».
 */
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/acceso', component: () => import('./views/LoginView.vue'), meta: { public: true } },
    { path: '/restablecer', component: () => import('./views/ResetPasswordView.vue'), meta: { public: true } },
    { path: '/verificar', component: () => import('./views/VerifyEmailView.vue'), meta: { public: true } },
    { path: '/cuenta', component: () => import('./views/AccountView.vue') },
    { path: '/', component: () => import('./views/HomeView.vue'), meta: { nav: 'home' } },
    { path: '/asignaturas', component: () => import('./views/SubjectsView.vue'), meta: { nav: 'subjects' } },
    { path: '/asignaturas/:subjectId', component: () => import('./views/SubjectView.vue'), meta: { nav: 'subjects' }, props: true },
    { path: '/asignaturas/:subjectId/evaluacion', component: () => import('./views/ExamView.vue'), meta: { nav: 'subjects' }, props: (r) => ({ subjectId: r.params.subjectId, unitId: typeof r.query.unidad === 'string' ? r.query.unidad : undefined }) },
    { path: '/asignaturas/:subjectId/temas/:topicId', component: () => import('./views/TopicView.vue'), meta: { nav: 'subjects' }, props: true },
    { path: '/laboratorios', component: () => import('./views/LabsView.vue'), meta: { nav: 'labs' } },
    { path: '/laboratorios/:labId', component: () => import('./views/LabView.vue'), meta: { nav: 'labs' }, props: true },
    { path: '/biblioteca', component: () => import('./views/LibraryView.vue'), meta: { nav: 'library' } },
    { path: '/biblioteca/favoritos', component: () => import('./views/FavoritesView.vue'), meta: { nav: 'library' } },
    { path: '/biblioteca/categorias/:categoryId', component: () => import('./views/CategoryView.vue'), meta: { nav: 'library' }, props: true },
    { path: '/biblioteca/conceptos/:conceptId', component: () => import('./views/ConceptView.vue'), meta: { nav: 'library' }, props: true },
    { path: '/progreso', component: () => import('./views/ProgressView.vue'), meta: { nav: 'progress' } },
    { path: '/administracion/ranking', component: () => import('./views/AdminRankingView.vue'), meta: { nav: 'ranking', roles: ['ADMIN'] } },
    { path: '/:pathMatch(.*)*', component: () => import('./views/NotFoundView.vue') },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved;
    if (to.path === from.path) return false; // cambios de consulta (búsqueda, pestaña): sin saltos
    return { top: 0 };
  },
});

/** Toda la plataforma requiere un perfil: sin sesión, a la pantalla de acceso. */
router.beforeEach(async (to) => {
  if (to.meta.public) return true;
  const auth = useAuth();
  const s = auth.status.value ?? (await auth.refresh().catch(() => null));
  if (s && !s.authenticated) return { path: '/acceso', query: { next: to.fullPath } };
  // Vista de un rol concreto: los demás van al panel. La API también lo impide.
  const roles = to.meta.roles as string[] | undefined;
  if (roles && !(s?.profile && roles.includes(s.profile.role))) return { path: '/' };
  return true;
});
