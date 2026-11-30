import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { socket } from '../socket';
import { API_URL } from '../config';

export default function Game({ params, onNavigate }) {
  const { roomId, categoryId, entity } = params;
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [phase, setPhase] = useState('loading'); // loading | playing | result | finished
  const [players, setPlayers] = useState([]);
  const timerRef = useRef(null);

  useEffect(() => {
    loadQuestions();
    socket.connect();
    socket.emit('join_room', { roomId });

    socket.on('update_players', (data) => setPlayers(data.players || []));

    return () => {
      socket.off('update_players');
      socket.disconnect();
      clearInterval(timerRef.current);
    };
  }, []);

  const loadQuestions = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/questions/${categoryId}`);
      const all = res.data;
      const shuffled = [...all].sort(() => Math.random() - 0.5).slice(0, 10);
      const withShuffledOptions = shuffled.map(q => ({
        ...q,
        options: [...q.options].sort(() => Math.random() - 0.5),
      }));
      setQuestions(withShuffledOptions);
      setPhase('playing');
      startTimer();
    } catch (err) {
      console.error('Error loading questions', err);
    }
  };

  const startTimer = () => {
    clearInterval(timerRef.current);
    setTimeLeft(15);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleTimeout = () => {
    setSelected('__timeout__');
    setPhase('result');
    setTimeout(() => nextQuestion(), 1500);
  };

  const handleAnswer = (option) => {
    if (selected !== null) return;
    clearInterval(timerRef.current);
    setSelected(option);
    setPhase('result');

    const q = questions[current];
    const correct = option === q.correct_answer;
    if (correct) setScore(s => s + 1);

    socket.emit('send_answer', { roomId, answer: option, correct });
    setTimeout(() => nextQuestion(), 1500);
  };

  const nextQuestion = () => {
    if (current + 1 >= questions.length) {
      finishGame();
      return;
    }
    setCurrent(c => c + 1);
    setSelected(null);
    setPhase('playing');
    startTimer();
  };

  const finishGame = async () => {
    setPhase('finished');
    clearInterval(timerRef.current);
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      await axios.post(`${API_URL}/api/auth/save-score`, {
        token: JSON.parse(token),
        score,
        roomId,
        entity: entity || 'default',
      });
    } catch {}
  };

  if (phase === 'loading') {
    return <div style={styles.center}><p style={styles.loadingText}>Chargement des questions...</p></div>;
  }

  if (phase === 'finished') {
    const total = questions.length;
    const pct = Math.round((score / total) * 100);
    return (
      <div style={styles.center}>
        <div style={styles.finishedCard}>
          <p style={styles.finishedEmoji}>{pct >= 70 ? '🎉' : pct >= 40 ? '😊' : '😅'}</p>
          <h2 style={styles.finishedTitle}>Partie terminée !</h2>
          <p style={styles.finishedScore}>{score} / {total}</p>
          <p style={styles.finishedPct}>{pct}% de bonnes réponses</p>
          <button style={styles.finishedBtn} onClick={() => onNavigate('lobby')}>
            Retour au lobby
          </button>
        </div>
      </div>
    );
  }

  const q = questions[current];
  if (!q) return null;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.progressBar}>
          <div style={{ ...styles.progressFill, width: `${((current) / questions.length) * 100}%` }} />
        </div>
        <div style={styles.headerRow}>
          <span style={styles.questionNum}>Question {current + 1}/{questions.length}</span>
          <span style={styles.scoreDisplay}>Score: {score}</span>
          <span style={{ ...styles.timer, color: timeLeft <= 5 ? '#e74c3c' : '#27AE60' }}>
            ⏱ {timeLeft}s
          </span>
        </div>
      </div>

      {/* Question */}
      <div style={styles.body}>
        <div style={styles.questionCard}>
          <p style={styles.questionText}>{q.question}</p>
        </div>

        {/* Options */}
        <div style={styles.options}>
          {q.options.map((opt, i) => {
            let bg = '#fff';
            let border = '1.5px solid #e0e0e0';
            if (phase === 'result') {
              if (opt === q.correct_answer) { bg = '#e8f5e9'; border = '2px solid #27AE60'; }
              else if (opt === selected) { bg = '#fdecea'; border = '2px solid #e74c3c'; }
            }
            return (
              <button
                key={i}
                style={{ ...styles.option, background: bg, border }}
                onClick={() => handleAnswer(opt)}
                disabled={phase === 'result'}
              >
                <span style={styles.optionLetter}>{String.fromCharCode(65 + i)}</span>
                <span style={styles.optionText}>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  center: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' },
  loadingText: { fontSize: 18, color: '#3a6b4a' },
  header: {
    background: 'rgba(255,255,255,0.75)', borderBottom: '1px solid rgba(255,255,255,0.5)',
    backdropFilter: 'blur(12px)',
  },
  progressBar: { height: 4, background: 'rgba(39,174,96,0.2)' },
  progressFill: { height: '100%', background: 'linear-gradient(90deg, #2ecc71, #27AE60)', transition: 'width 0.3s' },
  headerRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 20px',
  },
  questionNum: { fontSize: 14, color: '#3a6b4a' },
  scoreDisplay: { fontSize: 15, fontWeight: 'bold', color: '#2E5FA3' },
  timer: { fontSize: 16, fontWeight: 'bold' },
  body: { flex: 1, padding: '24px 20px', maxWidth: 500, margin: '0 auto', width: '100%' },
  questionCard: {
    background: 'rgba(255,255,255,0.8)', borderRadius: 16, padding: 24,
    marginBottom: 24, boxShadow: '0 4px 16px rgba(39,110,70,0.12)',
    backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.7)',
  },
  questionText: { fontSize: 18, fontWeight: '600', color: '#1a3a28', lineHeight: 1.5, textAlign: 'center' },
  options: { display: 'flex', flexDirection: 'column', gap: 12 },
  option: {
    display: 'flex', alignItems: 'center', borderRadius: 14,
    padding: '16px 18px', cursor: 'pointer', textAlign: 'left',
    boxShadow: '0 2px 10px rgba(39,110,70,0.08)', transition: 'all 0.2s',
    backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.6)',
  },
  optionLetter: {
    width: 30, height: 30, borderRadius: 15, background: 'rgba(39,174,96,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 'bold', fontSize: 14, marginRight: 14, flexShrink: 0,
    lineHeight: '30px', textAlign: 'center', color: '#1a5c38',
  },
  optionText: { fontSize: 15, color: '#1a3a28', flex: 1 },
  finishedCard: {
    background: 'rgba(255,255,255,0.85)', borderRadius: 20, padding: '40px 32px',
    textAlign: 'center', boxShadow: '0 8px 32px rgba(39,110,70,0.2)',
    maxWidth: 360, width: '90%', backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.7)',
  },
  finishedEmoji: { fontSize: 60, marginBottom: 16 },
  finishedTitle: { fontSize: 24, fontWeight: 'bold', color: '#1a3a28', marginBottom: 12 },
  finishedScore: { fontSize: 48, fontWeight: 'bold', color: '#1a5c38', marginBottom: 4 },
  finishedPct: { fontSize: 15, color: '#3a6b4a', marginBottom: 24 },
  finishedBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #2ecc71, #27AE60)',
    color: '#fff',
    borderRadius: 12, padding: 16, fontSize: 17, fontWeight: 'bold',
    boxShadow: '0 4px 15px rgba(39,174,96,0.4)',
  },
};
