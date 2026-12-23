import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@jest/globals';
import type * as ConceptSearch from '../../../web/src/lib/concept-search.mjs';
import type { RawConcept } from '../../src/catalog/content-bundle.js';
import { parseTopicRef } from '../../src/catalog/content-validator.js';
import { bundle, REPO } from '../support/content.js';

/** Biblioteca de conceptos: inventario de la clase, relaciones, procedencia y el buscador que usa la interfaz. */
const CLASS_FILE = join(REPO, 'docs/curso/classes/2026-12-10-security-fundamentals.md');
const MODULE_FILE = join(REPO, 'docs/curso/classes/2026-12-15-fundamentals-module.md');
const PRACTICE6_FILE = join(REPO, 'docs/curso/classes/2026-12-20-practica6-devsecops.md');
const PRACTICE3_FILE = join(REPO, 'docs/curso/classes/2026-12-21-practica3-ia-ofensiva.md');
const PRACTICE4_FILE = join(REPO, 'docs/curso/classes/2026-12-21-practica4-boot2root.md');

/**
 * Los siete temas escritos a partir de la clase del 2026-12-10 (desde el
 * 2026-12-15 en el módulo «Fundamentos»; content/moves.json) y el tema al que
 * pasó su sección del modelo OSI.
 */
const CLASS_TOPICS = [
  'foundations/security-fundamentals',
  'foundations/defense-architecture',
  'foundations/network-models',
  'foundations/risk-resilience',
  'foundations/roles-legal-framework',
  'foundations/social-engineering-malware',
  'foundations/attack-lifecycle-incident-response',
  'foundations/vulnerability-management',
];

/**
 * Todos los términos del inventario de la clase, en el orden de sus apartados,
 * con el concepto que debe salir primero al buscarlos.
 */
const INVENTORY: [term: string, conceptId: string][] = [
  // 1.1
  ['seguridad informática', 'seguridad-informatica'],
  ['ciberseguridad', 'ciberseguridad'],
  ['ciberdefensa', 'ciberdefensa'],
  // 1.2
  ['Data at Rest', 'datos-en-reposo'],
  ['Data in Transit', 'datos-en-transito'],
  ['Data in Use', 'datos-en-uso'],
  ['BitLocker', 'bitlocker'],
  ['LUKS', 'luks'],
  ['TLS', 'tls'],
  ['HTTPS', 'https'],
  ['SSH', 'ssh'],
  ['VPN', 'vpn'],
  ['WireGuard', 'wireguard'],
  ['aislamiento de procesos', 'aislamiento-procesos'],
  ['contenedores', 'contenedores'],
  ['control de accesos', 'authz'],
  // 1.3
  ['tríada CIA', 'cia'],
  ['confidencialidad', 'confidencialidad'],
  ['AES', 'aes'],
  ['integridad', 'integridad'],
  ['SHA-256', 'sha-256'],
  ['firma digital', 'firma-digital'],
  ['control de cambios', 'control-cambios'],
  ['disponibilidad', 'disponibilidad'],
  ['ransomware', 'ransomware'],
  ['DDoS', 'ddos'],
  ['copias de seguridad', 'copia-de-seguridad'],
  ['alta disponibilidad', 'alta-disponibilidad'],
  ['balanceo', 'balanceo-carga'],
  ['A·N·T', 'principios-ant'],
  ['autenticación', 'authn'],
  ['no repudio', 'no-repudio'],
  ['trazabilidad', 'trazabilidad'],
  // 1.4
  ['mínimo privilegio', 'minimo-privilegio'],
  ['defensa en profundidad', 'defensa-en-profundidad'],
  ['superficie de ataque', 'superficie-ataque'],
  ['IAM', 'iam'],
  ['onboarding', 'onboarding'],
  ['offboarding', 'offboarding'],
  ['cuentas nominales', 'cuenta-nominal'],
  ['cuentas genéricas', 'cuenta-generica'],
  ['segregación de funciones', 'segregacion-funciones'],
  ['revocación de credenciales', 'revocacion-credenciales'],
  ['tokens', 'jwt'],
  ['accesos remotos', 'revocacion-credenciales'],
  // 1.5
  ['preventivas', 'medidas-preventivas'],
  ['detectivas', 'medidas-detectivas'],
  ['correctivas', 'medidas-correctivas'],
  ['firewall', 'firewall'],
  ['WAF', 'waf'],
  ['SQL Injection', 'inyeccion-sql'],
  ['XSS', 'xss'],
  ['IDS', 'ids'],
  ['IPS', 'ips'],
  // 1.6
  ['OSI', 'modelo-osi'],
  ['TCP/IP', 'modelo-tcp-ip'],
  ['HTTP', 'http'],
  ['DNS', 'dns'],
  ['SMTP', 'smtp'],
  ['APIs REST', 'api-rest'],
  ['proxy inverso', 'proxy-inverso'],
  ['JWT', 'jwt'],
  ['TCP', 'tcp'],
  ['UDP', 'udp'],
  ['puertos', 'puerto'],
  ['firewall stateful', 'firewall-stateful'],
  ['SYN Flood', 'syn-flood'],
  ['UDP Flood', 'udp-flood'],
  ['IPv4', 'ip'],
  ['IPv6', 'ip'],
  ['ICMP', 'icmp'],
  ['IPsec', 'ipsec'],
  ['enrutamiento', 'enrutamiento'],
  ['ACL', 'acl'],
  ['LAN', 'lan'],
  ['DMZ', 'dmz'],
  ['Ethernet', 'ethernet'],
  ['Wi-Fi', 'wpa3'],
  ['WPA3', 'wpa3'],
  ['ARP', 'arp'],
  ['MAC', 'direccion-mac'],
  ['VLAN', 'vlan'],
  ['802.1X', 'ieee-8021x'],
  ['Port Security', 'port-security'],
  ['Dynamic ARP Inspection', 'dai'],
  ['DAI', 'dai'],
  ['seguridad física', 'seguridad-fisica'],
  // 1.7
  ['activo', 'activo'],
  ['amenaza', 'amenaza'],
  ['vulnerabilidad', 'vulnerabilidad'],
  ['riesgo inherente', 'riesgo-inherente'],
  ['salvaguardas', 'salvaguarda'],
  ['riesgo residual', 'riesgo-residual'],
  ['probabilidad', 'probabilidad-impacto'],
  ['impacto', 'probabilidad-impacto'],
  // 1.8
  ['regla 3-2-1', 'regla-3-2-1'],
  ['RPO', 'rpo'],
  ['RTO', 'rto'],
  ['cifrado de disco completo', 'cifrado-disco-completo'],
  // 1.9
  ['Zero Trust', 'zero-trust'],
  ['castillo y foso', 'castillo-y-foso'],
  ['AuthN', 'authn'],
  ['MFA', 'mfa'],
  ['claves SSH', 'ssh'],
  ['HTTP 401', 'http-401'],
  ['AuthZ', 'authz'],
  ['RBAC', 'rbac'],
  ['permisos POSIX', 'permisos-posix'],
  ['HTTP 403', 'http-403'],
  // 1.10
  ['3-2-1-1-0', 'regla-3-2-1-1-0'],
  ['copias inmutables', 'copia-inmutable'],
  ['Air-Gapped', 'air-gap'],
  ['Air-Gap', 'air-gap'],
  ['WORM', 'worm'],
  ['Write Once, Read Many', 'worm'],
  ['verificación de restauraciones', 'verificacion-restauraciones'],
  ['sincronización', 'sincronizacion'],
  ['OneDrive', 'sincronizacion'],
  ['Google Drive', 'sincronizacion'],
  ['Dropbox', 'sincronizacion'],
  ['S3 Object Lock', 's3-object-lock'],
  ['Hardened Repository', 'hardened-repository'],
  ['chattr +i', 'chattr-inmutable'],
  ['XFS', 'chattr-inmutable'],
  ['ext4', 'chattr-inmutable'],
  ['ZFS', 'instantaneas-zfs-nas'],
  ['NAS', 'instantaneas-zfs-nas'],
  ['ventanas de retención', 'ventana-retencion'],
  // 2.1
  ['Red Team', 'red-team'],
  ['Blue Team', 'blue-team'],
  ['SOC', 'soc'],
  ['Purple Team', 'purple-team'],
  ['GRC', 'grc'],
  ['auditoría', 'auditoria'],
  // 2.2
  ['197 bis', 'codigo-penal-197-bis'],
  ['264', 'codigo-penal-264'],
  ['autorización expresa', 'autorizacion-expresa'],
  ['Rules of Engagement', 'roe'],
  ['RoE', 'roe'],
  ['alcance', 'roe'],
  ['ventana temporal', 'roe'],
  ['contacto de emergencia', 'roe'],
  ['INCIBE-CERT', 'incibe-cert'],
  ['CCN-CERT', 'ccn-cert'],
  ['AEPD', 'aepd'],
  ['RGPD', 'rgpd'],
  ['ENS', 'ens'],
  ['brecha de datos personales', 'brecha-datos-personales'],
  ['72 horas', 'notificacion-72-horas'],
  // 2.3
  ['phishing', 'phishing'],
  ['Spear Phishing', 'spear-phishing'],
  ['Smishing', 'smishing'],
  ['Vishing', 'vishing'],
  ['Pretexting', 'pretexting'],
  ['MFA Fatigue', 'mfa-fatigue'],
  ['urgencia artificial', 'resortes-psicologicos'],
  ['autoridad percibida', 'resortes-psicologicos'],
  ['miedo a sanciones', 'resortes-psicologicos'],
  ['manipulación de la confianza', 'resortes-psicologicos'],
  ['segundo canal', 'segundo-canal'],
  ['Number Matching', 'number-matching'],
  ['FIDO2', 'fido2'],
  ['WebAuthn', 'webauthn'],
  // 2.4
  ['infostealer', 'infostealer'],
  ['spyware', 'spyware'],
  ['troyano', 'troyano'],
  ['RAT', 'rat'],
  ['gusano', 'gusano'],
  ['virus', 'virus'],
  ['rootkit', 'rootkit'],
  ['bootkit', 'bootkit'],
  ['malware de firmware', 'malware-firmware'],
  ['fileless malware', 'fileless-malware'],
  ['botnet', 'botnet'],
  ['wiper', 'wiper'],
  ['backdoor', 'backdoor'],
  ['webshell', 'webshell'],
  ['cryptojacker', 'cryptojacker'],
  ['adware', 'adware'],
  ['scareware', 'scareware'],
  ['malware', 'malware'],
  // 2.5
  ['CVE', 'cve'],
  ['CVE-2024-3094', 'xz-utils'],
  ['CWE', 'cwe'],
  ['CWE-89', 'inyeccion-sql'],
  ['CWE-78', 'inyeccion-ordenes'],
  ['CVSS v3.1', 'cvss'],
  ['vector CVSS', 'vector-cvss'],
  ['Attack Vector', 'vector-cvss'],
  ['CISA KEV', 'cisa-kev'],
  // 2.6
  ['reconocimiento', 'cyber-kill-chain'],
  ['armamentización', 'armamentizacion'],
  ['entrega', 'cyber-kill-chain'],
  ['explotación', 'cyber-kill-chain'],
  ['instalación', 'cyber-kill-chain'],
  ['mando y control', 'c2'],
  ['movimiento lateral', 'movimiento-lateral'],
  ['acciones sobre el objetivo', 'cyber-kill-chain'],
  ['Cyber Kill Chain', 'cyber-kill-chain'],
  ['MITRE ATT&CK', 'mitre-attack'],
  ['TTP', 'ttp'],
  ['tácticas', 'ttp'],
  // 2.7
  ['preparación', 'ciclo-respuesta-incidentes'],
  ['detección y análisis', 'ciclo-respuesta-incidentes'],
  ['contención', 'contencion'],
  ['erradicación y recuperación', 'ciclo-respuesta-incidentes'],
  ['lecciones aprendidas', 'ciclo-respuesta-incidentes'],
  ['triaje', 'triaje'],
  ['IOC', 'ioc'],
  ['preservación de evidencias', 'preservacion-evidencias'],
  ['aislamiento', 'aislamiento-equipo'],
  ['copias limpias', 'recuperacion-copias-limpias'],
  ['informe post-incidente', 'informe-post-incidente'],
  ['NIST', 'nist-sp-800-61'],
  ['INCIBE', 'incibe-cert'],
  // 2.8
  ['SIEM', 'siem'],
  ['EDR', 'edr'],
  ['XDR', 'xdr'],
  ['Zero-Day', 'zero-day'],
  // 2.9
  ['CVSS v4.0', 'cvss-v4'],
  ['EPSS', 'epss'],
  // 2.10
  ['Supply Chain Attack', 'ataque-cadena-suministro'],
  ['dependencias', 'dependencia-software'],
  ['npm', 'npm'],
  ['PyPI', 'pypi'],
  ['XZ Utils', 'xz-utils'],
  ['SBOM', 'sbom'],
  ['Software Bill of Materials', 'sbom'],
  // Criptografía (alcance de la clase)
  ['cifrado', 'cifrado'],
  ['hash', 'hash'],
];

const CATEGORY_TITLES = [
  'Fundamentos de ciberseguridad',
  'Principios de seguridad',
  'Criptografía',
  'Arquitectura y defensa',
  'Redes y protocolos',
  'Identidad y control de acceso',
  'Copias de seguridad y resiliencia',
  'Malware',
  'Ingeniería social',
  'Gestión de vulnerabilidades',
  'Operaciones SOC',
  'Equipos y perfiles profesionales',
  'Gestión de incidentes',
  'Legislación y cumplimiento',
  'Desarrollo seguro',
];

const searchLib = (await import(join(REPO, 'web/src/lib/concept-search.mjs'))) as typeof ConceptSearch;
const concepts = bundle.categories.flatMap((c) => c.concepts);
const byId = new Map(concepts.map((c) => [c.id, c]));
const index = searchLib.buildIndex(concepts);
const top = (query: string) => searchLib.search(index, query)[0]?.concept.id;

test('las quince categorías iniciales existen en su orden (las nuevas van detrás) y ninguna está vacía', () => {
  const categories = [...bundle.categories].sort((a, b) => a.order - b.order);
  expect(categories.slice(0, CATEGORY_TITLES.length).map((c) => c.title)).toEqual(CATEGORY_TITLES);
  expect(bundle.categories.filter((c) => !c.concepts.length)).toEqual([]);
});

test('cada término del inventario de la clase está incorporado y el buscador lo encuentra primero', () => {
  expect(INVENTORY.filter(([, id]) => !byId.has(id))).toEqual([]);
  expect(INVENTORY.filter(([term, id]) => top(term) !== id).map(([term]) => [term, top(term)])).toEqual([]);
});

test('los ejemplos del encargo se encuentran por su sigla y por su nombre completo', () => {
  const pairs: [string, string][] = [
    ['CIA', 'Confidentiality, Integrity, Availability'],
    ['AES', 'Advanced Encryption Standard'],
    ['TLS', 'Transport Layer Security'],
    ['WORM', 'Write Once, Read Many'],
    ['RPO', 'Recovery Point Objective'],
    ['RTO', 'Recovery Time Objective'],
    ['CVE', 'Common Vulnerabilities and Exposures'],
    ['CWE', 'Common Weakness Enumeration'],
    ['CVSS', 'Common Vulnerability Scoring System'],
    ['EPSS', 'Exploit Prediction Scoring System'],
    ['IDS', 'Intrusion Detection System'],
    ['IPS', 'Intrusion Prevention System'],
    ['WAF', 'Web Application Firewall'],
    ['SIEM', 'Security Information and Event Management'],
    ['EDR', 'Endpoint Detection and Response'],
    ['XDR', 'Extended Detection and Response'],
    ['IOC', 'Indicator of Compromise'],
    ['IAM', 'Identity and Access Management'],
    ['AuthN', 'Autenticación'],
    ['AuthZ', 'Autorización'],
    ['RBAC', 'Role-Based Access Control'],
    ['SBOM', 'Software Bill of Materials'],
    ['RAT', 'Remote Access Trojan'],
    ['C2', 'Command and Control'],
    ['DAI', 'Dynamic ARP Inspection'],
    ['VLAN', 'Virtual LAN'],
    ['DMZ', 'Zona desmilitarizada'],
  ];
  for (const [acronym, full] of pairs) {
    expect([acronym, top(acronym)]).toEqual([acronym, expect.any(String)]);
    expect([full, top(full)]).toEqual([full, top(acronym)]);
  }
  for (const id of ['sha-256', 'fido2', 'webauthn', 'air-gap']) expect(byId.has(id)).toBe(true);
});

test('la búsqueda ignora mayúsculas, tildes y signos', () => {
  expect(top('sha256')).toBe('sha-256');
  expect(top('autenticacion')).toBe('authn');
  expect(top('8021x')).toBe('ieee-8021x');
  expect(top('32110')).toBe('regla-3-2-1-1-0');
  expect(top('  RpO ')).toBe('rpo');
  expect(top('datos reposo')).toBe('datos-en-reposo');
  expect(searchLib.search(index, '---')).toEqual([]);
  expect(searchLib.highlight('Autenticación <b>', 'autenticacion', (s) => s.replaceAll('<', '&lt;'))).toBe(
    '<mark>Autenticación</mark> &lt;b>',
  );
});

test('las cadenas de conceptos del encargo están enlazadas entre sí', () => {
  const linked = (a: string, b: string) => byId.get(a)!.related.includes(b) || byId.get(b)!.related.includes(a);
  for (const chain of [
    ['cve', 'cwe', 'cvss', 'epss', 'cisa-kev'],
    ['rpo', 'rto', 'copia-de-seguridad', 'regla-3-2-1-1-0', 'worm'],
    ['authn', 'mfa', 'fido2', 'webauthn'],
  ])
    chain.slice(1).forEach((id, i) => expect([chain[i], id, linked(chain[i]!, id)]).toEqual([chain[i], id, true]));
});

test('ningún concepto queda aislado: todos tienen al menos una relación', () => {
  const referenced = new Set(concepts.flatMap((c) => c.related));
  expect(concepts.filter((c) => !c.related.length && !referenced.has(c.id)).map((c) => c.id)).toEqual([]);
});

test('los acrónimos están desarrollados y las definiciones no son circulares', () => {
  const norm = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const bad = concepts.filter(
    (c) =>
      (c.acronym && norm(c.name) === norm(c.acronym)) ||
      norm(c.definition).includes(norm(c.name)) ||
      c.definition.length < 20,
  );
  expect(bad.map((c) => c.id)).toEqual([]);
});

/**
 * Procedencia por fuente:
 *   clase-2026-12-10  apartados reales de la clase y solo sus siete temas;
 *   ceti              «<UNIDAD>» o «<UNIDAD>#<apartado>» de una unidad existente;
 *   curriculo         «<módulo>-<RA>» del RD 479/2020;
 *   cyberforge        ampliación propia: cita el tema que la desarrolla;
 *   modulo-2026-12-15 apartados reales del programa del módulo de fundamentos
 *                     («3.1» … «6.16», «P1» … «P5») y solo temas de ese módulo.
 *   practica-6-2026-12-20  apartados reales del encargo de la práctica 6
 *                     («F1» … «F3», «3.A» … «3.G», «5»).
 *   practica-3-2026-12-21  apartados reales del documento de la práctica 3 de IA
 *                     («C1», «F1» … «F3», «S1», «S2», «E1»).
 */
test('procedencia: cada concepto cita su fuente y los de la clase no salen de su alcance', () => {
  const sections = new Set([...readFileSync(CLASS_FILE, 'utf8').matchAll(/^### (\d+\.\d+)\./gm)].map((m) => m[1]!));
  const moduleSections = new Set(
    [...readFileSync(MODULE_FILE, 'utf8').matchAll(/^### (\d+\.\d+|P\d)\./gm)].map((m) => m[1]!),
  );
  const practice6Sections = new Set(
    [...readFileSync(PRACTICE6_FILE, 'utf8').matchAll(/^\| (F\d|\d(?:\.[A-Z])?) \|/gm)].map((m) => m[1]!),
  );
  const practice3Sections = new Set(
    [...readFileSync(PRACTICE3_FILE, 'utf8').matchAll(/^\| (C1|F\d|S\d|E1) \|/gm)].map((m) => m[1]!),
  );
  const practice4Sections = new Set(
    [...readFileSync(PRACTICE4_FILE, 'utf8').matchAll(/\(F(\d{1,2})\)/g)].map((m) => `F${m[1]}`),
  );
  const unitCodes = new Set(bundle.subjects.flatMap((s) => s.units.map((u) => u.code)));
  const outcomes = new Set(bundle.curriculum.flatMap((m) => m.ra.map((r) => `${m.codigo}-${r.id}`)));
  // Los temas de la clase forman parte del módulo «Fundamentos», cuyos temas
  // nuevos desarrollan también los conceptos de la clase (hash, SHA-256, TLS…).
  const inClass = (ref: string) => {
    const t = parseTopicRef(ref);
    return t !== null && t.subjectId === 'foundations';
  };
  const valid: Record<string, (c: RawConcept) => boolean> = {
    'clase-2026-12-10': (c) => c.origin.every((ref) => sections.has(ref)) && c.topics.every(inClass),
    ceti: (c) =>
      c.origin.every((ref) => {
        const m = /^([A-Z]{2,3}\d{2})(?:#[\w.-]+)?$/.exec(ref);
        return m !== null && unitCodes.has(m[1]!);
      }),
    curriculo: (c) => c.origin.every((ref) => outcomes.has(ref)),
    cyberforge: () => true,
    'modulo-2026-12-15': (c) =>
      c.origin.every((ref) => moduleSections.has(ref)) && c.topics.every((ref) => ref.startsWith('foundations/')),
    'practica-6-2026-12-20': (c) => c.origin.every((ref) => practice6Sections.has(ref)),
    'practica-3-2026-12-21': (c) => c.origin.every((ref) => practice3Sections.has(ref)),
    'practica-4-2026-12-21': (c) => c.origin.every((ref) => practice4Sections.has(ref)),
  };
  expect(concepts.filter((c) => !valid[c.source]?.(c)).map((c) => c.id)).toEqual([]);

  // Fuera de alcance según el propio inventario de la clase (solo sus fichas).
  const text = JSON.stringify(concepts.filter((c) => c.source === 'clase-2026-12-10'));
  for (const banned of [/\bRSA\b/, /\bECC\b/, /Diffie/i, /\bPKI\b/, /curvas? elípticas?/i, /modos? de AES/i])
    expect(text).not.toMatch(banned);
});

test('cada sección de teoría del módulo de fundamentos tiene sus conceptos en la biblioteca', () => {
  // La introducción (objetivos y conocimientos previos) y el resumen no son teoría.
  const cited = new Set(concepts.flatMap((c) => c.topics));
  const missing = bundle.topics
    .filter((t) => t.subjectId === 'foundations')
    .flatMap((t) =>
      t.sections
        .filter((s) => !['summary', 'introduction'].includes(s.id))
        .map((s) => `${t.subjectId}/${t.id}#${s.id}`),
    )
    .filter((ref) => !cited.has(ref));
  expect(missing).toEqual([]);
});

test('los temas de la clase no repiten en sus glosarios definiciones de la biblioteca', () => {
  for (const ref of CLASS_TOPICS) {
    const [subject, topic] = ref.split('/') as [string, string];
    const dir = join(REPO, 'content/subjects', subject, 'topics', topic);
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.md')))
      expect(readFileSync(join(dir, f), 'utf8')).not.toMatch(/### Glosario\n\n\| Término/);
  }
});
