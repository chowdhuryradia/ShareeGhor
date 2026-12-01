import SareeProduct from '../Models/SareeProduct.js';

export const getProducts = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category && category !== 'all' ? { category } : {};
    const products = await SareeProduct.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, category, price, oldPrice, originalPrice, stock, description, image } = req.body;

    const imageUrl = req.file
      ? `http://localhost:5000/uploads/${req.file.filename}`
      : image;

    if (!imageUrl) {
      return res.status(400).json({ message: 'Please upload a saree image' });
    }

    const product = await SareeProduct.create({
      name,
      category,
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : originalPrice ? Number(originalPrice) : undefined,
      stock: stock !== undefined ? Number(stock) : 15,
      description: description || '',
      image: imageUrl,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};