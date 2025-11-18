const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const { validateCheckout } = require('../utils/validators');

// Get Cart
exports.getCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({ customer: req.user.id }).populate(
            'items.product'
        );

        if (!cart) {
            cart = new Cart({ customer: req.user.id, items: [] });
            await cart.save();
        }

        res.json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// Add to Cart
exports.addToCart = async (req, res, next) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!productId || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID or quantity',
            });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock',
            });
        }

        let cart = await Cart.findOne({ customer: req.user.id });
        if (!cart) {
            cart = new Cart({ customer: req.user.id, items: [] });
        }

        const existingItem = cart.items.find(
            (item) => item.product.toString() === productId
        );

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.items.push({ product: productId, quantity });
        }

        await cart.save();
        await cart.populate('items.product');

        res.json({
            success: true,
            message: 'Product added to cart',
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// Update Cart Item
exports.updateCartItem = async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;

        if (!productId || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID or quantity',
            });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock',
            });
        }

        let cart = await Cart.findOne({ customer: req.user.id });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found',
            });
        }

        const item = cart.items.find(
            (item) => item.product.toString() === productId
        );
        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Product not in cart',
            });
        }

        item.quantity = quantity;
        await cart.save();
        await cart.populate('items.product');

        res.json({
            success: true,
            message: 'Cart updated',
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// Remove from Cart
exports.removeFromCart = async (req, res, next) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne({ customer: req.user.id });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found',
            });
        }

        cart.items = cart.items.filter(
            (item) => item.product.toString() !== productId
        );
        await cart.save();
        await cart.populate('items.product');

        res.json({
            success: true,
            message: 'Product removed from cart',
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// Clear Cart
exports.clearCart = async (req, res, next) => {
    try {
        const cart = await Cart.findOneAndUpdate(
            { customer: req.user.id },
            { items: [] },
            { new: true }
        );

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found',
            });
        }

        res.json({
            success: true,
            message: 'Cart cleared',
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// Checkout
exports.checkout = async (req, res, next) => {
    try {
        const { error, value } = validateCheckout(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        const { shippingAddress, paymentMethod } = value;

        // Get customer cart
        const cart = await Cart.findOne({ customer: req.user.id }).populate(
            'items.product'
        );

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty',
            });
        }

        // Create order items and calculate totals
        const orderItems = [];
        let subtotal = 0;

        for (const cartItem of cart.items) {
            const product = cartItem.product;

            // Check stock
            if (product.stock < cartItem.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${product.name}`,
                });
            }

            const orderItem = new OrderItem({
                product: product._id,
                quantity: cartItem.quantity,
                price: product.discountPrice || product.price,
            });

            await orderItem.save();
            orderItems.push(orderItem._id);

            // Calculate subtotal
            const itemTotal =
                (product.discountPrice || product.price) * cartItem.quantity;
            subtotal += itemTotal;

            // Update product stock
            product.stock -= cartItem.quantity;
            await product.save();
        }

        // Calculate tax and shipping (example: 10% tax, flat $10 shipping)
        const tax = subtotal * 0.1;
        const shippingCost = 10;
        const totalAmount = subtotal + tax + shippingCost;

        // Create order
        const order = new Order({
            customer: req.user.id,
            items: orderItems,
            shippingAddress,
            paymentMethod,
            subtotal,
            tax,
            shippingCost,
            totalAmount,
            paymentStatus: 'completed', // In real system, integrate with payment gateway
            status: 'processing',
        });

        await order.save();

        // Clear cart
        await Cart.findOneAndUpdate(
            { customer: req.user.id },
            { items: [] }
        );

        // Populate order with details
        await order.populate('items customer');

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: {
                order,
                totalAmount,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Get User Orders
exports.getUserOrders = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 10;
        const skip = (page - 1) * pageSize;

        const orders = await Order.find({ customer: req.user.id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageSize)
            .populate('items customer');

        const totalOrders = await Order.countDocuments({ customer: req.user.id });

        res.json({
            success: true,
            data: orders,
            pagination: {
                currentPage: page,
                pageSize: pageSize,
                totalOrders: totalOrders,
                totalPages: Math.ceil(totalOrders / pageSize),
            },
        });
    } catch (error) {
        next(error);
    }
};

// Get Single Order
exports.getOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('items')
            .populate('customer');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        // Check if user owns this order or is admin
        if (order.customer._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied',
            });
        }

        res.json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// Get All Orders (Admin Only)
exports.getAllOrders = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 10;
        const skip = (page - 1) * pageSize;
        const status = req.query.status;

        const filter = {};
        if (status) {
            filter.status = status;
        }

        const orders = await Order.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageSize)
            .populate('items customer');

        const totalOrders = await Order.countDocuments(filter);

        res.json({
            success: true,
            data: orders,
            pagination: {
                currentPage: page,
                pageSize: pageSize,
                totalOrders: totalOrders,
                totalPages: Math.ceil(totalOrders / pageSize),
            },
        });
    } catch (error) {
        next(error);
    }
};

// Update Order Status (Admin Only)
exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status',
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        ).populate('items customer');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        res.json({
            success: true,
            message: 'Order status updated',
            data: order,
        });
    } catch (error) {
        next(error);
    }
};
