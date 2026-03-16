import express from 'express';
import Stripe from 'stripe';
import { protect } from '../middleware/auth.js';
import Cart from '../models/Cart.js';

const router = express.Router();
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' }) : null;

router.post('/create-payment-intent', protect, async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ message: 'Payment gateway not configured. Set STRIPE_SECRET_KEY in backend .env' });
  }
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart?.items?.length) return res.status(400).json({ message: 'Cart is empty' });
    const isPTU = req.user.college && req.user.college.toUpperCase().includes('PTU');
    let amount = 0;
    for (const ci of cart.items) {
      if (ci.product?.status === 'active') {
        const price = (ci.product.isDigital && isPTU) ? 0 : ci.product.price;
        amount += price * ci.quantity * 100; // Stripe uses cents
      }
    }
    if (amount === 0) return res.json({ free: true });
    if (amount < 50) return res.status(400).json({ message: 'Minimum amount is 0.50' });
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency: 'inr',
      automatic_payment_methods: { enabled: true },
      metadata: { userId: String(req.user._id) },
    });
    res.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
