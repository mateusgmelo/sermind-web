'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Sermon, SermonStatus, SERMON_STATUS_LABELS, SERMON_STATUS_COLORS } from '@/lib/types';
import { getSermons, deleteSermon, archiveSermon, unarchiveSermon } from '@/lib/storage';
import {
  PlusIcon, SearchIcon, TrashIcon, EditIcon,
  ArchiveIcon, ClockIcon, BookIcon, TagIcon,
} from './Icons';
import styles from './SermonList.module.css';

interface SermonListProps {
  onNewSermon: () => void;
  onEditSermon: (id: string) => void;
  refreshKey?: number;
}

type FilterStatus = 'all' | SermonStatus;
type SortBy = 'updated' | 'created' | 'title';

export default function SermonList({ onNewSermon, onEditSermon, refreshKey }: SermonListProps) {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>('updated');

  useEffect(() => {
    setSermons(getSermons());
  }, [refreshKey]);

  const filteredSermons = useMemo(() => {
    let result = sermons.filter(s => s.archived === showArchived);

    if (filter !== 'all') {
      result = result.filter(s => s.status === filter);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.theme.toLowerCase().includes(q) ||
        s.bibleReference.toLowerCase().includes(q) ||
        s.tags.some(t => t.includes(q))
      );
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'updated':
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });

    return result;
  }, [sermons, search, filter, showArchived, sortBy]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Tem certeza que deseja excluir este sermão?')) {
      deleteSermon(id);
      setSermons(getSermons());
    }
  };

  const handleArchive = (id: string, archived: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    if (archived) {
      unarchiveSermon(id);
    } else {
      archiveSermon(id);
    }
    setSermons(getSermons());
  };

  const statusCounts = useMemo(() => {
    const active = sermons.filter(s => !s.archived);
    return {
      all: active.length,
      draft: active.filter(s => s.status === 'draft').length,
      review: active.filter(s => s.status === 'review').length,
      ready: active.filter(s => s.status === 'ready').length,
      preached: active.filter(s => s.status === 'preached').length,
    };
  }, [sermons]);

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Sermões</h1>
          <p className={styles.subtitle}>
            {filteredSermons.length} {filteredSermons.length === 1 ? 'sermão' : 'sermões'}
            {showArchived ? ' arquivados' : ''}
          </p>
        </div>
        <button className={styles.newBtn} onClick={onNewSermon}>
          <PlusIcon size={18} />
          <span>Novo Sermão</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <SearchIcon size={18} color="var(--text-tertiary)" />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Buscar sermões..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className={styles.filters}>
          {(['all', 'draft', 'review', 'ready', 'preached'] as FilterStatus[]).map(status => (
            <button
              key={status}
              className={`${styles.filterBtn} ${filter === status ? styles.filterActive : ''}`}
              onClick={() => setFilter(status)}
              style={filter === status && status !== 'all' ? { borderColor: SERMON_STATUS_COLORS[status as SermonStatus] } : {}}
            >
              {status === 'all' ? 'Todos' : SERMON_STATUS_LABELS[status as SermonStatus]}
              <span className={styles.filterCount}>{statusCounts[status]}</span>
            </button>
          ))}
        </div>

        <div className={styles.toolbarRight}>
          <select className={styles.sortSelect} value={sortBy} onChange={e => setSortBy(e.target.value as SortBy)}>
            <option value="updated">Último editado</option>
            <option value="created">Data de criação</option>
            <option value="title">Título A-Z</option>
          </select>
          <button
            className={`${styles.archiveToggle} ${showArchived ? styles.archiveActive : ''}`}
            onClick={() => setShowArchived(!showArchived)}
          >
            <ArchiveIcon size={16} />
            <span>Arquivo</span>
          </button>
        </div>
      </div>

      {/* Sermon Cards */}
      {filteredSermons.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>📝</div>
          <h3>{showArchived ? 'Nenhum sermão arquivado' : 'Nenhum sermão encontrado'}</h3>
          <p>
            {search
              ? 'Tente uma busca diferente'
              : showArchived
                ? 'Seus sermões arquivados aparecerão aqui'
                : 'Comece criando seu primeiro sermão!'}
          </p>
          {!showArchived && !search && (
            <button className={styles.emptyBtn} onClick={onNewSermon}>
              <PlusIcon size={18} />
              Criar Sermão
            </button>
          )}
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredSermons.map((sermon, idx) => (
            <div
              key={sermon.id}
              className={styles.card}
              onClick={() => onEditSermon(sermon.id)}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className={styles.cardHeader}>
                <span
                  className={styles.statusBadge}
                  style={{
                    color: SERMON_STATUS_COLORS[sermon.status],
                    background: `${SERMON_STATUS_COLORS[sermon.status]}15`,
                    borderColor: `${SERMON_STATUS_COLORS[sermon.status]}30`,
                  }}
                >
                  {SERMON_STATUS_LABELS[sermon.status]}
                </span>
                <div className={styles.cardActions}>
                  <button
                    className={styles.cardActionBtn}
                    onClick={e => handleArchive(sermon.id, sermon.archived, e)}
                    title={sermon.archived ? 'Desarquivar' : 'Arquivar'}
                  >
                    <ArchiveIcon size={14} />
                  </button>
                  <button
                    className={`${styles.cardActionBtn} ${styles.deleteBtn}`}
                    onClick={e => handleDelete(sermon.id, e)}
                    title="Excluir"
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              </div>

              <h3 className={styles.cardTitle}>{sermon.title}</h3>

              {sermon.bibleReference && (
                <div className={styles.cardRef}>
                  <BookIcon size={14} />
                  <span>{sermon.bibleReference}</span>
                </div>
              )}

              {sermon.introduction && (
                <p className={styles.cardExcerpt}>
                  {sermon.introduction.substring(0, 120)}
                  {sermon.introduction.length > 120 ? '...' : ''}
                </p>
              )}

              <div className={styles.cardFooter}>
                <span className={styles.cardDate}>{formatDate(sermon.updatedAt)}</span>
                <div className={styles.cardMeta}>
                  {sermon.duration && (
                    <span className={styles.cardDuration}>
                      <ClockIcon size={12} />
                      {sermon.duration}min
                    </span>
                  )}
                  {sermon.tags.length > 0 && (
                    <span className={styles.cardTags}>
                      <TagIcon size={12} />
                      {sermon.tags.length}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
