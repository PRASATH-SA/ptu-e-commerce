import express from 'express';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { user: req.user._id };
    const orders = await Order.find(query).populate('user', 'name email').sort('-createdAt').lean();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email').populate('items.product').lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && !order.user._id.equals(req.user._id)) {
      return res.status(403).json({ message: 'Not allowed' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { shippingAddress, paymentIntentId } = req.body;
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart?.items?.length) return res.status(400).json({ message: 'Cart is empty' });
    const items = [];
    let subtotal = 0;
    for (const ci of cart.items) {
      if (!ci.product || ci.product.status !== 'active') continue;
      const isPTU = req.user.college && req.user.college.toUpperCase().includes('PTU');
      const actualPrice = (ci.product.isDigital && isPTU) ? 0 : ci.product.price;
      items.push({
        product: ci.product._id,
        title: ci.product.title,
        price: actualPrice,
        quantity: ci.quantity,
        image: ci.product.images?.[0] || '',
        isDigital: ci.product.isDigital || false,
      });
      subtotal += actualPrice * ci.quantity;
    }
    if (!items.length) return res.status(400).json({ message: 'No valid items in cart' });
    const order = await Order.create({
      user: req.user._id,
      items,
      subtotal,
      paymentIntentId: paymentIntentId || '',
      paymentStatus: (paymentIntentId || subtotal === 0) ? 'paid' : 'pending',
      status: subtotal === 0 ? 'confirmed' : 'pending',
      shippingAddress: shippingAddress || {},
    });
    cart.items = [];
    await cart.save();
    const populated = await Order.findById(order._id).populate('user', 'name email');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
