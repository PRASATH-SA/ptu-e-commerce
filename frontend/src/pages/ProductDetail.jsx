import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const placeholder = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api.get(`/products/${id}`).then(setProduct).catch(() => setProduct(null)).finally(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    if (!user) {
      toast.error('Please login to download');
      navigate('/login');
      return;
    }
    try {
      const data = await api.get(`/products/${id}/download`);
      if (data.downloadUrl) {
        window.open(data.downloadUrl, '_blank');
        toast.success('Starting download...');
      } else {
        toast.error('Download link not found');
      }
    } catch (err) {
      toast.error(err.message || 'Purchase required to download');
    }
  };

  const addToCart = async () => {
    if (!user) {
      toast.error('Please login to add to cart');
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await api.post('/cart/add', { productId: id, quantity });
      window.dispatchEvent(new Event('cart-updated'));
      toast.success('Added to cart');
      setAdding(false);
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="container-custom py-8">
        <div className="max-w-4xl mx-auto animate-pulse">
          <div className="aspect-video bg-surface-200 rounded-xl mb-6" />
          <div className="h-8 bg-surface-200 rounded w-2/3 mb-4" />
          <div className="h-4 bg-surface-100 rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-custom py-16 text-center">
        <p className="text-surface-500">Product not found.</p>
        <button onClick={() => navigate('/listings')} className="mt-4 text-ptu-gold font-medium">Back to listings</button>
      </div>
    );
  }

  const isOwn = user && product.seller && String(product.seller._id) === String(user._id);
  const img = product.images?.[0] || placeholder;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="container-custom py-8 sm:py-10"
    >
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-2xl overflow-hidden bg-surface-100 aspect-square">
            <img src={img} alt={product.title} className="w-full h-full object-cover" />
          </div>
          <div>
            <span className="text-sm font-medium text-ptu-gold uppercase tracking-wide">{product.category}</span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-surface-900 mt-1">{product.title}</h1>
            <div className="flex items-center gap-3 mt-2">
              <p className="text-2xl font-bold text-ptu-gold">
                {product.isDigital && user?.college?.toUpperCase().includes('PTU') ? 'FREE' : `₹${product.price}`}
              </p>
              {product.isDigital && user?.college?.toUpperCase().includes('PTU') && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-ptu-gold/10 text-ptu-gold uppercase tracking-wider">PTU Student Privilege</span>
              )}
            </div>
            <p className="text-surface-600 mt-4 whitespace-pre-wrap">{product.description}</p>
            {product.specification && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-surface-900">Specifications</h3>
                <p className="text-surface-600 mt-1 whitespace-pre-wrap">{product.specification}</p>
              </div>
            )}
            <dl className="mt-6 space-y-2 text-sm">
              <div><dt className="text-surface-500 inline">Condition </dt><dd className="inline font-medium capitalize">{product.condition?.replace('_', ' ')}</dd></div>
              {product.location && <div><dt className="text-surface-500 inline">Location </dt><dd className="inline">{product.location}</dd></div>}
            </dl>
            {product.seller && (
              <div className="mt-6 p-4 rounded-xl bg-surface-50 border border-surface-200">
                <p className="text-sm text-surface-500">Seller</p>
                <p className="font-medium">{product.seller.name}</p>
                {product.seller.college && <p className="text-sm text-surface-600">{product.seller.college}</p>}
              </div>
            )}
            {!isOwn && product.status === 'active' && (
              <div className="mt-8 flex flex-wrap gap-3">
                <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value) || 1)} className="w-20 px-3 py-2 rounded-lg border border-surface-200 text-center" />
                <button onClick={addToCart} disabled={adding} className="px-6 py-3 rounded-xl bg-ptu-navy text-white font-semibold hover:bg-ptu-navy-light disabled:opacity-50 transition-colors">
                  {adding ? 'Adding…' : 'Add to cart'}
                </button>
                {product.isDigital && (
                  <button onClick={handleDownload} className="px-6 py-3 rounded-xl border-2 border-ptu-navy text-ptu-navy font-semibold hover:bg-ptu-navy hover:text-white transition-all flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    Download Now
                  </button>
                )}
              </div>
            )}
            {isOwn && (
              <p className="mt-6 text-surface-500 text-sm">This is your listing. Edit or remove it from My Listings.</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
