'use client';

import React, { useEffect, useState } from 'react';
import { Sermon, ViewMode } from '@/lib/types';
import { getSermons, getStats } from '@/lib/storage';
import { SermonIcon, IdeaIcon, HeartIcon, ChartIcon, PlusIcon, ClockIcon, EditIcon } from './Icons';
import styles from './Dashboard.module.css';

interface DashboardProps {
  onNavigate: (view: ViewMode) => void;
  onEditSermon: (id: string) => void;
}

const GREETINGS = [
  'Graça e Paz',
  'A paz do Senhor',
  'Deus te abençoe',
];

function getGreeting(): string {
  const hour = new Date().getHours();
  const base = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
  if (hour < 12) return `Bom dia! ${base}`;
  if (hour < 18) return `Boa tarde! ${base}`;
  return `Boa noite! ${base}`;
}

function getVerseOfDay(): { text: string; reference: string } {
  const verses = [
    { text: 'Porque eu sei os planos que tenho para vocês, planos de fazê-los prosperar e não de causar dano, planos de dar a vocês esperança e um futuro.', reference: 'Jeremias 29:11' },
    { text: 'Tudo posso naquele que me fortalece.', reference: 'Filipenses 4:13' },
    { text: 'O Senhor é o meu pastor; nada me faltará.', reference: 'Salmos 23:1' },
    { text: 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.', reference: 'Provérbios 3:5' },
    { text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.', reference: 'João 3:16' },
    { text: 'Mas os que esperam no Senhor renovarão as suas forças; subirão com asas como águias; correrão, e não se cansarão; caminharão, e não se fatigarão.', reference: 'Isaías 40:31' },
    { text: 'Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus; eu te fortaleço, e te ajudo, e te sustento com a destra da minha justiça.', reference: 'Isaías 41:10' },
  ];
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return verses[dayOfYear % verses.length];
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });
}

export default function Dashboard({ onNavigate, onEditSermon }: DashboardProps) {
  const [stats, setStats] = useState<ReturnType<typeof getStats> | null>(null);
  const [recentSermons, setRecentSermons] = useState<Sermon[]>([]);
  const [greeting] = useState(getGreeting);
  const verse = getVerseOfDay();

  useEffect(() => {
    setStats(getStats());
    setRecentSermons(getSermons().filter(s => !s.archived).slice(0, 5));
  }, []);

  if (!stats) return null;

  const statCards = [
    { label: 'Sermões', value: stats.totalSermons, icon: <SermonIcon />, color: '#C8956C' },
    { label: 'Ideias', value: stats.totalIdeas, icon: <IdeaIcon />, color: '#60A5FA' },
    { label: 'Devocionais', value: stats.totalDevotionals, icon: <HeartIcon />, color: '#F472B6' },
    { label: 'Este Mês', value: stats.sermonsThisMonth, icon: <ChartIcon />, color: '#34D399' },
  ];

  return (
    <div className={styles.dashboard}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.greeting}>{greeting}</h1>
          <p className={styles.subtitle}>Sua jornada ministerial no SerMind Web</p>
        </div>
        <button className={styles.newSermonBtn} onClick={() => onNavigate('sermon-editor')}>
          <PlusIcon size={20} />
          <span>Novo Sermão</span>
        </button>
      </section>

      {/* Verse of the Day */}
      <section className={styles.verseCard}>
        <div className={styles.verseLabel}>VERSÍCULO DO DIA</div>
        <blockquote className={styles.verseText}>
          &ldquo;{verse.text}&rdquo;
        </blockquote>
        <cite className={styles.verseRef}>{verse.reference}</cite>
      </section>

      {/* Stats Grid */}
      <section className={styles.statsGrid}>
        {statCards.map((stat) => (
          <div key={stat.label} className={styles.statCard}>
            <div className={styles.statIcon} style={{ color: stat.color, background: `${stat.color}15` }}>
              {stat.icon}
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          </div>
        ))}
      </section>

      {/* Quick Actions */}
      <section className={styles.quickActions}>
        <h2 className={styles.sectionTitle}>Ações Rápidas</h2>
        <div className={styles.actionGrid}>
          <button className={styles.actionCard} onClick={() => onNavigate('sermon-editor')}>
            <div className={styles.actionIcon} style={{ background: 'linear-gradient(135deg, #C8956C20, #C8956C08)' }}>
              <PlusIcon size={24} color="var(--color-primary)" />
            </div>
            <span className={styles.actionLabel}>Criar Sermão</span>
          </button>
          <button className={styles.actionCard} onClick={() => onNavigate('ideas')}>
            <div className={styles.actionIcon} style={{ background: 'linear-gradient(135deg, #60A5FA20, #60A5FA08)' }}>
              <IdeaIcon size={24} color="#60A5FA" />
            </div>
            <span className={styles.actionLabel}>Nova Ideia</span>
          </button>
          <button className={styles.actionCard} onClick={() => onNavigate('pulpit')}>
            <div className={styles.actionIcon} style={{ background: 'linear-gradient(135deg, #34D39920, #34D39908)' }}>
              <SermonIcon size={24} color="#34D399" />
            </div>
            <span className={styles.actionLabel}>Modo Púlpito</span>
          </button>
          <button className={styles.actionCard} onClick={() => onNavigate('devotional')}>
            <div className={styles.actionIcon} style={{ background: 'linear-gradient(135deg, #F472B620, #F472B608)' }}>
              <HeartIcon size={24} color="#F472B6" />
            </div>
            <span className={styles.actionLabel}>Devocional</span>
          </button>
        </div>
      </section>

      {/* Recent Sermons */}
      <section className={styles.recentSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Sermões Recentes</h2>
          <button className={styles.viewAllBtn} onClick={() => onNavigate('sermons')}>
            Ver todos →
          </button>
        </div>
        {recentSermons.length === 0 ? (
          <div className={styles.emptyState}>
            <SermonIcon size={48} color="var(--text-tertiary)" />
            <p>Nenhum sermão ainda. Crie seu primeiro sermão!</p>
            <button className={styles.emptyBtn} onClick={() => onNavigate('sermon-editor')}>
              <PlusIcon size={18} />
              Criar Sermão
            </button>
          </div>
        ) : (
          <div className={styles.sermonList}>
            {recentSermons.map((sermon, idx) => (
              <button
                key={sermon.id}
                className={styles.sermonItem}
                onClick={() => onEditSermon(sermon.id)}
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className={styles.sermonLeft}>
                  <div className={styles.sermonStatusDot} style={{ background: getStatusColor(sermon.status) }} />
                  <div className={styles.sermonInfo}>
                    <span className={styles.sermonTitle}>{sermon.title}</span>
                    <span className={styles.sermonMeta}>
                      {sermon.bibleReference && <>{sermon.bibleReference} · </>}
                      {formatDate(sermon.updatedAt)}
                    </span>
                  </div>
                </div>
                <div className={styles.sermonRight}>
                  {sermon.duration && (
                    <span className={styles.sermonDuration}>
                      <ClockIcon size={14} />
                      {sermon.duration}min
                    </span>
                  )}
                  <EditIcon size={16} color="var(--text-tertiary)" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: '#6B7280',
    review: '#FBBF24',
    ready: '#34D399',
    preached: '#60A5FA',
  };
  return colors[status] || '#6B7280';
}
