const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// Create a Booking (User only)
router.post('/', auth, async (req, res) => {
    try {
        const { serviceId, date } = req.body;

        const newBooking = new Booking({
            userId: req.user.id,
            serviceId,
            date
        });

        const booking = await newBooking.save();
        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get My Bookings (User) or Bookings for My Services (Provider)
// For simplicity in this MVP, we'll split this or handle logic here.
// Let's do specific routes.

// Get User's Bookings
router.get('/my-bookings', auth, async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user.id }).populate('serviceId');
        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get Provider's Received Bookings
router.get('/provider-bookings', auth, async (req, res) => {
    try {
        // Find services owned by this provider
        const services = await Service.find({ providerId: req.user.id });
        const serviceIds = services.map(service => service._id);

        // Find bookings for these services
        const bookings = await Booking.find({ serviceId: { $in: serviceIds } })
            .populate('serviceId')
            .populate('userId', ['name', 'email']);

        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Update Booking Status (Provider only)
router.put('/:id', auth, async (req, res) => {
    const { status } = req.body;
    try {
        const booking = await Booking.findById(req.params.id).populate('serviceId');

        if (!booking) {
            return res.status(404).json({ msg: 'Booking not found' });
        }

        // Check if user is the provider of the service
        if (booking.serviceId.providerId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        booking.status = status;
        await booking.save();
        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
