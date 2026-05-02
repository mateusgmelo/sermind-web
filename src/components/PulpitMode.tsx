'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sermon } from '@/lib/types';
import { getSermons } from '@/lib/storage';
import {
  PlayIcon, PauseIcon, RefreshIcon, CloseIcon,
  ChevronLeftIcon, ChevronRightIcon, MaximizeIcon,
  MinimizeIcon, ClockIcon,
} from './Icons';
import styles from './PulpitMode.module.css';

interface PulpitModeProps {
  initialSermon?: Sermon;
  onExit: () => void;
}

export default function PulpitMode({ initialSermon, onExit }: PulpitModeProps) {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [selectedSermon, setSelectedSermon] = useState<Sermon | null>(initialSermon || null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fontSize, setFontSize] = useState(24);
  const [currentSection, setCurrentSection] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const readySermons = getSermons().filter(s => !s.archived && (s.status === 'ready' || s.status === 'review'));
    setSermons(readySermons);
    if (!selectedSermon && readySermons.length > 0) {
      setSelectedSermon(readySermons[0]);
    }
  }, []);

  // Timer logic
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const formatTimer = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(0);
  };

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  // Sections for navigation
  const getSections = (): { title: string; content: string }[] => {
    if (!selectedSermon) return [];
    const sections: { title: string; content: string }[] = [];
    if (selectedSermon.introduction) sections.push({ title: 'Introdução', content: selectedSermon.introduction });
    if (selectedSermon.body) {
      // Split body by double newlines for natural segments
      const parts = selectedSermon.body.split(/\n\n+/).filter(Boolean);
      parts.forEach((part, i) => {
        sections.push({ title: `Ponto ${i + 1}`, content: part });
      });
    }
    if (selectedSermon.conclusion) sections.push({ title: 'Conclusão', content: selectedSermon.conclusion });
    return sections;
  };

  const sections = getSections();

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        setCurrentSection(prev => Math.min(prev + 1, sections.length - 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        setCurrentSection(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Escape') {
        if (isFullscreen) {
          document.exitFullscreen();
        } else {
          onExit();
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        setTimerRunning(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [sections.length, isFullscreen, onExit]);

  if (!selectedSermon) {
    return (
      <div className={styles.container}>
        <div className={styles.selectScreen}>
          <h1 className={styles.selectTitle}>Modo Púlpito</h1>
          <p className={styles.selectSubtitle}>Selecione um sermão para iniciar a apresentação</p>
          {sermons.length === 0 ? (
            <div className={styles.empty}>
              <p>Nenhum sermão pronto para apresentação.</p>
              <p className={styles.hint}>Marque um sermão como &ldquo;Pronto&rdquo; ou &ldquo;Em Revisão&rdquo; para vê-lo aqui.</p>
            </div>
          ) : (
            <div className={styles.sermonSelect}>
              {sermons.map(s => (
                <button
                  key={s.id}
                  className={styles.sermonOption}
                  onClick={() => { setSelectedSermon(s); setCurrentSection(0); }}
                >
                  <div className={styles.optionInfo}>
                    <span className={styles.optionTitle}>{s.title}</span>
                    <span className={styles.optionRef}>{s.bibleReference}</span>
                  </div>
                  {s.duration && (
                    <span className={styles.optionDuration}>
                      <ClockIcon size={14} />
                      {s.duration}min
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          <button className={styles.exitBtn} onClick={onExit}>← Voltar</button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`${styles.container} ${isFullscreen ? styles.fullscreen : ''}`}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <button className={styles.toolBtn} onClick={onExit} title="Sair">
            <CloseIcon size={18} />
          </button>
          <span className={styles.sermonLabel}>{selectedSermon.title}</span>
        </div>

        <div className={styles.timerArea}>
          <button className={styles.timerBtn} onClick={() => setTimerRunning(!timerRunning)}>
            {timerRunning ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
          </button>
          <span className={`${styles.timerDisplay} ${timerRunning ? styles.timerActive : ''}`}>
            {formatTimer(timerSeconds)}
          </span>
          <button className={styles.timerBtn} onClick={resetTimer}>
            <RefreshIcon size={14} />
          </button>
          {selectedSermon.duration && (
            <span className={styles.timerTarget}>/ {selectedSermon.duration}:00</span>
          )}
        </div>

        <div className={styles.toolbarRight}>
          <div className={styles.fontControls}>
            <button className={styles.fontBtn} onClick={() => setFontSize(prev => Math.max(16, prev - 2))}>A-</button>
            <span className={styles.fontLabel}>{fontSize}px</span>
            <button className={styles.fontBtn} onClick={() => setFontSize(prev => Math.min(48, prev + 2))}>A+</button>
          </div>
          <button className={styles.toolBtn} onClick={toggleFullscreen} title="Tela cheia">
            {isFullscreen ? <MinimizeIcon size={18} /> : <MaximizeIcon size={18} />}
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className={styles.contentArea}>
        {sections.length > 0 && (
          <>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>{sections[currentSection]?.title}</span>
              <span className={styles.sectionCounter}>{currentSection + 1} / {sections.length}</span>
            </div>

            <div className={styles.sectionContent} style={{ fontSize: `${fontSize}px` }}>
              {sections[currentSection]?.content}
            </div>

            {/* Bible Reference */}
            {selectedSermon.bibleReference && (
              <div className={styles.bibleRef}>
                📖 {selectedSermon.bibleReference}
              </div>
            )}
          </>
        )}
      </div>

      {/* Navigation */}
      <div className={styles.navBar}>
        <button
          className={styles.navBtn}
          onClick={() => setCurrentSection(prev => Math.max(0, prev - 1))}
          disabled={currentSection === 0}
        >
          <ChevronLeftIcon size={20} />
          <span>Anterior</span>
        </button>

        <div className={styles.progressDots}>
          {sections.map((_, idx) => (
            <button
              key={idx}
              className={`${styles.dot} ${idx === currentSection ? styles.dotActive : ''} ${idx < currentSection ? styles.dotDone : ''}`}
              onClick={() => setCurrentSection(idx)}
            />
          ))}
        </div>

        <button
          className={styles.navBtn}
          onClick={() => setCurrentSection(prev => Math.min(sections.length - 1, prev + 1))}
          disabled={currentSection === sections.length - 1}
        >
          <span>Próximo</span>
          <ChevronRightIcon size={20} />
        </button>
      </div>
    </div>
  );
}
