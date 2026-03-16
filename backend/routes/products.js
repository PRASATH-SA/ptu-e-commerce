import express from 'express';
import { body, validationResult } from 'express-validator';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Public: list products (active only)
router.get('/', async (req, res) => {
  try {
    const { category, search, page = 1, limit = 12, sort = '-createdAt', condition, minPrice, maxPrice } = req.query;
    const filter = { status: 'active' };
    if (category) filter.category = category;
    if (condition) filter.condition = condition;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search && search.trim()) {
      const term = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: new RegExp(term, 'i') },
        { description: new RegExp(term, 'i') },
      ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter).populate('seller', 'name email').sort(sort).skip(skip).limit(Number(limit)).lean(),
      Product.countDocuments(filter),
    ]);
    res.json({ products, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Protected: my listings (must be before /:id)
router.get('/seller/me', protect, async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id }).sort('-createdAt').lean();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: list all products (must be before /:id)
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const products = await Product.find().populate('seller', 'name email').sort('-createdAt').lean();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Public: single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller', 'name email phone college').lean();
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.status !== 'active') return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Protected: create product
router.post(
  '/',
  protect,
  adminOnly,
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('category').isIn(['books', 'notes', 'question_papers', 'reusable', 'chairs', 'table', 'others']),
    body('price').toFloat().isFloat({ min: 0 }),
    body('isDigital').optional().isBoolean(),
    body('downloadUrl').optional().trim(),
    body('condition').optional().isIn(['new', 'like_new', 'good', 'fair']),
    body('location').optional().trim(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const product = await Product.create({ ...req.body, seller: req.user._id });
      const populated = await Product.findById(product._id).populate('seller', 'name email');
      res.status(201).json(populated);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// Protected: update product (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    Object.assign(product, req.body);
    await product.save();
    const populated = await Product.findById(product._id).populate('seller', 'name email');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Protected: delete product (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    product.status = 'removed';
    await product.save();
    res.json({ message: 'Product removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Protected: Get download link
router.get('/:id/download', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (!product.isDigital || !product.downloadUrl) {
      return res.status(400).json({ message: 'This product is not downloadable' });
    }

    // Check if PTU student
    const isPTU = req.user.college && req.user.college.toUpperCase().includes('PTU');
    
    if (isPTU) {
      return res.json({ downloadUrl: product.downloadUrl });
    }

    // Check if purchased
    const order = await Order.findOne({
      user: req.user._id,
      'items.product': product._id,
      paymentStatus: 'paid'
    });

    if (order) {
      return res.json({ downloadUrl: product.downloadUrl });
    }

    res.status(403).json({ message: 'You must purchase this product to download it' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
