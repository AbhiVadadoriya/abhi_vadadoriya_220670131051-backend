# E-Commerce API Documentation

A secure, production-ready E-Commerce backend API built with Node.js, Express.js, and MongoDB following MVC architecture.

## 🚀 Features

- **JWT Authentication**: Secure user authentication with JWT tokens and role-based access control
- **Product Management**: Full CRUD operations with advanced filtering, sorting, and pagination
- **Shopping Cart**: Add, update, and remove products from cart
- **Order Management**: Complete checkout process with order tracking
- **Admin Dashboard**: Manage users, products, and orders
- **Input Validation**: Server-side validation with Joi
- **Security**: Helmet.js for HTTP headers, bcrypt for password hashing, rate limiting
- **Error Handling**: Centralized error handling middleware
- **Testing**: Comprehensive Jest test suite

## 📋 Requirements

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🔧 Installation

1. **Clone the repository**
   ```bash
   cd e-back
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file** (already provided)
   ```bash
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/ecommerce
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   JWT_EXPIRE=7d
   BCRYPT_ROUNDS=10
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Start MongoDB**
   ```bash
   mongod
   ```

5. **Run the server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

## 📂 Project Structure

```
e-back/
├── app.js                 # Main application file
├── package.json          # Project dependencies
├── .env                  # Environment variables
├── jest.config.js        # Jest configuration
│
├── config/
│   └── db.js            # MongoDB connection
│
├── models/
│   ├── User.js          # User schema with authentication
│   ├── Product.js       # Product schema
│   ├── Order.js         # Order schema
│   ├── OrderItem.js     # Order items schema
│   └── Cart.js          # Shopping cart schema
│
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── productController.js # Product management logic
│   └── orderController.js   # Order & cart logic
│
├── routes/
│   ├── authRoutes.js        # Authentication endpoints
│   ├── productRoutes.js     # Product endpoints
│   └── orderRoutes.js       # Order/Cart endpoints
│
├── middleware/
│   ├── authMiddleware.js    # JWT verification
│   ├── roleMiddleware.js    # Role-based access control
│   └── errorHandler.js      # Global error handling
│
├── utils/
│   ├── tokenUtils.js        # JWT token generation
│   └── validators.js        # Input validation schemas
│
└── tests/
    └── api.test.js          # Comprehensive API tests
```

## 🔐 Authentication

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "...",
      "firstName": "John",
      "email": "john@example.com",
      "role": "customer"
    },
    "token": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}
```

### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "firstName": "Jonathan",
  "phone": "1234567890",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  }
}
```

## 📦 Product Management

### Create Product (Admin Only)
```http
POST /api/products
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Laptop",
  "description": "High-performance laptop with 16GB RAM",
  "price": 999.99,
  "discountPrice": 899.99,
  "category": "Electronics",
  "stock": 50,
  "sku": "LAPTOP-001",
  "images": ["url1", "url2"]
}
```

**Categories:** Electronics, Clothing, Books, Home, Sports, Other

### Get All Products
```http
GET /api/products
```

**Query Parameters:**
- `page` (default: 1) - Page number
- `pageSize` (default: 10) - Items per page
- `sortBy` (default: price) - Sort field: price, rating, createdAt, name
- `sortOrder` (default: desc) - asc or desc
- `category` - Filter by category
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter
- `search` - Text search in name and description

**Example:**
```http
GET /api/products?page=1&pageSize=10&sortBy=price&sortOrder=desc&category=Electronics&minPrice=100&maxPrice=1000
```

### Get Single Product
```http
GET /api/products/{productId}
```

### Update Product (Admin Only)
```http
PUT /api/products/{productId}
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Updated Laptop",
  "price": 1099.99
}
```

### Delete Product (Admin Only - Soft Delete)
```http
DELETE /api/products/{productId}
Authorization: Bearer {admin_token}
```

### Product Statistics (Admin Only)
```http
GET /api/products/stats
Authorization: Bearer {admin_token}
```

## 🛒 Shopping Cart

### Get Cart
```http
GET /api/orders/cart
Authorization: Bearer {token}
```

### Add to Cart
```http
POST /api/orders/cart/add
Authorization: Bearer {token}
Content-Type: application/json

{
  "productId": "...",
  "quantity": 2
}
```

### Update Cart Item
```http
PUT /api/orders/cart/update
Authorization: Bearer {token}
Content-Type: application/json

{
  "productId": "...",
  "quantity": 5
}
```

### Remove from Cart
```http
DELETE /api/orders/cart/{productId}
Authorization: Bearer {token}
```

### Clear Cart
```http
DELETE /api/orders/cart
Authorization: Bearer {token}
```

## 💳 Checkout & Orders

### Checkout
```http
POST /api/orders/checkout
Authorization: Bearer {token}
Content-Type: application/json

{
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "credit_card"
}
```

**Payment Methods:** credit_card, debit_card, paypal, bank_transfer

**Response:**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "order": {
      "_id": "...",
      "orderNumber": "ORD-1234567890-1",
      "status": "processing",
      "totalAmount": 1099.90,
      "items": [...],
      "paymentStatus": "completed"
    },
    "totalAmount": 1099.90
  }
}
```

### Get User Orders
```http
GET /api/orders/my-orders?page=1&pageSize=10
Authorization: Bearer {token}
```

### Get Single Order
```http
GET /api/orders/{orderId}
Authorization: Bearer {token}
```

### Get All Orders (Admin Only)
```http
GET /api/orders?page=1&pageSize=10&status=processing
Authorization: Bearer {admin_token}
```

**Status Filter:** pending, processing, shipped, delivered, cancelled

### Update Order Status (Admin Only)
```http
PUT /api/orders/{orderId}/status
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "status": "shipped"
}
```

## 👥 User Management (Admin Only)

### Get All Users
```http
GET /api/auth/users?page=1&pageSize=10
Authorization: Bearer {admin_token}
```

## 🧪 Testing

Run the comprehensive test suite:

```bash
npm test
```

The test suite includes:
- User authentication (register, login, profile)
- Product CRUD operations
- Filtering and sorting
- Pagination
- Shopping cart operations
- Checkout process
- Order management
- Role-based access control
- Input validation
- Error handling

## 🔒 Security Features

1. **JWT Authentication**: Secure token-based authentication
2. **Password Hashing**: Bcrypt with salt rounds
3. **Role-Based Access Control**: Admin and customer roles
4. **Input Validation**: Joi schema validation
5. **HTTP Security Headers**: Helmet.js
6. **Rate Limiting**: Request rate limiting to prevent abuse
7. **CORS**: Configurable cross-origin resource sharing
8. **Centralized Error Handling**: Safe error messages

## 📊 Database Schemas

### User Schema
- firstName (String, required)
- lastName (String, required)
- email (String, required, unique)
- password (String, required, hashed)
- phone (String)
- address (Object with street, city, state, zipCode, country)
- role (Enum: customer, admin)
- isActive (Boolean, default: true)
- timestamps

### Product Schema
- name (String, required)
- description (String, required)
- price (Number, required)
- discountPrice (Number)
- category (Enum)
- stock (Number, required)
- sku (String, required, unique)
- rating (Number)
- totalReviews (Number)
- images (Array)
- isActive (Boolean, default: true)
- createdBy (Reference to User)
- timestamps

### Order Schema
- orderNumber (String, unique)
- customer (Reference to User)
- items (Array of OrderItem references)
- shippingAddress (Object)
- subtotal (Number)
- tax (Number)
- shippingCost (Number)
- totalAmount (Number)
- status (Enum: pending, processing, shipped, delivered, cancelled)
- paymentMethod (Enum)
- paymentStatus (Enum: pending, completed, failed, refunded)
- timestamps

### Cart Schema
- customer (Reference to User, unique)
- items (Array of {product, quantity})
- timestamps

## 🚨 Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Additional error details (if available)"
}
```

Common HTTP status codes:
- `200 OK` - Successful request
- `201 Created` - Resource created
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing/invalid authentication
- `403 Forbidden` - Access denied
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

## 📝 Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce
MONGODB_URI_PROD=mongodb+srv://user:pass@cluster.mongodb.net/ecommerce
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRE=30d
BCRYPT_ROUNDS=10
CORS_ORIGIN=http://localhost:3000
DEFAULT_PAGE_SIZE=10
MAX_PAGE_SIZE=100
```

## 🎯 API Workflow Example

### Complete E-Commerce Flow

1. **User Registration**
   ```bash
   POST /api/auth/register
   ```

2. **Browse Products**
   ```bash
   GET /api/products?category=Electronics&sortBy=price&sortOrder=asc
   ```

3. **View Product Details**
   ```bash
   GET /api/products/{productId}
   ```

4. **Add to Cart**
   ```bash
   POST /api/orders/cart/add
   ```

5. **View Cart**
   ```bash
   GET /api/orders/cart
   ```

6. **Checkout**
   ```bash
   POST /api/orders/checkout
   ```

7. **View Orders**
   ```bash
   GET /api/orders/my-orders
   ```

## 📞 Support

For issues or questions, please create an issue in the repository.

## 📄 License

MIT License
