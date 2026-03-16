import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const categories = [{ key: '', label: 'All' }, { key: 'books', label: 'Books' }, { key: 'notes', label: 'Notes' }, { key: 'question_papers', label: 'Question Papers' }, { key: 'reusable', label: 'Reusable' }, { key: 'chairs', label: 'Chairs' }, { key: 'table', label: 'Tables' }, { key: 'others', label: 'Others' }];
const placeholder = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop';

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const condition = searchParams.get('condition') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  
  const [localSearch, setLocalSearch] = useState(search);
  const [localMinPrice, setLocalMinPrice] = useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);
  
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams();
    if (category) q.set('category', category);
    if (search) q.set('search', search);
    if (condition) q.set('condition', condition);
    if (minPrice) q.set('minPrice', minPrice);
    if (maxPrice) q.set('maxPrice', maxPrice);
    q.set('page', page);
    api.get(`/products?${q.toString()}`).then((data) => {
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setLoading(false);
    }).catch((err) => {
      setProducts([]);
      setTotal(0);
      setLoading(false);
      toast.error(err.message || 'Could not load listings');
    });
  }, [category, search, condition, minPrice, maxPrice, page]);

  const updateFilters = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value);
    else p.delete(key);
    p.set('page', '1');
    setSearchParams(p);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const p = new URLSearchParams(searchParams);
    if (localSearch) p.set('search', localSearch);
    else p.delete('search');
    
    if (localMinPrice) p.set('minPrice', localMinPrice);
    else p.delete('minPrice');
    
    if (localMaxPrice) p.set('maxPrice', localMaxPrice);
    else p.delete('maxPrice');
    
    p.set('page', '1');
    setSearchParams(p);
  };

  const pages = Math.ceil(total / 12) || 1;

  return (
    <div className="container-custom py-8 sm:py-10">
      <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-display font-bold text-2xl sm:text-3xl text-surface-900 mb-6">
        Listings
      </motion.h1>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-56 flex-shrink-0">
          <div className="sticky top-24 space-y-4">
            <form onSubmit={handleSearchSubmit} className="space-y-4 mb-4 pb-4 border-b border-surface-200">
              <div>
                <label className="text-sm font-medium text-surface-700 mb-2 block">Search</label>
                <input 
                  type="text" 
                  value={localSearch} 
                  onChange={(e) => setLocalSearch(e.target.value)} 
                  placeholder="Search products..." 
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-surface-700 mb-1 block">Min Price</label>
                  <input type="number" value={localMinPrice} onChange={(e) => setLocalMinPrice(e.target.value)} placeholder="₹" className="w-full px-3 py-1.5 text-sm border border-surface-200 rounded-lg focus:border-ptu-navy outline-none" min="0" />
                </div>
                <div>
                  <label className="text-xs font-medium text-surface-700 mb-1 block">Max Price</label>
                  <input type="number" value={localMaxPrice} onChange={(e) => setLocalMaxPrice(e.target.value)} placeholder="₹" className="w-full px-3 py-1.5 text-sm border border-surface-200 rounded-lg focus:border-ptu-navy outline-none" min="0" />
                </div>
              </div>
              <button type="submit" className="w-full py-2 bg-ptu-navy hover:bg-ptu-navy-light text-white text-sm font-medium rounded-lg transition-colors">Apply Search & Range</button>
            </form>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-surface-700 mb-2">Category</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <button
                      key={c.key || 'all'}
                      type="button"
                      onClick={() => updateFilters('category', c.key)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${(!category && !c.key) || category === c.key ? 'bg-ptu-navy text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'}`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-surface-700 mb-2 mt-4 block">Condition</p>
                <select 
                  value={condition} 
                  onChange={(e) => updateFilters('condition', e.target.value)}
                  className="w-full px-3 py-2 border border-surface-200 rounded-lg focus:border-ptu-navy outline-none text-sm"
                >
                  <option value="">Any Condition</option>
                  <option value="new">New</option>
                  <option value="like_new">Like new</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
          </AnimatePresence>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="rounded-xl bg-surface-100 h-64 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-surface-500 py-12 text-center">No listings found.</motion.p>
          ) : (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              <AnimatePresence mode="popLayout">
                {products.map((p, i) => (
                  <motion.div
                    key={p._id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link to={`/product/${p._id}`} className="block rounded-xl bg-white border border-surface-200 shadow-card overflow-hidden hover:shadow-soft hover:border-ptu-gold transition-all duration-300 group">
                      <div className="aspect-[4/3] bg-surface-100 overflow-hidden">
                        <img src={p.images?.[0] || placeholder} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      </div>
                      <div className="p-4">
                        <span className="text-xs font-medium text-ptu-gold uppercase tracking-wide">{p.category}</span>
                        <h3 className="font-semibold text-surface-900 mt-1 line-clamp-2 group-hover:text-ptu-gold transition-colors">{p.title}</h3>
                        <p className="text-lg font-bold text-ptu-gold mt-2">₹{p.price}</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button type="button" onClick={() => setPage((x) => Math.max(1, x - 1))} disabled={page <= 1} className="px-4 py-2 rounded-lg border border-surface-200 disabled:opacity-50 hover:bg-surface-50">Prev</button>
              <span className="px-4 py-2 text-surface-600">Page {page} of {pages}</span>
              <button type="button" onClick={() => setPage((x) => Math.min(pages, x + 1))} disabled={page >= pages} className="px-4 py-2 rounded-lg border border-surface-200 disabled:opacity-50 hover:bg-surface-50">Next</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
