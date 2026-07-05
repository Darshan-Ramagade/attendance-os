import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '../../../contexts/AuthContext';
import SplashScreen from '../../../components/SplashScreen';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [showSplash, setShowSplash] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const result = await login({ email, password });
      setTeacherName(result?.name || '');
      setShowSplash(true);
      setTimeout(() => navigate('/dashboard'), 1400);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen name={teacherName} />}
      </AnimatePresence>

      <div className="min-h-screen flex items-center justify-center bg-paper">
        <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-lg p-8 w-full max-w-sm">
          <h1 className="text-xl font-display mb-6">Log in to AttendanceOS</h1>
          {error && <p className="text-absent text-sm mb-4">{error}</p>}
          <input
            type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-3 px-3 py-2 border border-border rounded-lg bg-paper text-ink" required
          />
          <input
            type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-4 px-3 py-2 border border-border rounded-lg bg-paper text-ink" required
          />
          <button type="submit" className="w-full bg-accent text-white py-2 rounded-lg">Log in</button>
          <p className="text-sm text-ink-muted mt-4">
            No account? <Link to="/signup" className="text-accent">Sign up</Link>
          </p>
        </form>
      </div>
    </>
  );
}