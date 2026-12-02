import express from 'express';
import jwt from 'jsonwebtoken';
import Order from '../Models/Order.js';
import SareeProduct from '../Models/SareeProduct.js';
import User from '../Models/User.js';
import {
  Blog,
  Expense,
  Coupon,
  ContactMessage,
  BlockedEntity,
} from '../Models/AdminModels.js';

const router = express.Router();

// ১. অ্যাডমিন লগইন (সরাসরি .env থেকে চেক করবে)
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const validUser = (process.env.ADMIN_USERNAME || 'admin').trim();
  const validPass = (process.env.ADMIN_PASSWORD || 'shareeghor2026').trim();

  if (username?.trim() === validUser && password?.trim() === validPass) {
    const token = jwt.sign({ role: 'admin', username: validUser }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });
    return res.json({
      success: true,
      token,
      admin: { username: validUser, name: 'ShareeGhor Admin' },
    });
  }
  return res.status(401).json({ success: false, message: 'Invalid username or password' });
});

// ২. ড্যাশবোর্ড ওভারভিউ ও রিপোর্ট
router.get('/dashboard', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    const products = await SareeProduct.find();
    const expenses = await Expense.find();

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.paymentStatus === 'Pending').length;
    const returnedOrders = orders.filter((o) => o.paymentStatus === 'Cancelled').length;
    const totalSales = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const lowStockCount = products.filter((p) => Number(p.stock) <= 3).length;

    res.json({
      stats: {
        totalOrders,
        pendingOrders,
        returnedOrders,
        totalSales,
        totalExpense,
        netProfit: totalSales - totalExpense,
        lowStockCount,
      },
      recentOrders: orders.slice(0, 8),
      topProducts: products.slice(0, 5),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ৩. প্রোডাক্ট CRUD ও স্টক আপডেট
router.get('/products', async (req, res) => {
  const items = await SareeProduct.find().sort({ createdAt: -1 });
  res.json(items);
});

router.post('/products', async (req, res) => {
  try {
    const created = await SareeProduct.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const updated = await SareeProduct.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/products/:id', async (req, res) => {
  await SareeProduct.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

router.post('/stock/add', async (req, res) => {
  try {
    const { productId, addQty, unitCost } = req.body;
    const product = await SareeProduct.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.stock = Number(product.stock || 0) + Number(addQty);
    await product.save();

    const totalCost = Number(addQty) * Number(unitCost || 0);
    if (totalCost > 0) {
      await Expense.create({
        category: 'Stock Purchase',
        purpose: `Stock Purchase: ${product.name} (${addQty} pcs @ ৳${unitCost})`,
        amount: totalCost,
      });
    }
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ৪. অর্ডার ম্যানেজমেন্ট ও POS সেল
router.get('/orders', async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

router.put('/orders/:id/status', async (req, res) => {
  const updated = await Order.findByIdAndUpdate(
    req.params.id,
    { paymentStatus: req.body.status },
    { new: true }
  );
  res.json(updated);
});

router.post('/pos-sale', async (req, res) => {
  try {
    const { customerName, customerPhone, items, totalAmount } = req.body;
    const posOrder = await Order.create({
      userId: 'POS-WALKIN',
      customerName: customerName || 'Walk-in Customer',
      customerPhone: customerPhone || '01700000000',
      shippingAddress: 'ShareeGhor Flagship Showroom (POS)',
      items,
      subTotal: totalAmount,
      deliveryCharge: 0,
      totalAmount,
      merchantOrderId: `POS-${Date.now()}`,
      paymentMethod: 'POS Cash / Card',
      paymentStatus: 'Paid',
    });

    for (const item of items) {
      if (item.productId) {
        await SareeProduct.findByIdAndUpdate(item.productId, {
          $inc: { stock: -Number(item.quantity || 1) },
        });
      }
    }
    res.status(201).json({ success: true, order: posOrder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ৫. ব্লগ, খরচ, কুপন, মেসেজ ও ব্লকিং রাউটস
router.get('/blogs', async (req, res) => res.json(await Blog.find().sort({ createdAt: -1 })));
router.post('/blogs', async (req, res) => res.status(201).json(await Blog.create(req.body)));
router.delete('/blogs/:id', async (req, res) => {
  await Blog.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

router.get('/expenses', async (req, res) => res.json(await Expense.find().sort({ createdAt: -1 })));
router.post('/expenses', async (req, res) => res.status(201).json(await Expense.create(req.body)));
router.delete('/expenses/:id', async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

router.get('/coupons', async (req, res) => res.json(await Coupon.find().sort({ createdAt: -1 })));
router.post('/coupons', async (req, res) => res.status(201).json(await Coupon.create(req.body)));
router.delete('/coupons/:id', async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

router.get('/messages', async (req, res) =>
  res.json(await ContactMessage.find().sort({ createdAt: -1 }))
);
router.post('/messages', async (req, res) =>
  res.status(201).json(await ContactMessage.create(req.body))
);
router.delete('/messages/:id', async (req, res) => {
  await ContactMessage.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

router.get('/blocks', async (req, res) =>
  res.json(await BlockedEntity.find().sort({ createdAt: -1 }))
);
router.post('/blocks', async (req, res) =>
  res.status(201).json(await BlockedEntity.create(req.body))
);
router.delete('/blocks/:id', async (req, res) => {
  await BlockedEntity.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// ৬. রেজিস্টার্ড ইউজার লিস্ট ও রিমুভ রাউটস
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;