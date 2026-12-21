import type { Component } from 'vue';
import { LayoutDashboard, BookOpen, Library, FlaskConical, ChartNoAxesColumn, Trophy } from '@lucide/vue';
import type { Role } from '@/api/types';

/** `roles`: solo se muestra a esos roles (el servidor comprueba el permiso de todos modos). */
export interface NavItem { id: string; label: string; to: string; icon: Component; roles?: Role[] }
export interface NavGroup { label?: string; items: NavItem[] }

/** Prioridad del brief: panel → unidades → biblioteca → laboratorios → progreso. */
export const NAV: NavGroup[] = [
  { items: [{ id: 'home', label: 'Panel', to: '/', icon: LayoutDashboard }] },
  {
    label: 'Aprender',
    items: [
      { id: 'subjects', label: 'Asignaturas', to: '/asignaturas', icon: BookOpen },
      { id: 'library', label: 'Biblioteca', to: '/biblioteca', icon: Library },
    ],
  },
  { label: 'Practicar', items: [{ id: 'labs', label: 'Laboratorios', to: '/laboratorios', icon: FlaskConical }] },
  { label: 'Seguimiento', items: [{ id: 'progress', label: 'Progreso', to: '/progreso', icon: ChartNoAxesColumn }] },
  { label: 'Administración', items: [{ id: 'ranking', label: 'Ranking', to: '/administracion/ranking', icon: Trophy, roles: ['ADMIN'] }] },
];

/** Grupos y entradas visibles para un rol; sin rol (sin sesión), solo las comunes. */
export function navFor(role: Role | undefined): NavGroup[] {
  return NAV
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.roles || (role !== undefined && i.roles.includes(role))) }))
    .filter((g) => g.items.length);
}
