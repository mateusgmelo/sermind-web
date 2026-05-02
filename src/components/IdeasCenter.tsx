'use client';

import React, { useState, useEffect } from 'react';
import { Idea } from '@/lib/types';
import { getIdeas, createIdea, deleteIdea, updateIdea } from '@/lib/storage';
import { PlusIcon, TrashIcon, TagIcon, EditIcon } from './Icons';
import styles from './IdeasCenter.module.css';

export default function IdeasCenter() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    setIdeas(getIdeas());
  }, []);

  const handleCreate = () => {
    if (!newContent.trim()) return;
    const tags = newTags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    createIdea({ content: newContent, tags });
    setNewContent('');
    setNewTags('');
    setIdeas(getIdeas());
  };

  const handleDelete = (id: string) => {
    deleteIdea(id);
    setIdeas(getIdeas());
  };

  const handleEdit = (idea: Idea) => {
    setEditingId(idea.id);
    setEditContent(idea.content);
  };

  const handleSaveEdit = (id: string) => {
    updateIdea(id, { content: editContent });
    setEditingId(null);
    setEditContent('');
    setIdeas(getIdeas());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleCreate();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Central de Ideias</h1>
          <p className={styles.subtitle}>
            Registre inspirações, versículos e insights no momento que o Espírito Santo fala com você
          </p>
        </div>
      </div>

      {/* New Idea Form */}
      <div className={styles.newIdeaCard}>
        <div className={styles.newIdeaHeader}>
          <span className={styles.newIdeaLabel}>💡 Nova Ideia</span>
          <span className={styles.shortcutHint}>Ctrl + Enter para salvar</span>
        </div>
        <textarea
          className={styles.newIdeaInput}
          placeholder="Qual ideia o Espírito Santo colocou em seu coração?"
          value={newContent}
          onChange={e => setNewContent(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
        />
        <div className={styles.newIdeaFooter}>
          <div className={styles.tagInputRow}>
            <TagIcon size={14} color="var(--text-tertiary)" />
            <input
              type="text"
              className={styles.tagInput}
              placeholder="Tags (separe por vírgula)"
              value={newTags}
              onChange={e => setNewTags(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <button className={styles.createBtn} onClick={handleCreate} disabled={!newContent.trim()}>
            <PlusIcon size={16} />
            <span>Salvar</span>
          </button>
        </div>
      </div>

      {/* Ideas List */}
      {ideas.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>💭</span>
          <h3>Nenhuma ideia registrada</h3>
          <p>Quando a inspiração vier, registre aqui para não perder!</p>
        </div>
      ) : (
        <div className={styles.ideaGrid}>
          {ideas.map((idea, idx) => (
            <div
              key={idea.id}
              className={styles.ideaCard}
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              {editingId === idea.id ? (
                <div className={styles.editingArea}>
                  <textarea
                    className={styles.editTextarea}
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    autoFocus
                  />
                  <div className={styles.editActions}>
                    <button className={styles.editSaveBtn} onClick={() => handleSaveEdit(idea.id)}>
                      Salvar
                    </button>
                    <button className={styles.editCancelBtn} onClick={() => setEditingId(null)}>
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className={styles.ideaContent}>{idea.content}</p>
                  {idea.tags.length > 0 && (
                    <div className={styles.ideaTags}>
                      {idea.tags.map(tag => (
                        <span key={tag} className={styles.ideaTag}>{tag}</span>
                      ))}
                    </div>
                  )}
                  <div className={styles.ideaFooter}>
                    <span className={styles.ideaDate}>
                      {new Date(idea.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <div className={styles.ideaActions}>
                      <button className={styles.ideaActionBtn} onClick={() => handleEdit(idea)}>
                        <EditIcon size={14} />
                      </button>
                      <button
                        className={`${styles.ideaActionBtn} ${styles.deleteAction}`}
                        onClick={() => handleDelete(idea.id)}
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
