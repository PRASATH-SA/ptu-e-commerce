import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const placeholder = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200&h=150&fit=crop';

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const { user } = useAuth();
  const isPTU = user?.college?.toUpperCase().includes('PTU');

  const loadCart = () => {
    api.get('/cart').then((data) => setItems(data.items || [])).catch(() => setItems([])).finally(() => setLoading(false));
  };

  useEffect(loadCart, []);

  const updateQty = async (productId, quantity) => {
    if (quantity < 1) return remove(productId);
    setUpdating(productId);
    try {
      await api.put(`/cart/update/${productId}`, { quantity });
      window.dispatchEvent(new Event('cart-updated'));
      loadCart();
    } catch (err) {
      toast.error(err.message || 'Failed to update');
    } finally {
      setUpdating(null);
    }
  };

  const remove = async (productId) => {
    setUpdating(productId);
    try {
      await api.delete(`/cart/remove/${productId}`);
      window.dispatchEvent(new Event('cart-updated'));
      setItems((prev) => prev.filter((i) => String(i.product?._id) !== String(productId)));
      toast.success('Removed from cart');
    } catch (err) {
      toast.error(err.message || 'Failed to remove');
    } finally {
      setUpdating(null);
    }
  };

  const subtotal = items.reduce((s, i) => {
    const price = (i.product?.isDigital && isPTU) ? 0 : (i.product?.price || 0);
    return s + price * (i.quantity || 0);
  }, 0);

  if (loading) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-2xl mx-auto animate-pulse space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-surface-100 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container-custom py-8 sm:py-10"
    >
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-surface-900 mb-6">Your cart</h1>

      {items.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 rounded-2xl bg-surface-50 border border-surface-200">
          <p className="text-surface-600 mb-4">Your cart is empty.</p>
          <Link to="/listings" className="inline-flex px-5 py-2.5 rounded-xl bg-ptu-navy text-white font-medium hover:bg-ptu-navy-light">Browse listings</Link>
        </motion.div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-4">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.product?._id}
                layout
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                className="flex gap-4 p-4 rounded-xl bg-white border border-surface-200 shadow-card"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-surface-100 overflow-hidden flex-shrink-0">
                  <img src={item.product?.images?.[0] || placeholder} alt={item.product?.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.product?._id}`} className="font-semibold text-surface-900 hover:text-ptu-gold line-clamp-2">{item.product?.title}</Link>
                  <p className="text-ptu-gold font-semibold mt-0.5">
                    {item.product?.isDigital && isPTU ? (
                      <span className="flex items-center gap-1.5">
                        <span className="line-through text-surface-400 text-sm">₹{item.product?.price}</span>
                        <span>FREE</span>
                      </span>
                    ) : (
                      `₹${item.product?.price}`
                    )}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button type="button" onClick={() => updateQty(item.product?._id, (item.quantity || 1) - 1)} disabled={updating === item.product?._id} className="w-8 h-8 rounded-lg border border-surface-200 flex items-center justify-center hover:bg-surface-50 disabled:opacity-50">−</button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <button type="button" onClick={() => updateQty(item.product?._id, (item.quantity || 1) + 1)} disabled={updating === item.product?._id} className="w-8 h-8 rounded-lg border border-surface-200 flex items-center justify-center hover:bg-surface-50 disabled:opacity-50">+</button>
                    <button type="button" onClick={() => remove(item.product?._id)} disabled={updating === item.product?._id} className="ml-2 text-sm text-red-600 hover:underline disabled:opacity-50">Remove</button>
                  </div>
                </div>
                <div className="text-right font-semibold text-surface-900">
                  ₹{(item.product?.isDigital && isPTU ? 0 : (item.product?.price || 0)) * (item.quantity || 0)}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <motion.div layout className="flex justify-between items-center pt-4 border-t border-surface-200">
            <span className="font-semibold text-surface-700">Subtotal</span>
            <span className="text-xl font-bold text-ptu-gold">₹{subtotal}</span>
          </motion.div>
          <div className="flex justify-end">
            <Link to="/checkout" className="px-6 py-3 rounded-xl bg-ptu-navy text-white font-semibold hover:bg-ptu-navy-light transition-colors">Proceed to checkout</Link>
          </div>
        </div>
      )}
    </motion.div>
  );
}
