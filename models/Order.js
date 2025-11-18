const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            unique: true,
            required: true,
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Customer is required'],
        },
        items: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'OrderItem',
                required: true,
            },
        ],
        shippingAddress: {
            street: {
                type: String,
                required: [true, 'Street is required'],
            },
            city: {
                type: String,
                required: [true, 'City is required'],
            },
            state: {
                type: String,
                required: [true, 'State is required'],
            },
            zipCode: {
                type: String,
                required: [true, 'Zip code is required'],
            },
            country: {
                type: String,
                required: [true, 'Country is required'],
            },
        },
        subtotal: {
            type: Number,
            required: true,
            min: [0, 'Subtotal cannot be negative'],
        },
        tax: {
            type: Number,
            required: true,
            default: 0,
            min: [0, 'Tax cannot be negative'],
        },
        shippingCost: {
            type: Number,
            required: true,
            default: 0,
            min: [0, 'Shipping cost cannot be negative'],
        },
        totalAmount: {
            type: Number,
            required: true,
            min: [0, 'Total amount cannot be negative'],
        },
        status: {
            type: String,
            enum: {
                values: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
                message: 'Invalid order status',
            },
            default: 'pending',
        },
        paymentMethod: {
            type: String,
            enum: {
                values: ['credit_card', 'debit_card', 'paypal', 'bank_transfer'],
                message: 'Invalid payment method',
            },
            required: [true, 'Payment method is required'],
        },
        paymentStatus: {
            type: String,
            enum: {
                values: ['pending', 'completed', 'failed', 'refunded'],
                message: 'Invalid payment status',
            },
            default: 'pending',
        },
        notes: {
            type: String,
            default: null,
        },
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

// Generate order number before saving
orderSchema.pre('save', async function (next) {
    if (!this.isNew) return next();

    try {
        const count = await this.constructor.countDocuments();
        const orderNumber = `ORD-${Date.now()}-${count + 1}`;
        this.orderNumber = orderNumber;
        next();
    } catch (error) {
        next(error);
    }
});

module.exports = mongoose.model('Order', orderSchema);
