const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { auth } = require('../middleware/auth');

// Get all products (public)
router.get('/', async (req, res) => {
    try {
        const { category, minPrice, maxPrice, organic, location, search } = req.query;
        let query = { isActive: true };

        if (category) query.category = category;
        if (organic === 'true') query.isOrganic = true;
        if (location) query.location = new RegExp(location, 'i');
        if (search) {
            query.$or = [
                { name: new RegExp(search, 'i') },
                { description: new RegExp(search, 'i') }
            ];
        }
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = parseFloat(minPrice);
            if (maxPrice) query.price.$lte = parseFloat(maxPrice);
        }

        const products = await Product.find(query)
            .populate('farmerId', 'name location isVerified')
            .sort({ createdAt: -1 });

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get farmer's products
router.get('/my-products', auth, async (req, res) => {
    try {
        if (req.user.role !== 'farmer') {
            return res.status(403).json({ message: 'Only farmers can view their products' });
        }

        const products = await Product.find({ farmerId: req.user.id })
            .sort({ createdAt: -1 });

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single product
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('farmerId', 'name location isVerified email');

        if (!product || !product.isActive) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create new product (farmer only)
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'farmer') {
            return res.status(403).json({ message: 'Only farmers can create products' });
        }

        const product = new Product({
            ...req.body,
            farmerId: req.user.id
        });

        const savedProduct = await product.save();
        await savedProduct.populate('farmerId', 'name location isVerified');

        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update product (farmer only)
router.put('/:id', auth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (product.farmerId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this product' });
        }

        Object.assign(product, req.body);
        product.updatedAt = Date.now();

        const updatedProduct = await product.save();
        await updatedProduct.populate('farmerId', 'name location isVerified');

        res.json(updatedProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete product (farmer only)
router.delete('/:id', auth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (product.farmerId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this product' });
        }

        product.isActive = false;
        await product.save();

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// Get products by farmer
router.get('/farmer/:farmerId', async (req, res) => {
    try {
        const products = await Product.find({
            farmerId: req.params.farmerId,
            isActive: true
        })
            .populate('farmerId', 'name location isVerified')
            .sort({ createdAt: -1 });

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
