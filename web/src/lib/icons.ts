/** Iconos que el contenido nombra (asignaturas, categorías de la biblioteca) → Lucide. */
import type { Component } from 'vue';
import {
  Shield, Rocket, Target, Search, TriangleAlert, Scale, Lock, KeyRound, Network, User, Users, Archive, Bug,
  MessageSquare, Eye, Code, Tag, Link, BookOpen, Layers, FlaskConical, Library, Star, Terminal, Flag, Smartphone, Fingerprint,
  GitBranch,
} from '@lucide/vue';

const MAP: Record<string, Component> = {
  shield: Shield, rocket: Rocket, target: Target, search: Search, alert: TriangleAlert, scale: Scale, lock: Lock,
  key: KeyRound, network: Network, user: User, users: Users, archive: Archive, bug: Bug, message: MessageSquare,
  eye: Eye, code: Code, tag: Tag, link: Link, book: BookOpen, layers: Layers, flask: FlaskConical, library: Library,
  star: Star, terminal: Terminal, flag: Flag, smartphone: Smartphone, git: GitBranch, fingerprint: Fingerprint,
};

export const iconFor = (name: string | undefined): Component => (name && MAP[name]) || BookOpen;
