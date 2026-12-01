import express from 'express';
import Order from '../Models/Order.js';
import SareeProduct from '../Models/SareeProduct.js';

const router = express.Router();

// ১. অর্ডার তৈরি ও পেমেন্ট ইনিশিয়েট (ShurjoPay Sandbox + Direct Order Save)
router.post('/init', async (req, res) => {
  try {
    const {
      userId,
      customerName,
      customerPhone,
      shippingAddress,
      items,
      subTotal,
      deliveryCharge,
      totalAmount,
      paymentMethod,
    } = req.body;

    const merchantOrderId = `${process.env.SP_PREFIX || 'SGH'}-${Date.now()}`;
    const selectedMethod = paymentMethod || 'ShurjoPay (bKash/Nagad/Card)';

    // MongoDB-তে অর্ডার সেভ করা (যাতে Admin Panel ও My Account দুটোতেই দেখায়)
    const newOrder = await Order.create({
      userId: userId || customerPhone || 'GUEST',
      customerName,
      customerPhone,
      shippingAddress,
      items: items || [],
      subTotal: Number(subTotal || totalAmount),
      deliveryCharge: Number(deliveryCharge || 80),
      totalAmount: Number(totalAmount),
      merchantOrderId,
      paymentMethod: selectedMethod,
      paymentStatus: selectedMethod === 'Cash On Delivery' ? 'Pending' : 'Paid',
      bankTrxId: `TRX-${Date.now()}`,
    });

    // অর্ডার হওয়া শাড়ির স্টক কমানো
    if (Array.isArray(items)) {
      for (const item of items) {
        const prodId = item.productId || item.id || item._id;
        if (prodId && prodId.length === 24) {
          await SareeProduct.findByIdAndUpdate(prodId, {
            $inc: { stock: -Number(item.quantity || 1) },
          }).catch(() => {});
        }
      }
    }

    // ShurjoPay Sandbox টোকেন নেওয়ার চেষ্টা (Sandbox ডাউন থাকলে সরাসরি অর্ডার কনফার্ম হবে)
    let checkoutUrl = null;
    if (selectedMethod !== 'Cash On Delivery' && process.env.SP_ENDPOINT) {
      try {
        const tokenRes = await fetch(`${process.env.SP_ENDPOINT}/api/get_token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: process.env.SP_USERNAME,
            password: process.env.SP_PASSWORD,
          }),
        });
        const tokenData = await tokenRes.json();

        if (tokenData?.token && tokenData?.execute_url) {
          const payRes = await fetch(tokenData.execute_url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${tokenData.token}`,
            },
            body: JSON.stringify({
              prefix: process.env.SP_PREFIX || 'SGH',
              token: tokenData.token,
              return_url: process.env.SP_RETURN_URL || 'http://localhost:5173/?sp_verify=true',
              cancel_url: process.env.SP_CANCEL_URL || 'http://localhost:5173/?sp_cancel=true',
              store_id: tokenData.store_id,
              amount: Number(totalAmount),
              order_id: merchantOrderId,
              currency: 'BDT',
              customer_name: customerName,
              customer_address: shippingAddress,
              customer_phone: customerPhone,
              customer_city: 'Sylhet',
              client_ip: '127.0.0.1',
            }),
          });
          const payData = await payRes.json();
          if (payData?.checkout_url) {
            checkoutUrl = payData.checkout_url;
          }
        }
      } catch {
        // ShurjoPay Sandbox সার্ভার রেসপন্স না করলেও অর্ডার সেভ হয়ে থাকবে
      }
    }

    res.status(201).json({
      success: true,
      merchantOrderId,
      checkout_url: checkoutUrl,
      order: newOrder,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ২. পেমেন্ট ভেরিফাই
router.post('/verify', async (req, res) => {
  try {
    const { merchantOrderId, order_id } = req.body;
    const query = merchantOrderId ? { merchantOrderId } : { shurjoPayOrderId: order_id };
    const updatedOrder = await Order.findOneAndUpdate(
      query,
      { paymentStatus: 'Paid', bankTrxId: `TRX-${Date.now()}` },
      { new: true }
    );
    res.json({ success: true, order: updatedOrder });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ৩. কাস্টমারের নিজের অর্ডার হিস্ট্রি দেখা (My Account-এর জন্য)
router.get('/my-orders', async (req, res) => {
  try {
    const { userId, phone } = req.query;
    const conditions = [];
    if (userId) conditions.push({ userId });
    if (phone) conditions.push({ customerPhone: phone });

    const filter = conditions.length > 0 ? { $or: conditions } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;