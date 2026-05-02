/* ============================================================
   SerMind Web — Storage Service (localStorage persistence)
   ============================================================ */

import { Sermon, Idea, Devotional, UserProfile } from './types';

const STORAGE_KEYS = {
  SERMONS: 'sermind_sermons',
  IDEAS: 'sermind_ideas',
  DEVOTIONALS: 'sermind_devotionals',
  PROFILE: 'sermind_profile',
} as const;

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage error:', e);
  }
}

// ── Sermon CRUD ──

export function getSermons(): Sermon[] {
  return getItem<Sermon[]>(STORAGE_KEYS.SERMONS, []);
}

export function getSermon(id: string): Sermon | undefined {
  return getSermons().find(s => s.id === id);
}

export function createSermon(data: Partial<Sermon>): Sermon {
  const now = new Date().toISOString();
  const sermon: Sermon = {
    id: generateId(),
    title: data.title || 'Novo Sermão',
    theme: data.theme || '',
    bibleReference: data.bibleReference || '',
    introduction: data.introduction || '',
    body: data.body || '',
    conclusion: data.conclusion || '',
    notes: data.notes || '',
    tags: data.tags || [],
    status: data.status || 'draft',
    createdAt: now,
    updatedAt: now,
    duration: data.duration,
    archived: false,
  };
  const sermons = getSermons();
  sermons.unshift(sermon);
  setItem(STORAGE_KEYS.SERMONS, sermons);
  return sermon;
}

export function updateSermon(id: string, data: Partial<Sermon>): Sermon | null {
  const sermons = getSermons();
  const index = sermons.findIndex(s => s.id === id);
  if (index === -1) return null;
  sermons[index] = {
    ...sermons[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  setItem(STORAGE_KEYS.SERMONS, sermons);
  return sermons[index];
}

export function deleteSermon(id: string): boolean {
  const sermons = getSermons();
  const filtered = sermons.filter(s => s.id !== id);
  if (filtered.length === sermons.length) return false;
  setItem(STORAGE_KEYS.SERMONS, filtered);
  return true;
}

export function archiveSermon(id: string): Sermon | null {
  return updateSermon(id, { archived: true });
}

export function unarchiveSermon(id: string): Sermon | null {
  return updateSermon(id, { archived: false });
}

// ── Ideas CRUD ──

export function getIdeas(): Idea[] {
  return getItem<Idea[]>(STORAGE_KEYS.IDEAS, []);
}

export function createIdea(data: Partial<Idea>): Idea {
  const now = new Date().toISOString();
  const idea: Idea = {
    id: generateId(),
    content: data.content || '',
    tags: data.tags || [],
    sermonId: data.sermonId,
    createdAt: now,
    updatedAt: now,
  };
  const ideas = getIdeas();
  ideas.unshift(idea);
  setItem(STORAGE_KEYS.IDEAS, ideas);
  return idea;
}

export function updateIdea(id: string, data: Partial<Idea>): Idea | null {
  const ideas = getIdeas();
  const index = ideas.findIndex(i => i.id === id);
  if (index === -1) return null;
  ideas[index] = {
    ...ideas[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  setItem(STORAGE_KEYS.IDEAS, ideas);
  return ideas[index];
}

export function deleteIdea(id: string): boolean {
  const ideas = getIdeas();
  const filtered = ideas.filter(i => i.id !== id);
  if (filtered.length === ideas.length) return false;
  setItem(STORAGE_KEYS.IDEAS, filtered);
  return true;
}

// ── Devotionals ──

export function getDevotionals(): Devotional[] {
  return getItem<Devotional[]>(STORAGE_KEYS.DEVOTIONALS, []);
}

export function createDevotional(data: Partial<Devotional>): Devotional {
  const now = new Date().toISOString();
  const devotional: Devotional = {
    id: generateId(),
    date: data.date || now.split('T')[0],
    bibleReading: data.bibleReading || '',
    reflection: data.reflection || '',
    prayer: data.prayer || '',
    createdAt: now,
  };
  const devotionals = getDevotionals();
  devotionals.unshift(devotional);
  setItem(STORAGE_KEYS.DEVOTIONALS, devotionals);
  return devotional;
}

// ── Profile ──

export function getProfile(): UserProfile | null {
  return getItem<UserProfile | null>(STORAGE_KEYS.PROFILE, null);
}

export function saveProfile(data: Partial<UserProfile>): UserProfile {
  const existing = getProfile();
  const profile: UserProfile = {
    name: data.name || existing?.name || 'Servo de Deus',
    role: data.role || existing?.role || 'Ministro',
    church: data.church || existing?.church || '',
    avatar: data.avatar || existing?.avatar,
    createdAt: existing?.createdAt || new Date().toISOString(),
  };
  setItem(STORAGE_KEYS.PROFILE, profile);
  return profile;
}

// ── Stats ──

export function getStats() {
  const sermons = getSermons();
  const ideas = getIdeas();
  const devotionals = getDevotionals();
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  return {
    totalSermons: sermons.filter(s => !s.archived).length,
    totalIdeas: ideas.length,
    totalDevotionals: devotionals.length,
    sermonsThisMonth: sermons.filter(s => s.createdAt.startsWith(thisMonth)).length,
    archivedSermons: sermons.filter(s => s.archived).length,
    readySermons: sermons.filter(s => s.status === 'ready').length,
    draftSermons: sermons.filter(s => s.status === 'draft').length,
    preachedSermons: sermons.filter(s => s.status === 'preached').length,
  };
}

// ── Seed Data (for first-time users) ──

export function seedDemoData(): void {
  if (getSermons().length > 0) return;

  createSermon({
    title: 'A Fé que Move Montanhas',
    theme: 'Fé',
    bibleReference: 'Mateus 17:20',
    introduction: 'A fé é o fundamento de toda a nossa caminhada cristã. Jesus nos ensinou que, com uma fé do tamanho de um grão de mostarda, podemos mover montanhas.',
    body: 'I. O que é a fé genuína\n\nA fé não é simplesmente acreditar que Deus existe, mas confiar plenamente em Suas promessas. Hebreus 11:1 nos diz que "a fé é a certeza daquilo que esperamos e a prova das coisas que não vemos."\n\nII. Exemplos bíblicos de fé\n\nAbraão creu contra toda esperança. Moisés enfrentou o Faraó. Daniel não se curvou diante dos ídolos. Cada um desses heróis da fé nos mostra que Deus honra aqueles que confiam nEle.\n\nIII. Aplicação prática\n\nComo exercitar a fé no dia a dia? Através da oração, da meditação na Palavra e da obediência aos mandamentos de Deus.',
    conclusion: 'Que neste dia, cada um de nós possa renovar sua fé e confiar que o Senhor é poderoso para fazer infinitamente mais do que tudo quanto pedimos ou pensamos.',
    notes: 'Lembrar de citar o testemunho da irmã Maria.',
    tags: ['fé', 'confiança', 'montanhas'],
    status: 'ready',
    duration: 35,
  });

  createSermon({
    title: 'O Amor Incondicional de Deus',
    theme: 'Amor',
    bibleReference: 'João 3:16',
    introduction: 'O amor de Deus é a base de toda a nossa salvação. Nesta mensagem, vamos explorar a profundidade do amor divino.',
    body: 'I. A natureza do amor de Deus\n\nO amor de Deus é ágape — incondicional, sacrificial e eterno. Diferente do amor humano, que muitas vezes é condicional.\n\nII. A demonstração suprema do amor\n\nRomanos 5:8 nos diz que "Deus demonstra seu amor por nós: Cristo morreu em nosso favor quando ainda éramos pecadores."',
    conclusion: 'Receba hoje este amor que transforma, cura e restaura.',
    notes: '',
    tags: ['amor', 'graça', 'salvação'],
    status: 'draft',
    duration: 30,
  });

  createSermon({
    title: 'Servindo com Excelência',
    theme: 'Serviço',
    bibleReference: 'Colossenses 3:23-24',
    introduction: 'Tudo o que fizermos, façamos de todo o coração, como para o Senhor.',
    body: '',
    conclusion: '',
    notes: 'Desenvolver os pontos sobre serviço no ministério.',
    tags: ['serviço', 'excelência'],
    status: 'draft',
  });

  createIdea({
    content: 'Série sobre as Parábolas de Jesus — explorar cada parábola e sua aplicação moderna',
    tags: ['série', 'parábolas'],
  });

  createIdea({
    content: 'Pregação sobre ansiedade à luz de Filipenses 4:6-7 — "Não andem ansiosos por coisa alguma"',
    tags: ['ansiedade', 'paz'],
  });

  saveProfile({
    name: 'Servo de Deus',
    role: 'Ministro',
    church: 'Minha Igreja',
  });
}
