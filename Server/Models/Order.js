import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    shippingAddress: { type: String, required: true },
    items: [
      {
        productId: String,
        name: String,
        price: Number,
        quantity: Number,
        image: String,
      },
    ],
    subTotal: { type: Number, required: true },
    deliveryCharge: { type: Number, default: 100 },
    totalAmount: { type: Number, required: true },
    merchantOrderId: { type: String, required: true, unique: true },
    shurjoPayOrderId: { type: String },
    paymentMethod: { type: String, default: 'ShurjoPay' },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Cancelled'],
      default: 'Pending',
    },
    bankTrxId: { type: String },
  },
  { timestamps: true }
);

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export default Order;