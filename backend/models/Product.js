import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, enum: ['books', 'notes', 'question_papers', 'reusable', 'chairs', 'table', 'others'], required: true },
    specification: { type: String },
    price: { type: Number, required: true, min: 0 },
    isDigital: { type: Boolean, default: false },
    downloadUrl: { type: String, default: '' },
    condition: { type: String, enum: ['new', 'like_new', 'good', 'fair'], default: 'good' },
    images: [{ type: String }],
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['active', 'sold', 'removed'], default: 'active' },
    location: { type: String, trim: true, default: '' },
    contactPreference: { type: String, enum: ['chat', 'call', 'both'], default: 'chat' },
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text' });
productSchema.index({ category: 1, status: 1 });

export default mongoose.model('Product', productSchema);
