'use client';

import React, { useState, useEffect } from 'react';
import { UserProfile } from '@/lib/types';
import { getProfile, saveProfile } from '@/lib/storage';
import { SaveIcon } from './Icons';
import styles from './SettingsView.module.css';

export default function SettingsView() {
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    name: '',
    role: '',
    church: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const p = getProfile();
    if (p) setProfile(p);
  }, []);

  const handleSave = () => {
    saveProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Configurações</h1>
      <p className={styles.subtitle}>Gerencie seu perfil e preferências</p>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Perfil</h2>

        <div className={styles.avatarRow}>
          <div className={styles.avatar}>
            {(profile.name || 'S').charAt(0).toUpperCase()}
          </div>
          <div className={styles.avatarInfo}>
            <span className={styles.avatarName}>{profile.name || 'Seu Nome'}</span>
            <span className={styles.avatarRole}>{profile.role || 'Ministro'}</span>
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Nome</label>
          <input
            type="text"
            className={styles.input}
            placeholder="Seu nome completo"
            value={profile.name || ''}
            onChange={e => setProfile(prev => ({ ...prev, name: e.target.value }))}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Função / Cargo</label>
          <select
            className={styles.input}
            value={profile.role || ''}
            onChange={e => setProfile(prev => ({ ...prev, role: e.target.value }))}
          >
            <option value="">Selecione...</option>
            <option value="Pastor">Pastor(a)</option>
            <option value="Líder">Líder</option>
            <option value="Ministro">Ministro(a)</option>
            <option value="Pregador">Pregador(a)</option>
            <option value="Missionário">Missionário(a)</option>
            <option value="Estudante">Estudante</option>
            <option value="Membro">Membro</option>
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>Igreja</label>
          <input
            type="text"
            className={styles.input}
            placeholder="Nome da sua igreja"
            value={profile.church || ''}
            onChange={e => setProfile(prev => ({ ...prev, church: e.target.value }))}
          />
        </div>

        <div className={styles.actions}>
          {saved && <span className={styles.savedBadge}>✓ Perfil salvo!</span>}
          <button className={styles.saveBtn} onClick={handleSave}>
            <SaveIcon size={16} />
            <span>Salvar Perfil</span>
          </button>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Sobre o SerMind Web</h2>
        <p className={styles.aboutText}>
          O SerMind é o aplicativo nº1 para quem carrega as Boas Novas. 
          Crie, edite e organize sermões com praticidade, estude com IA 
          e leve suas mensagens de forma inteligente.
        </p>
        <div className={styles.version}>
          <span>Versão Web 1.0.0</span>
          <span>© SerMind 2025</span>
        </div>
      </div>
    </div>
  );
}
