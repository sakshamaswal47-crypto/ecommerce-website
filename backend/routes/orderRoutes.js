const express = require('express');
const User = require('../models/User');
const Order = require('../models/Order');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// @route   POST /api/orders
// @desc    Create a new order from the user's current cart, then clear the cart
// @body    { shippingAddress: { fullName, addressLine, city, postalCode, phone } }
router.post('/', async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    const user = await User.findById(req.userId).populate('cart.product');
    if (!user.cart || user.cart.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const items = user.cart.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
    }));

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      user: req.userId,
      items,
      totalAmount,
      shippingAddress,
    });

    // Empty the cart now that the order has been placed
    user.cart = [];
    await user.save();

    res.status(201).json({ message: 'Order placed successfully!', order });
  } catch (error) {
    res.status(500).json({ message: 'Server error while placing order.', error: error.message });
  }
});

// @route   GET /api/orders
// @desc    Get all orders belonging to the logged-in user
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching orders.', error: error.message });
  }
});

// @route   GET /api/orders/:id
// @desc    Get a single order by id (must belong to the logged-in user)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.userId });
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching order.', error: error.message });
  }
});

module.exports = router;
