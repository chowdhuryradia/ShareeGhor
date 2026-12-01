import mongoose from 'mongoose';

const sareeProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: {
      type: String,
      required: true, // new-in, party-saree, silk, georgette, bridal, jamdani
    },
    price: { type: Number, required: true },
    oldPrice: { type: Number },
    stock: { type: Number, default: 10 },
    color: { type: String, default: 'Traditional' },
    sku: { type: String },
    image: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

const SareeProduct = mongoose.model('SareeProduct', sareeProductSchema);
export default SareeProduct;