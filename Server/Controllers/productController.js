import Product from '../Models/Product.js';

export const getProducts = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, category, price, originalPrice, color } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a saree image' });
    }

    const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;

    const product = await Product.create({
      name,
      category,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      color: color || 'Royal Gold',
      image: imageUrl,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};