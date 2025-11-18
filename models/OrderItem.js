const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: [true, 'Product is required'],
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [1, 'Quantity must be at least 1'],
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative'],
        },
        subtotal: {
            type: Number,
            required: [true, 'Subtotal is required'],
        },
    },
    { timestamps: true }
);

// Calculate subtotal before saving
orderItemSchema.pre('save', function (next) {
    this.subtotal = this.price * this.quantity;
    next();
});

module.exports = mongoose.model('OrderItem', orderItemSchema);
