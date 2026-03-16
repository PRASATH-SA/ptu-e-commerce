import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import toast from 'react-hot-toast';

export default function Checkout() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({ name: '', phone: '', address: '', city: '', pincode: '' });
  
  // Dummy payment states
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '' });

  // Pre-check if cart is empty
  useEffect(() => {
    api.get('/cart').then((data) => {
      if (!data.items || data.items.length === 0) {
        toast.error('Your cart is empty');
        navigate('/listings');
      }
    });
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!card.number || !card.expiry || !card.cvc) {
      toast.error('Please enter complete payment details');
      return;
    }
    setLoading(true);
    
    // Simulate payment gateway delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      // paymentIntentId triggers the "paid" status in backend
      await api.post('/orders', { shippingAddress: address, paymentIntentId: `dummy_tx_${Date.now()}` });
      toast.success('Payment successful & Order placed!');
      window.dispatchEvent(new Event('cart-updated')); // refresh cart count
      navigate('/my-orders');
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="container-custom py-8 sm:py-10">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-surface-900 mb-6">Secure Checkout</h1>
      <div className="max-w-lg mx-auto p-6 rounded-2xl bg-white border border-surface-200 shadow-card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h3 className="font-semibold text-surface-900 mb-3">Shipping Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" placeholder="Full name" value={address.name} onChange={(e) => setAddress((a) => ({ ...a, name: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" required />
              <input type="tel" placeholder="Phone" value={address.phone} onChange={(e) => setAddress((a) => ({ ...a, phone: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" required />
              <input type="text" placeholder="Address" value={address.address} onChange={(e) => setAddress((a) => ({ ...a, address: e.target.value }))} className="sm:col-span-2 px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" required />
              <input type="text" placeholder="City" value={address.city} onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" required />
              <input type="text" placeholder="Pincode" value={address.pincode} onChange={(e) => setAddress((a) => ({ ...a, pincode: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none" required />
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-surface-900 mb-3">Payment Information</h3>
            <div className="p-4 rounded-xl border border-surface-200 bg-surface-50 space-y-4">
              <input 
                type="text" 
                placeholder="Card Number" 
                value={card.number} 
                onChange={(e) => setCard(c => ({...c, number: e.target.value}))} 
                className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none bg-white" 
                maxLength="16"
                required 
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="MM/YY" 
                  value={card.expiry} 
                  onChange={(e) => setCard(c => ({...c, expiry: e.target.value}))} 
                  className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none bg-white" 
                  maxLength="5"
                  required 
                />
                <input 
                  type="text" 
                  placeholder="CVC" 
                  value={card.cvc} 
                  onChange={(e) => setCard(c => ({...c, cvc: e.target.value}))} 
                  className="w-full px-4 py-2.5 rounded-lg border border-surface-200 focus:border-ptu-navy outline-none bg-white" 
                  maxLength="3"
                  required 
                />
              </div>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-ptu-navy text-white font-semibold hover:bg-ptu-navy-light disabled:opacity-50">
            {loading ? 'Authorizing Payment…' : 'Pay & Place Order'}
          </button>
        </form>
      </div>
      <p className="text-center text-sm text-surface-500 mt-4">Dummy Payment Gateway Demo. You can enter any 16-digit card number.</p>
    </motion.div>
  );
}
