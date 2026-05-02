'use client';

import React, { useState, useEffect } from 'react';
import { Devotional } from '@/lib/types';
import { getDevotionals, createDevotional } from '@/lib/storage';
import { BookIcon, HeartIcon, SaveIcon } from './Icons';
import styles from './DevotionalView.module.css';

export default function DevotionalView() {
  const [devotionals, setDevotionals] = useState<Devotional[]>([]);
  const [bibleReading, setBibleReading] = useState('');
  const [reflection, setReflection] = useState('');
  const [prayer, setPrayer] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDevotionals(getDevotionals());
  }, []);

  const handleSave = () => {
    if (!bibleReading.trim() && !reflection.trim()) return;
    createDevotional({ bibleReading, reflection, prayer });
    setBibleReading('');
    setReflection('');
    setPrayer('');
    setDevotionals(getDevotionals());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const todayStr = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const todayDevotional = devotionals.find(d => d.date === new Date().toISOString().split('T')[0]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Devocional</h1>
          <p className={styles.subtitle}>Seu encontro diário com Deus — {todayStr}</p>
        </div>
      </div>

      {/* Today's Devotional */}
      <div className={styles.todayCard}>
        <div className={styles.cardHeader}>
          <HeartIcon size={20} color="var(--color-primary)" />
          <span className={styles.cardLabel}>
            {todayDevotional ? '✅ Devocional de hoje registrado' : 'Registrar devocional de hoje'}
          </span>
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>
            <BookIcon size={14} />
            Leitura Bíblica
          </label>
          <input
            type="text"
            className={styles.input}
            placeholder="Ex: Salmos 23, João 3:1-21"
            value={bibleReading}
            onChange={e => setBibleReading(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>📝 Reflexão</label>
          <textarea
            className={styles.textarea}
            placeholder="O que Deus falou com você hoje através da leitura?"
            value={reflection}
            onChange={e => setReflection(e.target.value)}
            rows={5}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>🙏 Oração</label>
          <textarea
            className={styles.textarea}
            placeholder="Registre sua oração, pedidos ou agradecimentos..."
            value={prayer}
            onChange={e => setPrayer(e.target.value)}
            rows={3}
          />
        </div>

        <div className={styles.actions}>
          {saved && <span className={styles.savedBadge}>✓ Devocional salvo!</span>}
          <button
            className={styles.saveBtn}
            onClick={handleSave}
            disabled={!bibleReading.trim() && !reflection.trim()}
          >
            <SaveIcon size={16} />
            <span>Salvar Devocional</span>
          </button>
        </div>
      </div>

      {/* History */}
      {devotionals.length > 0 && (
        <div className={styles.historySection}>
          <h2 className={styles.historyTitle}>Histórico</h2>
          <div className={styles.historyList}>
            {devotionals.slice(0, 10).map((dev, idx) => (
              <div
                key={dev.id}
                className={styles.historyItem}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className={styles.historyDate}>
                  {new Date(dev.date).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </div>
                <div className={styles.historyContent}>
                  {dev.bibleReading && (
                    <span className={styles.historyReading}>📖 {dev.bibleReading}</span>
                  )}
                  {dev.reflection && (
                    <p className={styles.historyReflection}>{dev.reflection}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
