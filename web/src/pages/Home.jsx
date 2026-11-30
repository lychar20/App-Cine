import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import Logo from '../components/Logo';

export default function Home({ onNavigate, onLogout }) {
  const [userData, setUserData] = useState(null);
  const [latestScore, setLatestScore] = useState(null);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    fetchUser();
    fetchLatestScore();
  }, []);

  const fetchUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await axios.post(`${API_URL}/api/auth/userdata/`, { token: JSON.parse(token) });
      setUserData(res.data.data);
    } catch {}
  };

  const fetchLatestScore = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/api/auth/get-latest-score`, {
        headers: { Authorization: `Bearer ${JSON.parse(token)}` }
      });
      setLatestScore(res.data.score);
    } catch {}
  };

  const firstName = userData?.name?.split(' ')[0] || '';

  const renderHome = () => (
    <div style={styles.content}>
      <div style={styles.greetingRow}>
        <div>
          <h2 style={styles.greeting}>Bonjour {firstName} ☀️</h2>
          <p style={styles.greetingSubtitle}>Prêt à jouer ?</p>
        </div>
      </div>

      <div style={styles.logoWrap}>
        <Logo size={64} />
      </div>
      <p style={styles.tagline}>Quiz &amp; Jeux</p>

      {latestScore !== null && (
        <div style={styles.scoreCard}>
          <p style={styles.scoreLabel}>Votre dernier score</p>
          <p style={styles.scoreValue}>{latestScore} pts</p>
        </div>
      )}

      <button style={styles.playBtn} onClick={() => onNavigate('lobby')}>
        🎮 Lancer une partie
      </button>
    </div>
  );

  const renderScores = () => (
    <div style={styles.content}>
      <h2 style={styles.pageTitle}>Scores</h2>
      <button style={styles.playBtn} onClick={() => onNavigate('scores')}>
        Voir tous les scores
      </button>
    </div>
  );

  const renderProfile = () => (
    <div style={styles.content}>
      <h2 style={styles.pageTitle}>Mon profil</h2>
      <div style={styles.profileCard}>
        <div style={styles.avatar}>
          <span style={styles.avatarText}>{userData?.name?.charAt(0)?.toUpperCase() || '?'}</span>
        </div>
        <p style={styles.profileName}>{userData?.name}</p>
        <p style={styles.profileEmail}>{userData?.email}</p>
        {userData?.entity && userData.entity !== 'default' && (
          <span style={styles.entityBadge}>{userData.entity}</span>
        )}
      </div>
      {latestScore !== null && (
        <div style={styles.scoreCard}>
          <p style={styles.scoreLabel}>Dernier score</p>
          <p style={styles.scoreValue}>{latestScore} pts</p>
        </div>
      )}
      <button style={styles.logoutBtn} onClick={onLogout}>↩ Se déconnecter</button>
    </div>
  );

  return (
    <div style={styles.container}>
      {/* Top navbar */}
      <nav style={styles.topNav}>
        <div style={styles.navLogo}>
          <Logo size={36} />
        </div>
        <div style={styles.navLinks}>
          {[
            { id: 'home', label: 'Accueil' },
            { id: 'scores', label: 'Scores' },
            { id: 'profile', label: 'Mon profil' },
          ].map(tab => (
            <button
              key={tab.id}
              style={{ ...styles.navLink, ...(activeTab === tab.id ? styles.navLinkActive : {}) }}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {activeTab === tab.id && <span style={styles.navUnderline} />}
            </button>
          ))}
        </div>
        <button style={styles.navLogout} onClick={onLogout} title="Déconnexion">
          Déconnexion ↩
        </button>
      </nav>

      {/* Contenu */}
      <div style={styles.pageWrapper}>
        {activeTab === 'home' && renderHome()}
        {activeTab === 'scores' && renderScores()}
        {activeTab === 'profile' && renderProfile()}
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },

  /* ── Top navbar ── */
  topNav: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 32px',
    height: 64,
    background: 'rgba(255,255,255,0.75)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255,255,255,0.5)',
    boxShadow: '0 2px 12px rgba(39,110,70,0.08)',
    position: 'sticky', top: 0, zIndex: 100,
  },
  navLogo: { display: 'flex', alignItems: 'center' },
  navLinks: { display: 'flex', gap: 4 },
  navLink: {
    position: 'relative', background: 'none',
    padding: '8px 18px', fontSize: 15, fontWeight: '500',
    color: '#3a6b4a', borderRadius: 8, cursor: 'pointer',
    transition: 'background 0.15s',
  },
  navLinkActive: { color: '#1a5c38', fontWeight: '700' },
  navUnderline: {
    position: 'absolute', bottom: 2, left: '20%', right: '20%',
    height: 2, background: '#27AE60', borderRadius: 2, display: 'block',
  },
  navLogout: {
    background: 'none', fontSize: 14, color: '#888',
    padding: '8px 12px', borderRadius: 8, cursor: 'pointer',
    border: '1px solid #ddd',
  },

  pageWrapper: { flex: 1 },
  content: { flex: 1, padding: '40px 24px 20px', maxWidth: 560, margin: '0 auto', width: '100%' },
  greetingRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#1a3a28' },
  greetingSubtitle: { fontSize: 14, color: '#3a6b4a', marginTop: 2 },
  logoWrap: { display: 'flex', justifyContent: 'center', marginBottom: 4 },
  tagline: { textAlign: 'center', color: '#3a6b4a', fontSize: 14, marginBottom: 30, fontWeight: '500' },
  scoreCard: {
    background: 'rgba(255,255,255,0.75)', borderRadius: 16, padding: 20, textAlign: 'center',
    marginBottom: 24, boxShadow: '0 4px 16px rgba(39,110,70,0.12)',
    backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.6)',
  },
  scoreLabel: { fontSize: 13, color: '#3a6b4a', marginBottom: 6 },
  scoreValue: { fontSize: 36, fontWeight: 'bold', color: '#1a5c38' },
  playBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #2ecc71, #27AE60)',
    color: '#fff',
    borderRadius: 14, padding: 18, fontSize: 17, fontWeight: 'bold',
    boxShadow: '0 4px 15px rgba(39,174,96,0.4)',
  },
  pageTitle: { fontSize: 28, fontWeight: 'bold', color: '#1a3a28', marginBottom: 24 },
  profileCard: {
    background: 'rgba(255,255,255,0.75)', borderRadius: 16, padding: 24, textAlign: 'center',
    marginBottom: 20, boxShadow: '0 4px 16px rgba(39,110,70,0.12)',
    backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.6)',
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    background: 'linear-gradient(135deg, #2ecc71, #27AE60)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px',
    boxShadow: '0 4px 12px rgba(39,174,96,0.4)',
  },
  avatarText: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  profileName: { fontSize: 20, fontWeight: 'bold', color: '#1a3a28' },
  profileEmail: { fontSize: 14, color: '#3a6b4a', marginTop: 4 },
  entityBadge: {
    display: 'inline-block', marginTop: 10, background: 'rgba(255,255,255,0.7)',
    padding: '4px 14px', borderRadius: 20, color: '#1a5c38', fontWeight: 'bold', fontSize: 13,
    border: '1px solid rgba(39,174,96,0.3)',
  },
  logoutBtn: {
    width: '100%', backgroundColor: 'rgba(231,76,60,0.85)', color: '#fff',
    borderRadius: 14, padding: 16, fontSize: 16, fontWeight: 'bold', marginTop: 10,
    boxShadow: '0 4px 12px rgba(231,76,60,0.3)',
  },
};
