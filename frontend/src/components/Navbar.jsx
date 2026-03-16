import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import Logo from './Logo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/listings?search=${encodeURIComponent(searchQuery.trim())}`);
      setOpen(false);
    }
  };

  const fetchCartCount = () => {
    if (!user) { setCartCount(0); return; }
    api.get('/cart').then((data) => {
      const count = (data.items || []).reduce((s, i) => s + (i.quantity || 0), 0);
      setCartCount(count);
    }).catch(() => setCartCount(0));
  };

  useEffect(() => { fetchCartCount(); }, [user]);
  useEffect(() => {
    const onCartUpdate = () => fetchCartCount();
    window.addEventListener('cart-updated', onCartUpdate);
    return () => window.removeEventListener('cart-updated', onCartUpdate);
  }, [user]);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="sticky top-0 z-50 bg-white border-b-2 border-ptu-gold shadow-soft"
    >


      {/* Main nav - logo and title */}
      <div className="bg-white">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <Link to="/" className="flex items-center gap-3 text-ptu-navy hover:opacity-90 transition-opacity">
              <Logo size="md" className="flex-shrink-0" />
              <div>
                <span className="font-display font-bold text-lg sm:text-xl text-ptu-navy block leading-tight">PTU</span>
                <span className="text-xs text-ptu-navy-light hidden sm:block">Marketplace</span>
              </div>
            </Link>

            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-6 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none text-sm transition-colors"
              />
              <svg className="w-4 h-4 text-surface-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </form>

            <nav className="hidden md:flex items-center gap-6">
              <Link to="/listings" className="text-ptu-navy font-medium hover:text-ptu-gold transition-colors">Browse</Link>
              {user && (
                <>
                  <Link to="/cart" className="relative p-2 text-ptu-navy hover:text-ptu-gold transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[1rem] h-4 px-1 bg-ptu-gold text-ptu-navy text-xs font-bold rounded-full flex items-center justify-center">{cartCount > 9 ? '9+' : cartCount}</span>}
                  </Link>
                  <Link to="/my-orders" className="text-ptu-navy font-medium hover:text-ptu-gold transition-colors">Orders</Link>
                  <Link to="/profile" className="flex items-center gap-1.5 text-ptu-navy font-medium hover:text-ptu-gold transition-colors">
                    <div className="w-8 h-8 rounded-full bg-surface-100 flex items-center justify-center text-ptu-navy border border-surface-200 group-hover:border-ptu-gold transition-colors overflow-hidden">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      )}
                    </div>
                    <span className="hidden lg:inline">Profile</span>
                  </Link>
                  {user.role === 'admin' && <Link to="/admin" className="text-ptu-gold-dark font-medium hover:text-ptu-gold transition-colors">Admin</Link>}
                  <button type="button" onClick={() => { logout(); navigate('/'); }} className="text-ptu-navy font-medium hover:text-red-600 transition-colors">Logout</button>
                </>
              )}
              {!user && (
                <>
                  <Link to="/login" className="text-ptu-navy font-medium hover:text-ptu-gold transition-colors">Login</Link>
                  <Link to="/register" className="px-4 py-2 rounded bg-ptu-navy text-white font-medium hover:bg-ptu-navy-light transition-colors">Sign up</Link>
                </>
              )}
            </nav>

            <button type="button" onClick={() => setOpen((o) => !o)} className="md:hidden p-2 rounded-lg text-ptu-navy hover:bg-ptu-offwhite" aria-label="Menu">
              {open ? <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg> : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-surface-200 bg-ptu-offwhite"
          >
            <nav className="container-custom py-4 flex flex-col gap-2">
              <form onSubmit={handleSearch} className="relative mb-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none text-sm"
                />
                <svg className="w-4 h-4 text-surface-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </form>
              <Link to="/listings" className="py-2 text-ptu-navy font-medium hover:text-ptu-gold" onClick={() => setOpen(false)}>Browse</Link>
              {user ? (
                <>
                  <Link to="/cart" className="py-2 text-ptu-navy font-medium flex items-center gap-2" onClick={() => setOpen(false)}>Cart {cartCount > 0 && <span className="bg-ptu-gold text-ptu-navy text-xs px-1.5 rounded font-bold">{cartCount}</span>}</Link>
                  <Link to="/my-orders" className="py-2 text-ptu-navy font-medium hover:text-ptu-gold" onClick={() => setOpen(false)}>Orders</Link>
                  <Link to="/profile" className="py-2 text-ptu-navy font-medium hover:text-ptu-gold flex items-center gap-2" onClick={() => setOpen(false)}>
                    <div className="w-6 h-6 rounded-full bg-surface-100 flex items-center justify-center text-ptu-navy border border-surface-200 overflow-hidden">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      )}
                    </div>
                    Profile
                  </Link>
                  {user.role === 'admin' && <Link to="/admin" className="py-2 text-ptu-gold-dark font-medium" onClick={() => setOpen(false)}>Admin</Link>}
                  <button onClick={() => { logout(); setOpen(false); navigate('/'); }} className="py-2 text-left text-ptu-navy font-medium hover:text-red-600">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="py-2 text-ptu-navy font-medium hover:text-ptu-gold" onClick={() => setOpen(false)}>Login</Link>
                  <Link to="/register" className="py-2 text-ptu-gold font-semibold" onClick={() => setOpen(false)}>Sign up</Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
