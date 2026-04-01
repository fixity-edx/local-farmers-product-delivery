const express = require('express');
const router = express.Router();
const Promotion = require('../models/Promotion');
const { auth } = require('../middleware/auth');

// Get all active promotions
router.get('/', async (req, res) => {
    try {
        const now = new Date();
        const promotions = await Promotion.find({
            isActive: true,
            startDate: { $lte: now },
            endDate: { $gte: now }
        })
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 });

        res.json(promotions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get promotion by code
router.get('/code/:code', async (req, res) => {
    try {
        const promotion = await Promotion.findOne({
            code: req.params.code.toUpperCase(),
            isActive: true,
            startDate: { $lte: new Date() },
            endDate: { $gte: new Date() }
        })
            .populate('createdBy', 'name');

        if (!promotion) {
            return res.status(404).json({ message: 'Promotion code not found or expired' });
        }

        if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit) {
            return res.status(400).json({ message: 'Promotion code usage limit reached' });
        }

        res.json(promotion);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create promotion (admin only)
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can create promotions' });
        }

        const promotion = new Promotion({
            ...req.body,
            createdBy: req.user.id,
            code: req.body.code.toUpperCase()
        });

        const savedPromotion = await promotion.save();
        await savedPromotion.populate('createdBy', 'name');

        res.status(201).json(savedPromotion);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update promotion (admin only)
router.put('/:id', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can update promotions' });
        }

        const promotion = await Promotion.findById(req.params.id);

        if (!promotion) {
            return res.status(404).json({ message: 'Promotion not found' });
        }

        if (req.body.code) {
            req.body.code = req.body.code.toUpperCase();
        }

        Object.assign(promotion, req.body);
        const updatedPromotion = await promotion.save();
        await updatedPromotion.populate('createdBy', 'name');

        res.json(updatedPromotion);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete promotion (admin only)
router.delete('/:id', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can delete promotions' });
        }

        const promotion = await Promotion.findById(req.params.id);

        if (!promotion) {
            return res.status(404).json({ message: 'Promotion not found' });
        }

        await promotion.deleteOne();
        res.json({ message: 'Promotion deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Apply promotion to order
router.post('/apply', auth, async (req, res) => {
    try {
        const { code, orderAmount, productIds, categories } = req.body;

        const promotion = await Promotion.findOne({
            code: code.toUpperCase(),
            isActive: true,
            startDate: { $lte: new Date() },
            endDate: { $gte: new Date() }
        });

        if (!promotion) {
            return res.status(404).json({ message: 'Invalid promotion code' });
        }

        if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit) {
            return res.status(400).json({ message: 'Promotion code usage limit reached' });
        }

        if (orderAmount < promotion.minOrderAmount) {
            return res.status(400).json({
                message: `Minimum order amount of $${promotion.minOrderAmount} required`
            });
        }

        // Check if promotion applies to specific products or categories
        let isApplicable = false;

        if (promotion.applicableProducts.length > 0) {
            isApplicable = productIds.some(id =>
                promotion.applicableProducts.includes(id)
            );
        } else if (promotion.applicableCategories.length > 0) {
            isApplicable = categories.some(cat =>
                promotion.applicableCategories.includes(cat)
            );
        } else {
            isApplicable = true; // Applies to all products
        }

        if (!isApplicable) {
            return res.status(400).json({ message: 'Promotion not applicable to these products' });
        }

        let discountAmount = 0;

        if (promotion.type === 'percentage') {
            discountAmount = (orderAmount * promotion.value) / 100;
            if (promotion.maxDiscountAmount) {
                discountAmount = Math.min(discountAmount, promotion.maxDiscountAmount);
            }
        } else if (promotion.type === 'fixed') {
            discountAmount = promotion.value;
        } else if (promotion.type === 'buy_one_get_one') {
            // For BOGO, we'll return the discount amount as the price of the cheapest item
            discountAmount = promotion.value;
        }

        res.json({
            promotion,
            discountAmount,
            finalAmount: orderAmount - discountAmount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all promotions (admin)
router.get('/admin/all', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const promotions = await Promotion.find()
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 });

        res.json(promotions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
