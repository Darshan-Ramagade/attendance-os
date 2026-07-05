import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await signup(form);
      navigate('/login');
    } catch (err) {
        console.error('SIGNUP ERROR:', err);
        setError(err.response?.data?.message || 'Signup failed');
      }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper">
      <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-lg p-8 w-full max-w-sm">
        <h1 className="text-xl font-display mb-6">Create your account</h1>
        {error && <p className="text-absent text-sm mb-4">{error}</p>}
        <input name="name" placeholder="Full name" value={form.name} onChange={handleChange}
          className="w-full mb-3 px-3 py-2 border border-border rounded-lg bg-paper text-ink" required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange}
          className="w-full mb-3 px-3 py-2 border border-border rounded-lg bg-paper text-ink" required />
        <input name="password" type="password" placeholder="Password (min 8 chars)" value={form.password} onChange={handleChange}
          className="w-full mb-4 px-3 py-2 border border-border rounded-lg bg-paper text-ink" required />
        <button type="submit" className="w-full bg-accent text-white py-2 rounded-lg">Sign up</button>
        <p className="text-sm text-ink-muted mt-4">
          Already have an account? <Link to="/login" className="text-accent">Log in</Link>
        </p>
      </form>
    </div>
  );
}