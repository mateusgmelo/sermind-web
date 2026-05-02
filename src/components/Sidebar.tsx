'use client';

import React, { useState } from 'react';
import { ViewMode, UserProfile } from '@/lib/types';
import {
  HomeIcon, SermonIcon, IdeaIcon, PulpitIcon,
  HeartIcon, SettingsIcon, CrossIcon, MenuIcon,
  ChevronLeftIcon,
} from './Icons';
import styles from './Sidebar.module.css';

interface SidebarProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  profile: UserProfile | null;
}

interface NavItem {
  id: ViewMode;
  label: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Início', icon: <HomeIcon /> },
  { id: 'sermons', label: 'Sermões', icon: <SermonIcon /> },
  { id: 'ideas', label: 'Central de Ideias', icon: <IdeaIcon /> },
  { id: 'pulpit', label: 'Modo Púlpito', icon: <PulpitIcon /> },
  { id: 'devotional', label: 'Devocional', icon: <HeartIcon /> },
];

export default function Sidebar({ currentView, onNavigate, profile }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
        {/* Logo Area */}
        <div className={styles.logoArea}>
          <div className={styles.logoMark}>
            <CrossIcon size={collapsed ? 20 : 24} color="var(--color-primary)" />
          </div>
          {!collapsed && (
            <div className={styles.logoText}>
              <span className={styles.logoName}>SER<span className={styles.logoAccent}>MIND</span></span>
              <span className={styles.logoTagline}>Web</span>
            </div>
          )}
          <button
            className={styles.collapseBtn}
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            <ChevronLeftIcon size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className={styles.nav}>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`${styles.navItem} ${currentView === item.id ? styles.active : ''}`}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : undefined}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
              {currentView === item.id && <span className={styles.activeIndicator} />}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className={styles.footer}>
          <button
            className={`${styles.navItem} ${currentView === 'settings' ? styles.active : ''}`}
            onClick={() => onNavigate('settings')}
            title={collapsed ? 'Configurações' : undefined}
          >
            <span className={styles.navIcon}><SettingsIcon /></span>
            {!collapsed && <span className={styles.navLabel}>Configurações</span>}
          </button>

          {!collapsed && profile && (
            <div className={styles.profileCard}>
              <div className={styles.profileAvatar}>
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <div className={styles.profileInfo}>
                <span className={styles.profileName}>{profile.name}</span>
                <span className={styles.profileRole}>{profile.role}</span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Header */}
      <header className={styles.mobileHeader}>
        <button className={styles.mobileMenuBtn} onClick={() => setCollapsed(false)}>
          <MenuIcon size={24} />
        </button>
        <div className={styles.mobileLogoText}>
          <CrossIcon size={18} color="var(--color-primary)" />
          <span>SER<span className={styles.logoAccent}>MIND</span></span>
        </div>
      </header>
    </>
  );
}
