import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api/client';
import toast from 'react-hot-toast';

const placeholder = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop';

export default function MyListings() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/products/seller/me')
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const deleteListing = async (id) => {
    if (!confirm('Remove this listing?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Listing removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="container-custom py-8 sm:py-10">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-surface-900 mb-6">My listings</h1>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-48 bg-surface-100 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <>
          <p className="text-surface-600 mb-4">Products you’ve listed. Manage or remove them here.</p>
          {products.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl bg-surface-50 border border-surface-200 p-12 text-center">
              <p className="text-surface-600 mb-4">You haven’t listed anything yet.</p>
              <Link to="/listings?post=1" className="inline-flex px-5 py-2.5 rounded-xl bg-ptu-navy text-white font-medium hover:bg-ptu-navy-light">Create a listing</Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <AnimatePresence mode="popLayout">
                {products.map((p, i) => (
                  <motion.div
                    key={p._id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="rounded-xl bg-white border border-surface-200 shadow-card overflow-hidden"
                  >
                    <Link to={`/product/${p._id}`} className="block aspect-[4/3] bg-surface-100">
                      <img src={p.images?.[0] || placeholder} alt={p.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    </Link>
                    <div className="p-4">
                      <span className="text-xs text-ptu-gold uppercase tracking-wide">{p.category}</span>
                      <h3 className="font-semibold text-surface-900 mt-1 line-clamp-1"><Link to={`/product/${p._id}`} className="hover:text-ptu-gold">{p.title}</Link></h3>
                      <p className="text-ptu-gold font-semibold">₹{p.price}</p>
                      <div className="mt-3 flex gap-3">
                        <Link to={`/listings?edit=${p._id}`} className="text-sm text-ptu-gold hover:underline">Edit</Link>
                        <button type="button" onClick={() => deleteListing(p._id)} className="text-sm text-red-600 hover:underline">Remove</button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
