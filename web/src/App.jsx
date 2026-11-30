import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Lobby from './pages/Lobby';
import CreateGame from './pages/CreateGame';
import Game from './pages/Game';

export default function App() {
  const [page, setPage] = useState('login'); // login | signup | home | lobby | create | game
  const [userType, setUserType] = useState(null);
  const [gameParams, setGameParams] = useState(null);

  useEffect(() => {
    // Check if already logged in
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) { setUserType('admin'); setPage('home'); }
    else if (token) { setUserType('user'); setPage('home'); }

    // Handle /signup route
    if (window.location.pathname === '/signup') setPage('signup');
  }, []);

  const handleLogin = (type) => {
    setUserType(type);
    setPage('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminEntity');
    setUserType(null);
    setPage('login');
  };

  const navigate = (target, params = null) => {
    if (target === 'game' && params) setGameParams(params);
    setPage(target);
    window.history.pushState({}, '', target === 'login' ? '/' : `/${target}`);
  };

  if (page === 'signup') return <Signup onLogin={handleLogin} />;
  if (page === 'login') return <Login onLogin={handleLogin} />;
  if (page === 'home') return <Home onNavigate={navigate} onLogout={handleLogout} />;
  if (page === 'lobby') return <Lobby onNavigate={navigate} />;
  if (page === 'create') return <CreateGame onNavigate={navigate} />;
  if (page === 'game' && gameParams) return <Game params={gameParams} onNavigate={navigate} />;

  return <Login onLogin={handleLogin} />;
}
