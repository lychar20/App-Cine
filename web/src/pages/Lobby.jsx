import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

export default function Lobby({ onNavigate }) {
  const [rooms, setRooms] = useState([]);
  const [userEntity, setUserEntity] = useState('default');

  useEffect(() => {
    fetchEntity();
    fetchRooms();
    const interval = setInterval(fetchRooms, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchEntity = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await axios.post(`${API_URL}/api/auth/userdata/`, { token: JSON.parse(token) });
      setUserEntity(res.data.data?.entity || 'default');
    } catch {}
  };

  const fetchRooms = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/auth/active/`);
      setRooms(res.data.rooms || []);
    } catch {}
  };

  const joinRoom = (room) => {
    onNavigate('game', { roomId: room._id, categoryId: room.categoryId, host: room.host, entity: userEntity });
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.back} onClick={() => onNavigate('home')}>← Retour</button>
        <h2 style={styles.title}>Parties en cours</h2>
        <div style={{ width: 60 }} />
      </div>

      <div style={styles.body}>
        <button style={styles.createBtn} onClick={() => onNavigate('create')}>
          + Créer une partie
        </button>

        <p style={styles.sectionTitle}>Rejoindre une partie</p>

        {rooms.length === 0 ? (
          <div style={styles.empty}>
            <p style={styles.emptyText}>Aucune partie disponible.</p>
            <p style={styles.emptySubtext}>Créez la première partie !</p>
          </div>
        ) : (
          rooms.map(room => (
            <div key={room._id} style={styles.card} onClick={() => joinRoom(room)}>
              <div style={styles.cardIcon}>🎮</div>
              <div style={styles.cardBody}>
                <p style={styles.cardCategory}>{room.category}</p>
                <p style={styles.cardHost}>Créée par {room.userName}</p>
              </div>
              <span style={styles.cardArrow}>›</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '55px 16px 16px',
    background: 'rgba(255,255,255,0.75)', borderBottom: '1px solid rgba(255,255,255,0.5)',
    backdropFilter: 'blur(12px)',
  },
  back: { background: 'none', fontSize: 16, color: '#1a5c38', fontWeight: 'bold', padding: 4 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1a3a28' },
  body: { flex: 1, padding: '20px 20px', maxWidth: 500, margin: '0 auto', width: '100%' },
  createBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #2ecc71, #27AE60)',
    color: '#fff',
    borderRadius: 14, padding: 16, fontSize: 17, fontWeight: 'bold', marginBottom: 20,
    boxShadow: '0 4px 15px rgba(39,174,96,0.4)',
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#3a6b4a', marginBottom: 12 },
  card: {
    display: 'flex', alignItems: 'center',
    background: 'rgba(255,255,255,0.75)', borderRadius: 14,
    padding: 16, marginBottom: 10,
    boxShadow: '0 2px 10px rgba(39,110,70,0.1)', cursor: 'pointer',
    border: '1px solid rgba(255,255,255,0.6)', backdropFilter: 'blur(8px)',
  },
  cardIcon: {
    width: 44, height: 44, borderRadius: 22,
    background: 'rgba(39,174,96,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 20, marginRight: 14,
  },
  cardBody: { flex: 1 },
  cardCategory: { fontSize: 16, fontWeight: 'bold', color: '#1a3a28' },
  cardHost: { fontSize: 13, color: '#3a6b4a', marginTop: 2 },
  cardArrow: { fontSize: 24, color: '#7aaa90' },
  empty: { textAlign: 'center', padding: '60px 0' },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#5a9070' },
  emptySubtext: { fontSize: 14, color: '#7aaa90', marginTop: 6 },
};
