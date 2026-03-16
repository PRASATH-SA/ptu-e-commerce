import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    navigate('/', { replace: true });
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const data = await api.post('/auth/register', { name, email, password, college });
      login(data);
      toast.success('Account created!');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-[70vh] flex items-center justify-center py-12 px-4"
    >
      <div className="w-full max-w-md">
        <div className="rounded-2xl bg-white border border-surface-200 shadow-soft p-6 sm:p-8">
          <h1 className="font-display font-bold text-2xl text-surface-900 text-center mb-6">Create account</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Password (min 6)</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" minLength={6} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">College (optional)</label>
              <input type="text" value={college} onChange={(e) => setCollege(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-ptu-navy text-white font-semibold hover:bg-ptu-navy-light disabled:opacity-50 transition-colors">
              {loading ? 'Creating…' : 'Sign up'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-surface-600">
            Already have an account? <Link to="/login" className="text-ptu-gold font-medium hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
