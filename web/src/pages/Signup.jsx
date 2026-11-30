import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import Logo from '../components/Logo';

export default function Signup({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // entity can come from URL param (QR code)
  const params = new URLSearchParams(window.location.search);
  const entity = params.get('entity') || 'default';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/auth/signup/`, { name, email, password, entity });
      // auto-login after signup
      const res = await axios.post(`${API_URL}/api/auth/login/`, { email, password });
      localStorage.setItem('token', JSON.stringify(res.data.data));
      onLogin('user');
    } catch (err) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <Logo size={72} />
      <p style={styles.subtitle}>Quiz &amp; Jeux</p>

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <span style={styles.icon}>👤</span>
          <input
            style={styles.input}
            type="text"
            placeholder="Votre nom complet"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
        </div>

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
          {loading ? 'Création...' : "M'inscrire"}
        </button>
      </form>

      <p style={styles.linkText}>
        Déjà un compte ?{' '}
        <a href="/" style={styles.link}>Se connecter</a>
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
  subtitle: { color: '#888', fontSize: 16, marginBottom: 40, marginTop: 4 },
  form: { width: '100%', display: 'flex', flexDirection: 'column', gap: 16 },
  inputGroup: {
    display: 'flex',
    alignItems: 'center',
    border: '1.5px solid #e0e0e0',
    borderRadius: 12,
    padding: '12px 14px',
    backgroundColor: '#f9f9f9',
    gap: 10,
  },
  icon: { fontSize: 18 },
  input: { flex: 1, fontSize: 16, background: 'transparent', border: 'none', color: '#333' },
  error: { color: '#e74c3c', fontSize: 13, textAlign: 'center' },
  button: {
    backgroundColor: '#27AE60',
    color: '#fff',
    borderRadius: 12,
    padding: '16px',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 8,
  },
  linkText: { marginTop: 24, color: '#888', fontSize: 15 },
  link: { color: '#27AE60', fontWeight: 'bold', textDecoration: 'none' },
};
