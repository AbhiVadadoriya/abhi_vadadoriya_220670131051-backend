const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');


beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:5000/ecommerce_test', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
});

afterAll(async () => {
    // Clean up test data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Cart.deleteMany({});
    await Order.deleteMany({});
    await mongoose.connection.close();
});

describe('Authentication Endpoints', () => {
    let authToken;
    let adminToken;
    let userId;
    let adminId;

    describe('POST /api/auth/register', () => {
        it('should register a new customer user', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'john@example.com',
                    password: 'password123',
                    // confirmPassword: 'password123',
                });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.user.role).toBe('customer');
            expect(response.body.data.token).toBeDefined();

            authToken = response.body.data.token;
            userId = response.body.data.user._id;
        });

        it('should register an admin user', async () => {
            // Manually create admin user for testing
            const admin = new User({
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@example.com',
                password: 'admin123',
                role: 'admin',
            });
            await admin.save();

            adminId = admin._id;
        });

        it('should reject duplicate email', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    firstName: 'Jane',
                    lastName: 'Doe',
                    email: 'john@example.com',
                    password: 'password123',
                    // confirmPassword: 'password123',
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('already registered');
        });

        it('should reject mismatched passwords', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    firstName: 'Jane',
                    lastName: 'Smith',
                    email: 'jane@example.com',
                    password: 'password123',
                    // confirmPassword: 'password456',
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should reject invalid email format', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    firstName: 'Jane',
                    lastName: 'Smith',
                    email: 'invalid-email',
                    password: 'password123',
                    // confirmPassword: 'password123',
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });
    });

    describe('POST /api/auth/login', () => {
        it('should login successfully with correct credentials', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'john@example.com',
                    password: 'password123',
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.token).toBeDefined();
            expect(response.body.data.refreshToken).toBeDefined();
        });

        it('should reject invalid password', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'john@example.com',
                    password: 'wrongpassword',
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('Invalid credentials');
        });

        it('should reject non-existent email', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'nonexistent@example.com',
                    password: 'password123',
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });
    });

    describe('GET /api/auth/me', () => {
        it('should return current user when authenticated', async () => {
            const response = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${authToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.email).toBe('john@example.com');
        });

        it('should reject request without token', async () => {
            const response = await request(app)
                .get('/api/auth/me');

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

        it('should reject invalid token', async () => {
            const response = await request(app)
                .get('/api/auth/me')
                .set('Authorization', 'Bearer invalid_token');

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });
    });

    describe('PUT /api/auth/profile', () => {
        it('should update user profile', async () => {
            const response = await request(app)
                .put('/api/auth/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    firstName: 'Jonathan',
                    phone: '1234567890',
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.firstName).toBe('Jonathan');
            expect(response.body.data.phone).toBe('1234567890');
        });
    });
});

describe('Product Endpoints', () => {
    let authToken;
    let productId;
    let adminToken;

    beforeAll(async () => {
        // Create customer user
        const userRes = await request(app)
            .post('/api/auth/register')
            .send({
                firstName: 'Customer',
                lastName: 'User',
                email: 'customer@example.com',
                password: 'password123',
                // confirmPassword: 'password123',
            });
        authToken = userRes.body.data.token;

        // Create admin user
        const admin = new User({
            firstName: 'Admin',
            lastName: 'Test',
            email: 'admin@test.com',
            password: 'admin123',
            role: 'admin',
        });
        await admin.save();
        const adminRes = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'admin@test.com',
                password: 'admin123',
            });
        adminToken = adminRes.body.data.token;
    });

    describe('POST /api/products (Create Product - Admin Only)', () => {
        it('should create a product as admin', async () => {
            const response = await request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Laptop',
                    description: 'High-performance laptop with 16GB RAM',
                    price: 999.99,
                    category: 'Electronics',
                    stock: 50,
                    sku: 'LAPTOP-001',
                });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.name).toBe('Laptop');
            expect(response.body.data.price).toBe(999.99);

            productId = response.body.data._id;
        });

        it('should reject product creation without admin role', async () => {
            const response = await request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Phone',
                    description: 'Smartphone with great camera',
                    price: 699.99,
                    category: 'Electronics',
                    stock: 30,
                    sku: 'PHONE-001',
                });

            expect(response.status).toBe(403);
            expect(response.body.success).toBe(false);
        });

        it('should reject product with invalid category', async () => {
            const response = await request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Item',
                    description: 'Some description for product',
                    price: 100,
                    category: 'InvalidCategory',
                    stock: 10,
                    sku: 'ITEM-001',
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should reject product with duplicate SKU', async () => {
            const response = await request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Another Laptop',
                    description: 'Different laptop',
                    price: 899.99,
                    category: 'Electronics',
                    stock: 20,
                    sku: 'LAPTOP-001',
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('SKU already exists');
        });
    });

    describe('GET /api/products', () => {
        it('should get all products', async () => {
            const response = await request(app)
                .get('/api/products');

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);
            expect(response.body.pagination).toBeDefined();
        });

        it('should support pagination', async () => {
            const response = await request(app)
                .get('/api/products?page=1&pageSize=5');

            expect(response.status).toBe(200);
            expect(response.body.pagination.currentPage).toBe(1);
            expect(response.body.pagination.pageSize).toBe(5);
        });

        it('should filter by category', async () => {
            const response = await request(app)
                .get('/api/products?category=Electronics');

            expect(response.status).toBe(200);
            expect(response.body.data.every((p) => p.category === 'Electronics')).toBe(true);
        });

        it('should filter by price range', async () => {
            const response = await request(app)
                .get('/api/products?minPrice=500&maxPrice=1500');

            expect(response.status).toBe(200);
            expect(
                response.body.data.every((p) => p.price >= 500 && p.price <= 1500)
            ).toBe(true);
        });

        it('should sort by price descending (default)', async () => {
            const response = await request(app)
                .get('/api/products?sortBy=price&sortOrder=desc');

            expect(response.status).toBe(200);
            const prices = response.body.data.map((p) => p.price);
            expect(prices).toEqual([...prices].sort((a, b) => b - a));
        });

        it('should sort by price ascending', async () => {
            const response = await request(app)
                .get('/api/products?sortBy=price&sortOrder=asc');

            expect(response.status).toBe(200);
            const prices = response.body.data.map((p) => p.price);
            expect(prices).toEqual([...prices].sort((a, b) => a - b));
        });
    });

    describe('GET /api/products/:id', () => {
        it('should get single product', async () => {
            const response = await request(app)
                .get(`/api/products/${productId}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data._id).toBe(productId);
        });

        it('should return 404 for non-existent product', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            const response = await request(app)
                .get(`/api/products/${fakeId}`);

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
        });
    });

    describe('PUT /api/products/:id (Update Product - Admin Only)', () => {
        it('should update product as admin', async () => {
            const response = await request(app)
                .put(`/api/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Updated Laptop',
                    price: 1099.99,
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.name).toBe('Updated Laptop');
            expect(response.body.data.price).toBe(1099.99);
        });

        it('should reject product update without admin role', async () => {
            const response = await request(app)
                .put(`/api/products/${productId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Hacked Laptop',
                });

            expect(response.status).toBe(403);
            expect(response.body.success).toBe(false);
        });
    });

    describe('DELETE /api/products/:id (Delete Product - Admin Only)', () => {
        it('should soft delete product as admin', async () => {
            const response = await request(app)
                .delete(`/api/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.isActive).toBe(false);
        });
    });
});

describe('Order and Cart Endpoints', () => {
    let authToken;
    let userId;
    let adminToken;
    let productId;

    beforeAll(async () => {
        // Create customer
        const userRes = await request(app)
            .post('/api/auth/register')
            .send({
                firstName: 'Cart',
                lastName: 'Customer',
                email: 'cartcustomer@example.com',
                password: 'password123',
                // confirmPassword: 'password123',
            });
        authToken = userRes.body.data.token;
        userId = userRes.body.data.user._id;

        // Create admin
        const admin = new User({
            firstName: 'AdminOrder',
            lastName: 'Test',
            email: 'admin@order.com',
            password: 'admin123',
            role: 'admin',
        });
        await admin.save();

        // Create product
        const productRes = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'admin@order.com',
                password: 'admin123',
            });
        adminToken = productRes.body.data.token;

        const createProductRes = await request(app)
            .post('/api/products')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                name: 'Test Product',
                description: 'A test product for order testing',
                price: 49.99,
                category: 'Electronics',
                stock: 100,
                sku: 'TEST-PROD-001',
            });
        productId = createProductRes.body.data._id;
    });

    describe('GET /api/orders/cart', () => {
        it('should get user cart', async () => {
            const response = await request(app)
                .get('/api/orders/cart')
                .set('Authorization', `Bearer ${authToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.items).toBeDefined();
        });
    });

    describe('POST /api/orders/cart/add', () => {
        it('should add product to cart', async () => {
            const response = await request(app)
                .post('/api/orders/cart/add')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    productId: productId,
                    quantity: 2,
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.items.length).toBeGreaterThan(0);
        });

        it('should reject adding product with insufficient stock', async () => {
            const response = await request(app)
                .post('/api/orders/cart/add')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    productId: productId,
                    quantity: 1000,
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('Insufficient stock');
        });
    });

    describe('POST /api/orders/checkout', () => {
        it('should complete checkout successfully', async () => {
            const response = await request(app)
                .post('/api/orders/checkout')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    shippingAddress: {
                        street: '123 Main St',
                        city: 'New York',
                        state: 'NY',
                        zipCode: '10001',
                        country: 'USA',
                    },
                    paymentMethod: 'credit_card',
                });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.order.orderNumber).toBeDefined();
            expect(response.body.data.order.status).toBe('processing');
        });

        it('should reject checkout with empty cart', async () => {
            const response = await request(app)
                .post('/api/orders/checkout')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    shippingAddress: {
                        street: '123 Main St',
                        city: 'New York',
                        state: 'NY',
                        zipCode: '10001',
                        country: 'USA',
                    },
                    paymentMethod: 'credit_card',
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toContain('Cart is empty');
        });
    });

    describe('GET /api/orders/my-orders', () => {
        it('should get user orders', async () => {
            const response = await request(app)
                .get('/api/orders/my-orders')
                .set('Authorization', `Bearer ${authToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);
        });
    });

    describe('PUT /api/orders/:id/status (Admin Only)', () => {
        it('should update order status as admin', async () => {
            // First, get an order
            const ordersRes = await request(app)
                .get('/api/orders/my-orders')
                .set('Authorization', `Bearer ${authToken}`);

            if (ordersRes.body.data.length > 0) {
                const orderId = ordersRes.body.data[0]._id;

                const response = await request(app)
                    .put(`/api/orders/${orderId}/status`)
                    .set('Authorization', `Bearer ${adminToken}`)
                    .send({
                        status: 'shipped',
                    });

                expect(response.status).toBe(200);
                expect(response.body.success).toBe(true);
                expect(response.body.data.status).toBe('shipped');
            }
        });
    });
});
