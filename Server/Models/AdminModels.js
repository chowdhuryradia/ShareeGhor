import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, default: 'HERITAGE WEAVES' },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    image: { type: String, default: '/assets/images/ivory.jpg' },
    author: { type: String, default: 'ShareeGhor Editorial' },
    status: { type: String, enum: ['Published', 'Draft'], default: 'Published' },
  },
  { timestamps: true }
);

const expenseSchema = new mongoose.Schema(
  {
    category: { type: String, default: 'Stock Purchase' },
    purpose: { type: String, required: true },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    type: { type: String, enum: ['Percentage', 'Fixed', 'Free Delivery'], default: 'Percentage' },
    value: { type: Number, default: 0 },
    expiryDate: { type: String, default: '2026-12-31' },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    subject: { type: String, default: 'Customer Inquiry' },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

const blockSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['phone', 'ip'], required: true },
    value: { type: String, required: true },
    reason: { type: String, default: 'Suspicious activity' },
  },
  { timestamps: true }
);

export const Blog = mongoose.model('Blog', blogSchema);
export const Expense = mongoose.model('Expense', expenseSchema);
export const Coupon = mongoose.model('Coupon', couponSchema);
export const ContactMessage = mongoose.model('ContactMessage', messageSchema);
export const BlockedEntity = mongoose.model('BlockedEntity', blockSchema);