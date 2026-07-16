const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// All cart routes require the user to be logged in
router.use(requireAuth);

// @route   GET /api/cart
// @desc    Get the logged-in user's cart, with full product details populated
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('cart.product');
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching cart.', error: error.message });
  }
});

// @route   POST /api/cart
// @desc    Add a product to the cart (or increase quantity if it's already there)
// @body    { productId, quantity }
router.post('/', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const user = await User.findById(req.userId);
    const existingItem = user.cart.find((item) => item.product.toString() === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      user.cart.push({ product: productId, quantity });
    }

    await user.save();
    await user.populate('cart.product');
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error while updating cart.', error: error.message });
  }
});

// @route   PUT /api/cart/:productId
// @desc    Update the quantity of a specific cart item
router.put('/:productId', async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1.' });
    }

    const user = await User.findById(req.userId);
    const item = user.cart.find((i) => i.product.toString() === req.params.productId);
    if (!item) return res.status(404).json({ message: 'Item not found in cart.' });

    item.quantity = quantity;
    await user.save();
    await user.populate('cart.product');
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error while updating cart item.', error: error.message });
  }
});

// @route   DELETE /api/cart/:productId
// @desc    Remove an item from the cart
router.delete('/:productId', async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.cart = user.cart.filter((item) => item.product.toString() !== req.params.productId);
    await user.save();
    await user.populate('cart.product');
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error while removing cart item.', error: error.message });
  }
});

// @route   DELETE /api/cart
// @desc    Clear the entire cart (used after checkout)
router.delete('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.cart = [];
    await user.save();
    res.json({ message: 'Cart cleared.', cart: [] });
  } catch (error) {
    res.status(500).json({ message: 'Server error while clearing cart.', error: error.message });
  }
});

module.exports = router;
