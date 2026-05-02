'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Sermon, SermonStatus, SERMON_STATUS_LABELS } from '@/lib/types';
import { getSermon, createSermon, updateSermon } from '@/lib/storage';
import {
  SaveIcon, ChevronLeftIcon, TagIcon, ClockIcon,
  TrashIcon, PulpitIcon, BookIcon,
} from './Icons';
import styles from './SermonEditor.module.css';

interface SermonEditorProps {
  sermonId?: string;
  onBack: () => void;
  onSaved: () => void;
  onPulpit?: (sermon: Sermon) => void;
}

const STATUS_OPTIONS: { value: SermonStatus; label: string }[] = [
  { value: 'draft', label: 'Rascunho' },
  { value: 'review', label: 'Em Revisão' },
  { value: 'ready', label: 'Pronto' },
  { value: 'preached', label: 'Pregado' },
];

export default function SermonEditor({ sermonId, onBack, onSaved, onPulpit }: SermonEditorProps) {
  const [sermon, setSermon] = useState<Partial<Sermon>>({
    title: '',
    theme: '',
    bibleReference: '',
    introduction: '',
    body: '',
    conclusion: '',
    notes: '',
    tags: [],
    status: 'draft',
    duration: undefined,
  });
  const [tagInput, setTagInput] = useState('');
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'notes'>('content');
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (sermonId) {
      const existing = getSermon(sermonId);
      if (existing) {
        setSermon(existing);
      }
    }
  }, [sermonId]);

  const handleSave = useCallback(() => {
    if (sermonId) {
      updateSermon(sermonId, sermon);
    } else {
      const newSermon = createSermon(sermon);
      setSermon(prev => ({ ...prev, id: newSermon.id }));
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSaved();
  }, [sermon, sermonId, onSaved]);

  const handleChange = (field: keyof Sermon, value: string | number | string[]) => {
    setSermon(prev => ({ ...prev, [field]: value }));

    // Auto-save after 2 seconds of inactivity
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    const timer = setTimeout(() => {
      if (sermonId || sermon.title) {
        handleSave();
      }
    }, 2000);
    setAutoSaveTimer(timer);
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !(sermon.tags || []).includes(tag)) {
      handleChange('tags', [...(sermon.tags || []), tag]);
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    handleChange('tags', (sermon.tags || []).filter(t => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  // Keyboard shortcut: Ctrl+S to save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSave]);

  return (
    <div className={styles.editor}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.backBtn} onClick={onBack}>
            <ChevronLeftIcon size={20} />
            <span>Voltar</span>
          </button>
          <div className={styles.headerDivider} />
          <select
            className={styles.statusSelect}
            value={sermon.status}
            onChange={e => handleChange('status', e.target.value)}
            style={{ color: getStatusColor(sermon.status || 'draft') }}
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div className={styles.headerRight}>
          {saved && <span className={styles.savedBadge}>✓ Salvo</span>}
          {onPulpit && sermon.id && (
            <button
              className={styles.pulpitBtn}
              onClick={() => onPulpit(sermon as Sermon)}
              title="Modo Púlpito"
            >
              <PulpitIcon size={18} />
              <span>Púlpito</span>
            </button>
          )}
          <button className={styles.saveBtn} onClick={handleSave}>
            <SaveIcon size={18} />
            <span>Salvar</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className={styles.content}>
        {/* Left: Editor */}
        <div className={styles.editorMain}>
          {/* Title */}
          <input
            type="text"
            className={styles.titleInput}
            placeholder="Título do Sermão"
            value={sermon.title || ''}
            onChange={e => handleChange('title', e.target.value)}
          />

          {/* Meta Row */}
          <div className={styles.metaRow}>
            <div className={styles.metaField}>
              <label className={styles.metaLabel}>
                <BookIcon size={14} />
                Referência Bíblica
              </label>
              <input
                type="text"
                className={styles.metaInput}
                placeholder="Ex: João 3:16"
                value={sermon.bibleReference || ''}
                onChange={e => handleChange('bibleReference', e.target.value)}
              />
            </div>
            <div className={styles.metaField}>
              <label className={styles.metaLabel}>Tema</label>
              <input
                type="text"
                className={styles.metaInput}
                placeholder="Ex: Fé, Amor, Graça"
                value={sermon.theme || ''}
                onChange={e => handleChange('theme', e.target.value)}
              />
            </div>
            <div className={styles.metaField} style={{ maxWidth: '120px' }}>
              <label className={styles.metaLabel}>
                <ClockIcon size={14} />
                Duração
              </label>
              <input
                type="number"
                className={styles.metaInput}
                placeholder="min"
                value={sermon.duration || ''}
                onChange={e => handleChange('duration', parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          {/* Tab Bar */}
          <div className={styles.tabBar}>
            <button
              className={`${styles.tab} ${activeTab === 'content' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('content')}
            >
              Conteúdo
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'notes' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('notes')}
            >
              Anotações
            </button>
          </div>

          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className={styles.sections}>
              <div className={styles.section}>
                <label className={styles.sectionLabel}>Introdução</label>
                <textarea
                  className={styles.textarea}
                  placeholder="Comece com um gancho que capte a atenção da audiência..."
                  value={sermon.introduction || ''}
                  onChange={e => handleChange('introduction', e.target.value)}
                  rows={4}
                />
              </div>
              <div className={styles.section}>
                <label className={styles.sectionLabel}>Desenvolvimento</label>
                <textarea
                  className={`${styles.textarea} ${styles.textareaLarge}`}
                  placeholder="Desenvolva seus pontos principais aqui. Use quebras de linha para separar os tópicos..."
                  value={sermon.body || ''}
                  onChange={e => handleChange('body', e.target.value)}
                  rows={12}
                />
              </div>
              <div className={styles.section}>
                <label className={styles.sectionLabel}>Conclusão</label>
                <textarea
                  className={styles.textarea}
                  placeholder="Finalize com uma aplicação prática e um chamado à ação..."
                  value={sermon.conclusion || ''}
                  onChange={e => handleChange('conclusion', e.target.value)}
                  rows={4}
                />
              </div>
            </div>
          )}

          {/* Notes Tab */}
          {activeTab === 'notes' && (
            <div className={styles.sections}>
              <div className={styles.section}>
                <label className={styles.sectionLabel}>Notas & Lembretes</label>
                <textarea
                  className={`${styles.textarea} ${styles.textareaLarge}`}
                  placeholder="Anote lembretes, referências extras, testemunhos para citar..."
                  value={sermon.notes || ''}
                  onChange={e => handleChange('notes', e.target.value)}
                  rows={16}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Sidebar Info */}
        <aside className={styles.editorSidebar}>
          {/* Tags */}
          <div className={styles.sidebarSection}>
            <h3 className={styles.sidebarTitle}>
              <TagIcon size={16} />
              Tags
            </h3>
            <div className={styles.tagInputRow}>
              <input
                type="text"
                className={styles.tagInput}
                placeholder="Adicionar tag..."
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />
              <button className={styles.tagAddBtn} onClick={addTag}>+</button>
            </div>
            <div className={styles.tagList}>
              {(sermon.tags || []).map(tag => (
                <span key={tag} className={styles.tag}>
                  {tag}
                  <button className={styles.tagRemove} onClick={() => removeTag(tag)}>×</button>
                </span>
              ))}
            </div>
          </div>

          {/* Writing Tips */}
          <div className={styles.sidebarSection}>
            <h3 className={styles.sidebarTitle}>💡 Dica Homilética</h3>
            <p className={styles.tipText}>
              Um bom sermão segue a estrutura: <strong>Introdução</strong> (capte a atenção), 
              <strong> Desenvolvimento</strong> (exponha a verdade) e <strong>Conclusão</strong> (aplique à vida).
              Use ilustrações e mantenha o foco no texto bíblico.
            </p>
          </div>

          {/* Word Count */}
          <div className={styles.sidebarSection}>
            <h3 className={styles.sidebarTitle}>📊 Estatísticas</h3>
            <div className={styles.statsList}>
              <div className={styles.statsItem}>
                <span>Palavras</span>
                <span className={styles.statsValue}>
                  {countWords(sermon.introduction, sermon.body, sermon.conclusion)}
                </span>
              </div>
              <div className={styles.statsItem}>
                <span>Caracteres</span>
                <span className={styles.statsValue}>
                  {countChars(sermon.introduction, sermon.body, sermon.conclusion)}
                </span>
              </div>
              <div className={styles.statsItem}>
                <span>Tempo est.</span>
                <span className={styles.statsValue}>
                  {estimateReadingTime(sermon.introduction, sermon.body, sermon.conclusion)} min
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function countWords(...texts: (string | undefined)[]): number {
  return texts.reduce((total, text) => {
    if (!text) return total;
    return total + text.trim().split(/\s+/).filter(Boolean).length;
  }, 0);
}

function countChars(...texts: (string | undefined)[]): number {
  return texts.reduce((total, text) => total + (text?.length || 0), 0);
}

function estimateReadingTime(...texts: (string | undefined)[]): number {
  const words = countWords(...texts);
  return Math.max(1, Math.round(words / 130)); // ~130 wpm spoken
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
