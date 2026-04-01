const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    farmerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
        enum: ['vegetables', 'fruits', 'dairy', 'grains', 'herbs', 'honey', 'eggs', 'meat', 'other'],
    },
    price: {
        type: Number,
        required: true,
    },
    unit: {
        type: String,
        required: true,
        enum: ['kg', 'g', 'lb', 'oz', 'piece', 'dozen', 'liter', 'ml'],
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
    },
    isOrganic: {
        type: Boolean,
        default: false,
    },
    isSeasonal: {
        type: Boolean,
        default: false,
    },
    images: [{
        type: String,
    }],
    location: {
        type: String,
        required: true,
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
    },
    reviewCount: {
        type: Number,
        default: 0,
    },
    isActive: {
        type: Boolean,
        default: true,
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
