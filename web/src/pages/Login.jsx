import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import Logo from '../components/Logo';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/auth/login/`, { email, password });
      if (res.data.userType === 'admin') {
        localStorage.setItem('adminToken', res.data.data);
        localStorage.setItem('adminEntity', res.data.entity);
        onLogin('admin');
      } else {
        localStorage.setItem('token', JSON.stringify(res.data.data));
        onLogin('user');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Identifiants incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <Logo size={80} />
      <p style={styles.subtitle}>Quiz &amp; Jeux</p>

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <span style={styles.icon}>✉️</span>
          <input
            style={styles.input}
            type="email"
            placeholder="Votre email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoCapitalize="none"
          />
        </div>

        <div style={styles.inputGroup}>
          <span style={styles.icon}>🔒</span>
          <input
            style={styles.input}
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.button} type="submit" disabled={loading}>
          {loading ? 'Connexion...' : 'Me connecter'}
        </button>
      </form>

      <p style={styles.linkText}>
        Pas encore de compte ?{' '}
        <a href="/signup" style={styles.link}>Créer un compte</a>
      </p>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 400,
    margin: '0 auto',
    padding: '60px 24px 40px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  subtitle: {
    color: '#3a6b4a',
    fontSize: 16,
    marginBottom: 40,
    marginTop: 4,
    fontWeight: '500',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  inputGroup: {
    display: 'flex',
    alignItems: 'center',
    border: '1.5px solid rgba(255,255,255,0.6)',
    borderRadius: 12,
    padding: '12px 14px',
    backgroundColor: 'rgba(255,255,255,0.75)',
    gap: 10,
    backdropFilter: 'blur(8px)',
  },
  icon: { fontSize: 18 },
  input: {
    flex: 1,
    fontSize: 16,
    background: 'transparent',
    border: 'none',
    color: '#1a3a28',
  },
  error: {
    color: '#c0392b',
    fontSize: 13,
    textAlign: 'center',
    background: 'rgba(255,255,255,0.6)',
    borderRadius: 8,
    padding: '6px 10px',
  },
  button: {
    background: 'linear-gradient(135deg, #2ecc71, #27AE60)',
    color: '#fff',
    borderRadius: 12,
    padding: '16px',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 8,
    boxShadow: '0 4px 15px rgba(39,174,96,0.4)',
  },
  linkText: {
    marginTop: 24,
    color: '#2d6e45',
    fontSize: 15,
  },
  link: {
    color: '#1a5c38',
    fontWeight: 'bold',
    textDecoration: 'none',
  },
};
