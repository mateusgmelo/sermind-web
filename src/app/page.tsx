'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ViewMode, Sermon, UserProfile } from '@/lib/types';
import { getProfile, seedDemoData } from '@/lib/storage';
import Sidebar from '@/components/Sidebar';
import Dashboard from '@/components/Dashboard';
import SermonList from '@/components/SermonList';
import SermonEditor from '@/components/SermonEditor';
import IdeasCenter from '@/components/IdeasCenter';
import PulpitMode from '@/components/PulpitMode';
import DevotionalView from '@/components/DevotionalView';
import SettingsView from '@/components/SettingsView';
import styles from './page.module.css';

export default function Home() {
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  const [editingSermonId, setEditingSermonId] = useState<string | undefined>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [pulpitSermon, setPulpitSermon] = useState<Sermon | undefined>();
  const [isReady, setIsReady] = useState(false);

  // Initialize
  useEffect(() => {
    seedDemoData();
    setProfile(getProfile());
    setIsReady(true);
  }, []);

  const handleNavigate = useCallback((view: ViewMode) => {
    setCurrentView(view);
    if (view !== 'sermon-editor') {
      setEditingSermonId(undefined);
    }
    if (view !== 'pulpit') {
      setPulpitSermon(undefined);
    }
  }, []);

  const handleEditSermon = useCallback((id: string) => {
    setEditingSermonId(id);
    setCurrentView('sermon-editor');
  }, []);

  const handleSermonSaved = useCallback(() => {
    setRefreshKey(prev => prev + 1);
    setProfile(getProfile());
  }, []);

  const handlePulpit = useCallback((sermon: Sermon) => {
    setPulpitSermon(sermon);
    setCurrentView('pulpit');
  }, []);

  const handlePulpitExit = useCallback(() => {
    setPulpitSermon(undefined);
    setCurrentView('sermons');
  }, []);

  // Pulpit Mode is full-screen — no sidebar
  if (currentView === 'pulpit') {
    return (
      <PulpitMode
        initialSermon={pulpitSermon}
        onExit={handlePulpitExit}
      />
    );
  }

  if (!isReady) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingSpinner} />
        <span className={styles.loadingText}>Carregando SerMind...</span>
      </div>
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            onNavigate={handleNavigate}
            onEditSermon={handleEditSermon}
          />
        );
      case 'sermons':
        return (
          <SermonList
            onNewSermon={() => {
              setEditingSermonId(undefined);
              setCurrentView('sermon-editor');
            }}
            onEditSermon={handleEditSermon}
            refreshKey={refreshKey}
          />
        );
      case 'sermon-editor':
        return (
          <SermonEditor
            sermonId={editingSermonId}
            onBack={() => setCurrentView('sermons')}
            onSaved={handleSermonSaved}
            onPulpit={handlePulpit}
          />
        );
      case 'ideas':
        return <IdeasCenter />;
      case 'devotional':
        return <DevotionalView />;
      case 'settings':
        return <SettingsView />;
      default:
        return null;
    }
  };

  return (
    <div className={styles.app}>
      <Sidebar
        currentView={currentView}
        onNavigate={handleNavigate}
        profile={profile}
      />
      <main className={styles.main}>
        <div className={styles.content}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
