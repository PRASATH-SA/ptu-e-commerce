import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('products');
  const [postForm, setPostForm] = useState({ title: '', description: '', specification: '', category: 'books', price: '', condition: 'new', location: '', isDigital: false, downloadUrl: '' });
  const [imageFile, setImageFile] = useState(null);
  const [posting, setPosting] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/products/admin/all').then(setProducts).catch(() => []),
      api.get('/orders').then(setOrders).catch(() => []),
    ]).finally(() => setLoading(false));
  }, []);

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
      toast.success('Order updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      let imageUrl = editingProduct?.images?.[0] || '';
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const imgbbKey = import.meta.env.VITE_IMGBB_API_KEY || '3236430ee34a6274d59b636cbbedc62f'; // standard fallback
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbKey}`, { method: 'POST', body: formData });
        const data = await res.json();
        if (data.success) imageUrl = data.data.url;
        else throw new Error(data.error?.message || 'Image upload failed');
      }

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, { ...postForm, price: Number(postForm.price) || 0, images: imageUrl ? [imageUrl] : [] });
        toast.success('Product updated successfully!');
      } else {
        await api.post('/products', { ...postForm, price: Number(postForm.price) || 0, images: imageUrl ? [imageUrl] : [] });
        toast.success('Product created successfully!');
      }
      
      setPostForm({ title: '', description: '', specification: '', category: 'books', price: '', condition: 'new', location: '', isDigital: false, downloadUrl: '' });
      setImageFile(null);
      setEditingProduct(null);
      const [newProducts] = await Promise.all([
        api.get('/products/admin/all').catch(() => [])
      ]);
      setProducts(newProducts);
      setTab('products');
    } catch (err) {
      toast.error(err.message || 'Failed to save product');
    }
    setPosting(false);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to remove this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Product removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const startEdit = (product) => {
    setEditingProduct(product);
    setPostForm({
      title: product.title,
      description: product.description,
      specification: product.specification || '',
      category: product.category,
      price: product.price,
      condition: product.condition || 'new',
      location: product.location || '',
      isDigital: product.isDigital || false,
      downloadUrl: product.downloadUrl || ''
    });
    setTab('add-product');
  };

  if (loading) {
    return (
      <div className="container-custom py-12 flex justify-center">
        <div className="animate-spin w-10 h-10 border-2 border-ptu-navy border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container-custom py-8 sm:py-10"
    >
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-surface-900 mb-6">Admin dashboard</h1>
      <div className="flex gap-2 mb-6 border-b border-surface-200">
        <button type="button" onClick={() => setTab('products')} className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${tab === 'products' ? 'bg-ptu-navy text-white' : 'text-surface-600 hover:bg-surface-100'}`}>All products</button>
        <button type="button" onClick={() => setTab('orders')} className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${tab === 'orders' ? 'bg-ptu-navy text-white' : 'text-surface-600 hover:bg-surface-100'}`}>Orders</button>
        <button type="button" onClick={() => setTab('add-product')} className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${tab === 'add-product' ? 'bg-ptu-navy text-white' : 'text-surface-600 hover:bg-surface-100'}`}>Add Product</button>
      </div>

      {tab === 'products' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-200 text-left text-surface-600">
                <th className="pb-3 pr-4">Title</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Price</th>
                <th className="pb-3 pr-4">Seller</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-b border-surface-100">
                  <td className="py-3 pr-4"><Link to={`/product/${p._id}`} className="text-ptu-gold hover:underline line-clamp-1">{p.title}</Link></td>
                  <td className="py-3 pr-4 capitalize">{p.category}</td>
                  <td className="py-3 pr-4">₹{p.price}</td>
                  <td className="py-3 pr-4">{p.seller?.name || '-'}</td>
                  <td className="py-3 pr-4 capitalize">{p.status}</td>
                  <td className="py-3 pr-4 text-right space-x-2 text-xs">
                    <button type="button" onClick={() => startEdit(p)} className="text-ptu-navy hover:underline font-semibold">Edit</button>
                    <button type="button" onClick={() => deleteProduct(p._id)} className="text-red-600 hover:underline font-semibold">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <p className="py-8 text-surface-500 text-center">No products yet.</p>}
        </motion.div>
      )}

      {tab === 'orders' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="p-4 rounded-xl bg-white border border-surface-200 shadow-card">
              <div className="flex flex-wrap justify-between gap-2 mb-2">
                <span className="font-medium">Order #{o._id.slice(-6)}</span>
                <span className="text-surface-600 text-sm">{new Date(o.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-surface-600">Customer: {o.user?.name} — ₹{o.subtotal}</p>
              <div className="mt-3 flex flex-wrap gap-2 items-center">
                <span className="text-xs px-2 py-1 rounded bg-surface-100 capitalize">{o.status}</span>
                <span className="text-xs px-2 py-1 rounded bg-surface-100">{o.paymentStatus}</span>
                {o.status === 'pending' && (
                  <>
                    <button type="button" onClick={() => updateOrderStatus(o._id, 'confirmed')} className="text-xs px-2 py-1 rounded bg-accent-100 text-ptu-navy hover:bg-accent-200">Confirm</button>
                    <button type="button" onClick={() => updateOrderStatus(o._id, 'cancelled')} className="text-xs px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200">Cancel</button>
                  </>
                )}
                {o.status === 'confirmed' && <button type="button" onClick={() => updateOrderStatus(o._id, 'shipped')} className="text-xs px-2 py-1 rounded bg-accent-100 text-ptu-navy hover:bg-accent-200">Mark shipped</button>}
                {o.status === 'shipped' && <button type="button" onClick={() => updateOrderStatus(o._id, 'delivered')} className="text-xs px-2 py-1 rounded bg-accent-100 text-ptu-navy hover:bg-accent-200">Mark delivered</button>}
              </div>
            </div>
          ))}
          {orders.length === 0 && <p className="py-8 text-surface-500 text-center">No orders yet.</p>}
        </motion.div>
      )}

      {tab === 'add-product' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl">
          <form onSubmit={handlePost} className="p-6 rounded-2xl bg-white border border-surface-200 shadow-card space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold text-lg">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              {editingProduct && (
                <button 
                  type="button" 
                  onClick={() => {
                    setEditingProduct(null);
                    setPostForm({ title: '', description: '', specification: '', category: 'books', price: '', condition: 'new', location: '' });
                  }}
                  className="text-sm text-surface-500 hover:text-ptu-navy underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <input type="text" placeholder="Title" value={postForm.title} onChange={(e) => setPostForm((p) => ({ ...p, title: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" required />
            <textarea placeholder="Description" value={postForm.description} onChange={(e) => setPostForm((p) => ({ ...p, description: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none min-h-[80px]" required />
            <textarea placeholder="Specification" value={postForm.specification} onChange={(e) => setPostForm((p) => ({ ...p, specification: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none min-h-[80px]" />
            <div className="grid grid-cols-2 gap-4">
              <select value={postForm.category} onChange={(e) => setPostForm((p) => ({ ...p, category: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none">
                <option value="books">Books</option>
                <option value="notes">Notes</option>
                <option value="question_papers">Question Papers</option>
                <option value="reusable">Reusable</option>
                <option value="chairs">Chairs</option>
                <option value="table">Table</option>
                <option value="others">Others</option>
              </select>
              <select value={postForm.condition} onChange={(e) => setPostForm((p) => ({ ...p, condition: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none">
                <option value="new">New</option>
                <option value="like_new">Like new</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
              </select>
            </div>
            <input type="number" placeholder="Price (₹)" value={postForm.price} onChange={(e) => setPostForm((p) => ({ ...p, price: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" min="0" step="1" required />
            <div className="flex items-center gap-2 px-1">
              <input 
                type="checkbox" 
                id="isDigital" 
                checked={postForm.isDigital} 
                onChange={(e) => setPostForm((p) => ({ ...p, isDigital: e.target.checked }))} 
                className="w-4 h-4 text-ptu-navy border-surface-300 rounded focus:ring-ptu-navy"
              />
              <label htmlFor="isDigital" className="text-sm font-medium text-surface-700">Digital Product (Downloadable)</label>
            </div>
            {postForm.isDigital && (
              <input 
                type="text" 
                placeholder="Download URL (e.g. Google Drive link)" 
                value={postForm.downloadUrl} 
                onChange={(e) => setPostForm((p) => ({ ...p, downloadUrl: e.target.value }))} 
                className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" 
                required={postForm.isDigital}
              />
            )}
            <div className="flex flex-col gap-1">
              <label className="text-sm text-surface-600 font-medium">Product Image (ImgBB)</label>
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" />
            </div>
            <input type="text" placeholder="Location (optional)" value={postForm.location} onChange={(e) => setPostForm((p) => ({ ...p, location: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" />
            <div className="flex gap-3">
              <button type="submit" disabled={posting} className="px-5 py-2.5 rounded-lg bg-ptu-navy text-white font-medium hover:bg-ptu-navy-light disabled:opacity-50">
                {editingProduct ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </motion.div>
  );
}
