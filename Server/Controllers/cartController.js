import User from '../Models/User.js';

export const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user.cart || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId, name, price, image } = req.body;
    const user = await User.findById(req.user._id);

    const existingItem = user.cart.find((item) => item.productId === productId);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      user.cart.push({ productId, name, price, image, quantity: 1 });
    }

    await user.save();
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCartQty = async (req, res) => {
  try {
    const { productId, action } = req.body;
    const user = await User.findById(req.user._id);
    const item = user.cart.find((i) => i.productId === productId);

    if (item) {
      if (action === 'inc') item.quantity += 1;
      if (action === 'dec' && item.quantity > 1) item.quantity -= 1;
      await user.save();
    }
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter((item) => item.productId !== req.params.productId);
    await user.save();
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};