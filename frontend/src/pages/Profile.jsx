import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    college: '',
    address: '',
    password: ''
  });

  useEffect(() => {
    api.get('/auth/me')
      .then((data) => {
        setProfile({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          college: data.college || '',
          address: data.address || '',
          password: ''
        });
      })
      .catch((err) => toast.error(err.message || 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setProfile(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const payload = {
        name: profile.name,
        phone: profile.phone,
        college: profile.college,
        address: profile.address,
      };
      if (profile.password) payload.password = profile.password;
      
      await api.put('/auth/me', payload);
      toast.success('Profile updated successfully!');
      setProfile(p => ({ ...p, password: '' })); // clear password field
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    }
    setUpdating(false);
  };

  if (loading) {
    return (
      <div className="container-custom py-16 flex justify-center">
        <div className="animate-spin w-10 h-10 border-2 border-ptu-navy border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="container-custom py-8 sm:py-10">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-surface-900 mb-6">My Profile</h1>
      <div className="max-w-2xl mx-auto p-6 md:p-8 rounded-2xl bg-white border border-surface-200 shadow-card">
        
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-ptu-navy text-white flex items-center justify-center text-2xl font-bold">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-surface-900">{profile.name}</h2>
            <p className="text-surface-500">{user.role === 'admin' ? 'Administrator' : 'Student/User'}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Full Name</label>
              <input type="text" name="name" value={profile.name} onChange={handleChange} className="w-full px-4 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none" required />
            </div>
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Email Address</label>
              <input type="email" value={profile.email} disabled className="w-full px-4 py-2 border border-surface-200 rounded-lg bg-surface-50 text-surface-500 cursor-not-allowed" />
            </div>
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">Phone Number</label>
              <input type="tel" name="phone" value={profile.phone} onChange={handleChange} className="w-full px-4 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">College/Department</label>
              <input type="text" name="college" value={profile.college} onChange={handleChange} className="w-full px-4 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none" />
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium text-surface-700 mb-1 block">Full Address</label>
            <textarea name="address" value={profile.address} onChange={handleChange} rows="3" className="w-full px-4 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none"></textarea>
          </div>

          <div className="pt-4 border-t border-surface-100">
            <h3 className="font-semibold text-surface-900 mb-3">Change Password</h3>
            <div>
              <label className="text-sm font-medium text-surface-700 mb-1 block">New Password (leave blank to keep current)</label>
              <input type="password" name="password" value={profile.password} onChange={handleChange} minLength="6" className="w-full px-4 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none" />
            </div>
          </div>

          <button type="submit" disabled={updating} className="w-full md:w-auto px-8 py-3 rounded-lg bg-ptu-navy text-white font-medium hover:bg-ptu-navy-light disabled:opacity-50 transition-colors">
            {updating ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
