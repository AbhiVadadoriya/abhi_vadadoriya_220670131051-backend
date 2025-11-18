const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: [1, 'Quantity must be at least 1'],
                    default: 1,
                },
            },
        ],
        createdAt: {
            type: Date,
            default: Date.now,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

// Ensure unique product in cart
cartSchema.pre('save', function (next) {
    if (this.items) {
        const seen = new Set();
        this.items = this.items.filter((item) => {
            const itemKey = item.product.toString();
            if (seen.has(itemKey)) {
                return false;
            }
            seen.add(itemKey);
            return true;
        });
    }
    next();
});

module.exports = mongoose.model('Cart', cartSchema);
