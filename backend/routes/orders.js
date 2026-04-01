const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { auth } = require('../middleware/auth');

// Create new order
router.post('/', auth, async (req, res) => {
    try {
        const { items, deliveryAddress, deliveryDate, phone, notes } = req.body;

        // Validate stock and calculate total
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId);
            if (!product || !product.isActive) {
                return res.status(400).json({ message: `Product ${item.productId} not found` });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
            }

            const itemTotal = product.price * item.quantity;
            totalAmount += itemTotal;

            orderItems.push({
                productId: product._id,
                quantity: item.quantity,
                price: product.price,
                farmerId: product.farmerId,
                unit: product.unit
            });

            // Update stock
            product.stock -= item.quantity;
            await product.save();
        }

        const order = new Order({
            customerId: req.user.id,
            items: orderItems,
            totalAmount,
            deliveryAddress,
            deliveryDate,
            phone,
            notes
        });

        const savedOrder = await order.save();
        await savedOrder.populate([
            { path: 'customerId', select: 'name email' },
            { path: 'items.productId', select: 'name images' },
            { path: 'items.farmerId', select: 'name' }
        ]);

        res.status(201).json(savedOrder);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get current user's orders
router.get('/my-orders', auth, async (req, res) => {
    try {

        const orders = await Order.find({ customerId: req.user.id })
            .populate('items.productId', 'name images')
            .populate('items.farmerId', 'name location')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get farmer's orders
router.get('/farmer-orders', auth, async (req, res) => {
    try {
        if (req.user.role !== 'farmer') {
            return res.status(403).json({ message: 'Only farmers can view their orders' });
        }

        const orders = await Order.find({ 'items.farmerId': req.user.id })
            .populate('customerId', 'name email')
            .populate('items.productId', 'name images')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update order status
router.put('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Check permissions
        const isCustomer = order.customerId.toString() === req.user.id.toString();
        const isFarmer = order.items.some(item =>
            item.farmerId.toString() === req.user.id.toString()
        );

        if (!isCustomer && !isFarmer && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to update this order' });
        }

        // Validate status transitions
        const validTransitions = {
            'pending': ['confirmed', 'cancelled'],
            'confirmed': ['preparing', 'cancelled'],
            'preparing': ['shipped', 'cancelled'],
            'shipped': ['delivered'],
            'delivered': [],
            'cancelled': []
        };

        if (!validTransitions[order.status].includes(status)) {
            return res.status(400).json({ message: 'Invalid status transition' });
        }

        order.status = status;

        // Add tracking number for shipped orders
        if (status === 'shipped' && !order.trackingNumber) {
            order.trackingNumber = 'TRK' + Math.random().toString(36).substr(2, 9).toUpperCase();
        }

        await order.save();
        await order.populate([
            { path: 'customerId', select: 'name email' },
            { path: 'items.productId', select: 'name images' },
            { path: 'items.farmerId', select: 'name' }
        ]);

        res.json(order);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Track order
router.get('/:id/track', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('customerId', 'name')
            .populate('items.productId', 'name images')
            .populate('items.farmerId', 'name location');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.json({
            order,
            statusTimeline: [
                { status: 'pending', date: order.createdAt, completed: ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'].includes(order.status) },
                { status: 'confirmed', date: order.updatedAt, completed: ['confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'].includes(order.status) },
                { status: 'preparing', date: order.updatedAt, completed: ['preparing', 'shipped', 'delivered', 'cancelled'].includes(order.status) },
                { status: 'shipped', date: order.updatedAt, completed: ['shipped', 'delivered'].includes(order.status), trackingNumber: order.trackingNumber },
                { status: 'delivered', date: order.updatedAt, completed: order.status === 'delivered' }
            ]
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
