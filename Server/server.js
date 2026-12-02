import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import nodemailer from 'nodemailer';

import authRoutes from './Routes/authRoutes.js';
import cartRoutes from './Routes/cartRoutes.js';
import productRoutes from './Routes/productRoutes.js';
import paymentRoutes from './Routes/paymentRoutes.js';
import adminRoutes from './Routes/adminRoutes.js';

const app = express();

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
}));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Email OTP পাঠানোর রুট
app.post('/api/auth/send-otp', async (req, res) => {
  const { email, name, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and OTP are required.' });
  }

  try {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: `"ShareeGhor Royal Club" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Your ShareeGhor Verification OTP Code',
        html: `
          <div style="font-family: Georgia, serif; padding: 24px; background: #fffaf3; border: 2px solid #d4af37; border-radius: 10px; max-width: 440px;">
            <h2 style="color: #4e0c18; margin-top: 0;">ShareeGhor Royal Club</h2>
            <p style="color: #241215;">Hello <strong>${name || 'Valued Guest'}</strong>,</p>
            <p style="color: #5c4749;">Use the following 6-digit verification code to complete your registration:</p>
            <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #4e0c18; background: #f5ede3; padding: 12px 20px; border-radius: 8px; text-align: center; margin: 16px 0;">
              ${otp}
            </div>
            <p style="font-size: 12px; color: #7a6668;">If you did not request this code, please ignore this email.</p>
          </div>
        `,
      });

      return res.json({ success: true, mailSent: true });
    }

    return res.json({ success: true, mailSent: false });
  } catch (err) {
    console.error('OTP Mail Error:', err);
    return res.json({ success: true, mailSent: false });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/products', productRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('ShareeGhor API is running...');
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.DATABASE_URL)
  .then(() => {
    console.log('✅ Connected to ShareeGhor MongoDB');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));