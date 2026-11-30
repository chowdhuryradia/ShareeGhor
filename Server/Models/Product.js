import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: [
      'Banarasi Saree',
      'Kanchipuram Saree',
      'Jamdani Saree',
      'Paithani Saree',
      'Chanderi Saree',
      'Georgette Saree',
    ],
  },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  color: { type: String, default: 'Crimson Red' },
  image: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model('Product', productSchema);