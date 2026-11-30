import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

export default function CreateGame({ onNavigate }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/auth/categories/`);
      setCategories(res.data.categories || []);
    } catch {}
  };

  const createGame = async () => {
    if (!selectedCategory) return;
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(`${API_URL}/api/auth/create-room/`, {
        token: JSON.parse(token),
        categoryId: selectedCategory._id,
      });
      onNavigate('game', {
        roomId: res.data.roomId,
        categoryId: selectedCategory._id,
        entity: 'default',
      });
    } catch (err) {
      alert('Erreur lors de la création de la partie.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.back} onClick={() => onNavigate('lobby')}>← Retour</button>
        <h2 style={styles.title}>Créer une partie</h2>
        <div style={{ width: 60 }} />
      </div>

      <div style={styles.body}>
        <p style={styles.sectionTitle}>Choisissez une catégorie</p>
        {categories.map(cat => (
          <div
            key={cat._id}
            style={{
              ...styles.catCard,
              border: selectedCategory?._id === cat._id ? '2px solid #27AE60' : '1.5px solid #eee',
              background: selectedCategory?._id === cat._id ? '#e8f5e9' : '#fff',
            }}
            onClick={() => setSelectedCategory(cat)}
          >
            <span style={styles.catName}>{cat.name}</span>
            {selectedCategory?._id === cat._id && <span style={styles.check}>✓</span>}
          </div>
        ))}

        <button
          style={{ ...styles.createBtn, opacity: selectedCategory ? 1 : 0.5 }}
          onClick={createGame}
          disabled={!selectedCategory || loading}
        >
          {loading ? 'Création...' : '🎮 Lancer la partie'}
        </button>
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
  body: { flex: 1, padding: '20px', maxWidth: 500, margin: '0 auto', width: '100%' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#3a6b4a', marginBottom: 12 },
  catCard: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    borderRadius: 14, padding: '16px 18px', marginBottom: 10,
    cursor: 'pointer', boxShadow: '0 2px 10px rgba(39,110,70,0.1)',
    backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.6)',
  },
  catName: { fontSize: 16, fontWeight: '600', color: '#1a3a28' },
  check: { color: '#1a5c38', fontSize: 20, fontWeight: 'bold' },
  createBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #2ecc71, #27AE60)',
    color: '#fff',
    borderRadius: 14, padding: 18, fontSize: 17, fontWeight: 'bold', marginTop: 20,
    boxShadow: '0 4px 15px rgba(39,174,96,0.4)',
  },
};
