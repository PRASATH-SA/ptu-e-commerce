import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';

const statusColors = { pending: 'bg-amber-100 text-amber-800', confirmed: 'bg-blue-100 text-blue-800', shipped: 'bg-purple-100 text-purple-800', delivered: 'bg-green-100 text-green-800', cancelled: 'bg-surface-100 text-surface-600' };

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then(setOrders).catch(() => setOrders([])).finally(() => setLoading(false));
  }, []);

  const handleDownload = async (productId) => {
    try {
      const data = await api.get(`/products/${productId}/download`);
      if (data.downloadUrl) {
        window.open(data.downloadUrl, '_blank');
      }
    } catch (err) {
      toast.error(err.message || 'Download failed');
    }
  };

  if (loading) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => <div key={i} className="h-32 bg-surface-100 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="container-custom py-8 sm:py-10">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-surface-900 mb-6">My orders</h1>
      {orders.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl bg-surface-50 border border-surface-200 p-12 text-center">
          <p className="text-surface-600 mb-4">No orders yet.</p>
          <Link to="/listings" className="inline-flex px-5 py-2.5 rounded-xl bg-ptu-navy text-white font-medium hover:bg-ptu-navy-light">Browse listings</Link>
        </motion.div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-4">
          {orders.map((o, i) => (
            <motion.div
              key={o._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-4 sm:p-6 rounded-xl bg-white border border-surface-200 shadow-card"
            >
              <div className="flex flex-wrap justify-between gap-2 mb-3">
                <span className="font-semibold text-surface-900">Order #{o._id.slice(-8)}</span>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[o.status] || statusColors.pending}`}>{o.status}</span>
              </div>
              <p className="text-sm text-surface-600 mb-3">{new Date(o.createdAt).toLocaleString()}</p>
              <ul className="space-y-1 mb-3">
                {(o.items || []).map((item, idx) => (
                  <li key={idx} className="text-sm flex justify-between">
                    <div className="flex flex-col">
                      <span className="line-clamp-1">{item.title} × {item.quantity}</span>
                      {item.isDigital && o.paymentStatus === 'paid' && (
                        <button 
                          onClick={() => handleDownload(item.product)} 
                          className="text-xs text-ptu-navy font-semibold hover:underline mt-1 w-fit flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                          Download
                        </button>
                      )}
                    </div>
                    <span className="text-ptu-gold font-medium">₹{item.price * item.quantity}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between items-center pt-2 border-t border-surface-100">
                <span className="text-surface-600 text-sm">Subtotal</span>
                <span className="font-bold text-ptu-gold">₹{o.subtotal}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
