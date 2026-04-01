const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Service = require('../models/Service');
const User = require('../models/User');

// Create a Service (Provider only)
router.post('/', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (user.role !== 'farmer' && user.role !== 'admin') {
            return res.status(403).json({ msg: 'Not authorized to create services' });
        }

        const newService = new Service({
            providerId: req.user.id,
            ...req.body
        });

        const service = await newService.save();
        res.json(service);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get all services
router.get('/', async (req, res) => {
    try {
        const services = await Service.find().populate('providerId', ['name', 'email', 'isVerified']);
        res.json(services);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get services by current provider
router.get('/my-services', auth, async (req, res) => {
    try {
        const services = await Service.find({ providerId: req.user.id });
        res.json(services);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Delete a service
router.delete('/:id', auth, async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) return res.status(404).json({ msg: 'Service not found' });

        if (service.providerId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        await Service.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Service removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
