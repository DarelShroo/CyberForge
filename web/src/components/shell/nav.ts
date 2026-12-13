import type { Component } from 'vue';
import { LayoutDashboard, BookOpen, Library, FlaskConical, ChartNoAxesColumn } from '@lucide/vue';

export interface NavItem { id: string; label: string; to: string; icon: Component }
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
];
