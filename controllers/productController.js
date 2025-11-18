const Product = require('../models/Product');
const { validateProduct } = require('../utils/validators');

// Create Product (Admin Only)
const { getConnectionStatus } = require('../config/db');

// Create Product (Admin Only)
exports.createProduct = async (req, res, next) => {
    try {
        const { error, value } = validateProduct(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        // Check if SKU already exists
        const existingSku = await Product.findOne({ sku: value.sku });
        if (existingSku) {
            return res.status(400).json({
                success: false,
                message: 'SKU already exists',
            });
        }

        const product = new Product({
            ...value,
            createdBy: req.user.id,
        });

        await product.save();

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

// Get All Products with Filtering, Sorting, and Pagination
exports.getProducts = async (req, res, next) => {
    try {
        if (!getConnectionStatus()) {
            return res.json({
                success: true,
                message: 'Running in offline mode - returning empty product list',
                data: [],
                pagination: {
                    currentPage: 1,
                    pageSize: 10,
                    totalProducts: 0,
                    totalPages: 0,
                },
            });
        }

        const {
            page = 1,
            pageSize = 10,
            sortBy = 'price',
            sortOrder = 'desc',
            category,
            minPrice,
            maxPrice,
            search,
        } = req.query;

        const pageNum = parseInt(page);
        const pageSizeNum = parseInt(pageSize);
        const skip = (pageNum - 1) * pageSizeNum;

        // Build filter object
        const filter = { isActive: true };

        if (category) {
            filter.category = category;
        }

        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = parseFloat(minPrice);
            if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
        }

        if (search) {
            filter.$text = { $search: search };
        }

        // Build sort object
        const sortObj = {};
        const validSortFields = ['price', 'rating', 'createdAt', 'name'];
        const sortField = validSortFields.includes(sortBy) ? sortBy : 'price';
        const sortDir = sortOrder === 'asc' ? 1 : -1;
        sortObj[sortField] = sortDir;

        // Execute query
        const products = await Product.find(filter)
            .sort(sortObj)
            .skip(skip)
            .limit(pageSizeNum)
            .populate('createdBy', 'firstName lastName email');

        const totalProducts = await Product.countDocuments(filter);

        res.json({
            success: true,
            data: products,
            pagination: {
                currentPage: pageNum,
                pageSize: pageSizeNum,
                totalProducts: totalProducts,
                totalPages: Math.ceil(totalProducts / pageSizeNum),
            },
        });
    } catch (error) {
        next(error);
    }
};

// Get Single Product
exports.getProduct = async (req, res, next) => {
    try {
        if (!getConnectionStatus()) {
            return res.status(404).json({
                success: false,
                message: 'Product not found (offline mode)',
            });
        }

        const product = await Product.findById(req.params.id).populate(
            'createdBy',
            'firstName lastName email'
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.json({
            success: true,
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

// Update Product (Admin Only)
exports.updateProduct = async (req, res, next) => {
    try {
        const { error, value } = validateProduct(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message,
            });
        }

        const product = await Product.findByIdAndUpdate(req.params.id, value, {
            new: true,
            runValidators: true,
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

// Delete Product (Admin Only)
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully',
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

// Get Product Statistics (Admin Only)
exports.getProductStats = async (req, res, next) => {
    if (!getConnectionStatus()) {
        return res.json({
            success: true,
            message: 'Running in offline mode - no stats available',
            data: [],
        });
    }

    try {
        const stats = await Product.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 },
                    avgPrice: { $avg: '$price' },
                    minPrice: { $min: '$price' },
                    maxPrice: { $max: '$price' },
                },
            },
            { $sort: { count: -1 } },
        ]);

        res.json({
            success: true,
            data: stats,
        });
    } catch (error) {
        next(error);
    }
};
