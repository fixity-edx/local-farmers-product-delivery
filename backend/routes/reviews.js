const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { auth } = require('../middleware/auth');

// Create review
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'customer') {
            return res.status(403).json({ message: 'Only customers can write reviews' });
        }

        const { productId, orderId, rating, comment } = req.body;

        // Verify order exists and belongs to customer
        const order = await Order.findOne({
            _id: orderId,
            customerId: req.user.id,
            status: 'delivered'
        });

        if (!order) {
            return res.status(400).json({ message: 'Order not found or not delivered' });
        }

        // Verify product is in the order
        const productInOrder = order.items.some(item =>
            item.productId.toString() === productId
        );

        if (!productInOrder) {
            return res.status(400).json({ message: 'Product not found in order' });
        }

        // Check if review already exists
        const existingReview = await Review.findOne({
            productId,
            customerId: req.user.id
        });

        if (existingReview) {
            return res.status(400).json({ message: 'Review already exists for this product' });
        }

        // Get product details
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const review = new Review({
            customerId: req.user.id,
            productId,
            farmerId: product.farmerId,
            orderId,
            rating,
            comment
        });

        const savedReview = await review.save();
        await savedReview.populate([
            { path: 'customerId', select: 'name' },
            { path: 'productId', select: 'name' },
            { path: 'farmerId', select: 'name' }
        ]);

        // Update product rating
        const allReviews = await Review.find({ productId });
        const avgRating = allReviews.reduce((sum, rev) => sum + rev.rating, 0) / allReviews.length;

        await Product.findByIdAndUpdate(productId, {
            rating: Math.round(avgRating * 10) / 10,
            reviewCount: allReviews.length
        });

        res.status(201).json(savedReview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get product reviews
router.get('/product/:productId', async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const reviews = await Review.find({ productId: req.params.productId })
            .populate('customerId', 'name')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Review.countDocuments({ productId: req.params.productId });

        res.json({
            reviews,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get farmer's reviews
router.get('/farmer/:farmerId', async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const reviews = await Review.find({ farmerId: req.params.farmerId })
            .populate('customerId', 'name')
            .populate('productId', 'name images')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Review.countDocuments({ farmerId: req.params.farmerId });

        res.json({
            reviews,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get customer's reviews
router.get('/my-reviews', auth, async (req, res) => {
    try {
        if (req.user.role !== 'customer') {
            return res.status(403).json({ message: 'Only customers can view their reviews' });
        }

        const { page = 1, limit = 10 } = req.query;

        const reviews = await Review.find({ customerId: req.user.id })
            .populate('productId', 'name images')
            .populate('orderId', 'createdAt totalAmount')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Review.countDocuments({ customerId: req.user.id });

        res.json({
            reviews,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update review
router.put('/:id', auth, async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        if (review.customerId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this review' });
        }

        const { rating, comment } = req.body;

        if (rating) review.rating = rating;
        if (comment) review.comment = comment;

        const updatedReview = await review.save();
        await updatedReview.populate([
            { path: 'customerId', select: 'name' },
            { path: 'productId', select: 'name' },
            { path: 'farmerId', select: 'name' }
        ]);

        // Update product rating
        const allReviews = await Review.find({ productId: review.productId });
        const avgRating = allReviews.reduce((sum, rev) => sum + rev.rating, 0) / allReviews.length;

        await Product.findByIdAndUpdate(review.productId, {
            rating: Math.round(avgRating * 10) / 10,
            reviewCount: allReviews.length
        });

        res.json(updatedReview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete review
router.delete('/:id', auth, async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        if (review.customerId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this review' });
        }

        const productId = review.productId;
        await review.deleteOne();

        // Update product rating
        const allReviews = await Review.find({ productId });
        let newRating = 0;
        let newCount = 0;

        if (allReviews.length > 0) {
            newRating = allReviews.reduce((sum, rev) => sum + rev.rating, 0) / allReviews.length;
            newCount = allReviews.length;
        }

        await Product.findByIdAndUpdate(productId, {
            rating: Math.round(newRating * 10) / 10,
            reviewCount: newCount
        });

        res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
