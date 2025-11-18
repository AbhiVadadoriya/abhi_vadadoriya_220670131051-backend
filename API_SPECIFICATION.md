# 📖 API Specification

Complete technical specification for the E-Commerce API.

## API Overview

- **Base URL**: `http://localhost:5000/api`
- **API Version**: v1
- **Authentication**: JWT Bearer Token
- **Content-Type**: `application/json`
- **Response Format**: JSON

## Base Response Structure

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {...}
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Additional error details (optional)"
}
```

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid authentication |
| 403 | Forbidden - Access denied |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Duplicate resource |
| 500 | Internal Server Error |

## Authentication

### JWT Token Format
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Token Claims
```json
{
  "id": "user_id",
  "email": "user@example.com",
  "role": "customer|admin",
  "iat": 1234567890,
  "exp": 1234567890
}
```

---

## Authentication Endpoints

### POST /auth/register
Register a new user

**Request:**
```json
{
  "firstName": "string (2-50 chars, required)",
  "lastName": "string (2-50 chars, required)",
  "email": "string (valid email, required, unique)",
  "password": "string (6-50 chars, required)",
  "confirmPassword": "string (must match password, required)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "string",
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "role": "customer",
      "isActive": true,
      "createdAt": "ISO 8601"
    },
    "token": "string (JWT access token)",
    "refreshToken": "string (JWT refresh token)"
  }
}
```

**Error (400):**
- Email already registered
- Password mismatch
- Invalid email format
- Short password

---

### POST /auth/login
Login user and get tokens

**Request:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "token": "string",
    "refreshToken": "string"
  }
}
```

**Error (401):**
- Invalid credentials

---

### GET /auth/me
Get current authenticated user

**Headers:** `Authorization: Bearer {token}` 

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "string",
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string|null",
    "address": {
      "street": "string|null",
      "city": "string|null",
      "state": "string|null",
      "zipCode": "string|null",
      "country": "string|null"
    },
    "role": "customer|admin",
    "isActive": true,
    "createdAt": "ISO 8601"
  }
}
```

---

### PUT /auth/profile
Update user profile

**Headers:** `Authorization: Bearer {token}` 

**Request (all optional):**
```json
{
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "address": {
    "street": "string",
    "city": "string",
    "state": "string",
    "zipCode": "string",
    "country": "string"
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {...}
}
```

---

### GET /auth/users
Get all users (Admin Only)

**Headers:** 
- `Authorization: Bearer {admin_token}` 

**Query Parameters:**
```
page=1 (integer, default: 1)
pageSize=10 (integer, default: 10, max: 100)
```

**Response (200):**
```json
{
  "success": true,
  "data": [{...}, {...}],
  "pagination": {
    "currentPage": 1,
    "pageSize": 10,
    "totalUsers": 50,
    "totalPages": 5
  }
}
```

---

## Product Endpoints

### GET /products
Get all products with filtering, sorting, pagination

**Headers:** None

**Query Parameters:**
```
page=1 (integer)
pageSize=10 (integer, max: 100)
sortBy=price (string: price|rating|createdAt|name)
sortOrder=desc (string: asc|desc)
category=Electronics (string: Electronics|Clothing|Books|Home|Sports|Other)
minPrice=0 (number)
maxPrice=1000 (number)
search=laptop (string, searches name and description)
```

**Examples:**
```
GET /products
GET /products?page=1&pageSize=20
GET /products?category=Electronics&sortBy=price&sortOrder=asc
GET /products?minPrice=100&maxPrice=500
GET /products?search=laptop
GET /products?category=Electronics&minPrice=500&maxPrice=1500&sortBy=rating&sortOrder=desc
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "string",
      "name": "string",
      "description": "string",
      "price": "number",
      "discountPrice": "number|null",
      "category": "string",
      "stock": "number",
      "sku": "string",
      "rating": "number (0-5)",
      "totalReviews": "number",
      "images": ["string"],
      "isActive": true,
      "createdBy": {
        "_id": "string",
        "firstName": "string",
        "lastName": "string",
        "email": "string"
      },
      "createdAt": "ISO 8601"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 10,
    "totalProducts": 50,
    "totalPages": 5
  }
}
```

---

### GET /products/:id
Get single product

**Response (200):**
```json
{
  "success": true,
  "data": {...}
}
```

**Error (404):** Product not found

---

### POST /products
Create product (Admin Only)

**Headers:** 
- `Authorization: Bearer {admin_token}` 

**Request:**
```json
{
  "name": "string (3-100 chars, required)",
  "description": "string (min 10 chars, required)",
  "price": "number (positive, required)",
  "discountPrice": "number (positive, optional)",
  "category": "string (required, enum: Electronics|Clothing|Books|Home|Sports|Other)",
  "stock": "number (non-negative, required)",
  "sku": "string (unique, required)",
  "images": ["string (URLs, optional)"]
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {...}
}
```

**Error (400):**
- SKU already exists
- Invalid category
- Validation errors

---

### PUT /products/:id
Update product (Admin Only)

**Headers:** 
- `Authorization: Bearer {admin_token}` 

**Request:** Same as POST (all fields optional)

**Response (200):**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {...}
}
```

---

### DELETE /products/:id
Delete product - Soft delete (Admin Only)

**Headers:** 
- `Authorization: Bearer {admin_token}` 

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully",
  "data": {
    "isActive": false,
    ...
  }
}
```

---

### GET /products/stats
Product statistics by category (Admin Only)

**Headers:** 
- `Authorization: Bearer {admin_token}` 

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "Electronics",
      "count": 25,
      "avgPrice": 599.99,
      "minPrice": 99.99,
      "maxPrice": 1299.99
    },
    {
      "_id": "Clothing",
      "count": 15,
      "avgPrice": 49.99,
      "minPrice": 19.99,
      "maxPrice": 129.99
    }
  ]
}
```

---

## Shopping Cart Endpoints

### GET /orders/cart
Get user's cart

**Headers:** `Authorization: Bearer {token}` 

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "string",
    "customer": "string (user ID)",
    "items": [
      {
        "product": {...},
        "quantity": 2
      }
    ],
    "createdAt": "ISO 8601",
    "updatedAt": "ISO 8601"
  }
}
```

---

### POST /orders/cart/add
Add product to cart

**Headers:** `Authorization: Bearer {token}` 

**Request:**
```json
{
  "productId": "string (ObjectId, required)",
  "quantity": "number (positive, default: 1, required)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product added to cart",
  "data": {...}
}
```

**Error (400):**
- Invalid product ID
- Product not found
- Insufficient stock

---

### PUT /orders/cart/update
Update cart item quantity

**Headers:** `Authorization: Bearer {token}` 

**Request:**
```json
{
  "productId": "string (required)",
  "quantity": "number (positive, required)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Cart updated",
  "data": {...}
}
```

---

### DELETE /orders/cart/:productId
Remove item from cart

**Headers:** `Authorization: Bearer {token}` 

**Response (200):**
```json
{
  "success": true,
  "message": "Product removed from cart",
  "data": {...}
}
```

---

### DELETE /orders/cart
Clear entire cart

**Headers:** `Authorization: Bearer {token}` 

**Response (200):**
```json
{
  "success": true,
  "message": "Cart cleared",
  "data": {...}
}
```

---

## Order Endpoints

### POST /orders/checkout
Create order from cart

**Headers:** `Authorization: Bearer {token}` 

**Request:**
```json
{
  "shippingAddress": {
    "street": "string (required)",
    "city": "string (required)",
    "state": "string (required)",
    "zipCode": "string (required)",
    "country": "string (required)"
  },
  "paymentMethod": "string (required, enum: credit_card|debit_card|paypal|bank_transfer)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "order": {
      "_id": "string",
      "orderNumber": "string (e.g., ORD-1234567890-1)",
      "customer": "string",
      "items": ["string (OrderItem IDs)"],
      "shippingAddress": {...},
      "subtotal": 99.99,
      "tax": 10.00,
      "shippingCost": 10.00,
      "totalAmount": 119.99,
      "status": "processing",
      "paymentMethod": "credit_card",
      "paymentStatus": "completed",
      "createdAt": "ISO 8601"
    },
    "totalAmount": 119.99
  }
}
```

**Error (400):**
- Cart is empty
- Insufficient stock
- Validation errors

---

### GET /orders/my-orders
Get user's orders

**Headers:** `Authorization: Bearer {token}` 

**Query Parameters:**
```
page=1 (integer)
pageSize=10 (integer)
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "string",
      "orderNumber": "string",
      "customer": {...},
      "items": [...],
      "totalAmount": 119.99,
      "status": "processing",
      "paymentStatus": "completed",
      "createdAt": "ISO 8601"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 10,
    "totalOrders": 5,
    "totalPages": 1
  }
}
```

---

### GET /orders/:id
Get single order

**Headers:** `Authorization: Bearer {token}` 

**Note:** Users can only see their own orders. Admins can see all.

**Response (200):**
```json
{
  "success": true,
  "data": {...}
}
```

**Error (403):** Access denied

---

### GET /orders
Get all orders (Admin Only)

**Headers:** 
- `Authorization: Bearer {admin_token}` 

**Query Parameters:**
```
page=1 (integer)
pageSize=10 (integer)
status=processing (string: pending|processing|shipped|delivered|cancelled)
```

**Response (200):**
```json
{
  "success": true,
  "data": [...],
  "pagination": {...}
}
```

---

### PUT /orders/:id/status
Update order status (Admin Only)

**Headers:** 
- `Authorization: Bearer {admin_token}` 

**Request:**
```json
{
  "status": "string (enum: pending|processing|shipped|delivered|cancelled)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Order status updated",
  "data": {...}
}
```

---

## Data Models

### User Document
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String,
  password: String, // hashed
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  role: String, // "customer" | "admin"
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Product Document
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  price: Number,
  discountPrice: Number,
  category: String,
  stock: Number,
  sku: String,
  rating: Number,
  totalReviews: Number,
  images: [String],
  isActive: Boolean,
  createdBy: ObjectId, // ref: User
  createdAt: Date,
  updatedAt: Date
}
```

### Order Document
```javascript
{
  _id: ObjectId,
  orderNumber: String,
  customer: ObjectId, // ref: User
  items: [ObjectId], // ref: OrderItem
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  subtotal: Number,
  tax: Number,
  shippingCost: Number,
  totalAmount: Number,
  status: String, // pending|processing|shipped|delivered|cancelled
  paymentMethod: String, // credit_card|debit_card|paypal|bank_transfer
  paymentStatus: String, // pending|completed|failed|refunded
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### OrderItem Document
```javascript
{
  _id: ObjectId,
  product: ObjectId, // ref: Product
  quantity: Number,
  price: Number,
  subtotal: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Cart Document
```javascript
{
  _id: ObjectId,
  customer: ObjectId, // ref: User (unique)
  items: [
    {
      product: ObjectId, // ref: Product
      quantity: Number
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

---

## Validation Rules

### User
- firstName: min 2, max 50 chars
- lastName: min 2, max 50 chars
- email: valid email format, unique
- password: min 6, max 50 chars

### Product
- name: min 3, max 100 chars
- description: min 10 chars
- price: positive number
- category: one of [Electronics, Clothing, Books, Home, Sports, Other]
- stock: non-negative number
- sku: unique

### Order
- shippingAddress: all fields required
- paymentMethod: one of [credit_card, debit_card, paypal, bank_transfer]
- items: non-empty array

---

## Rate Limiting

- **Window**: 15 minutes
- **Limit**: 100 requests per IP
- **Response**: 429 Too Many Requests

---

## CORS Configuration

Configured origins: `http://localhost:3000` (default, configurable)

---

## Security Features

 JWT Authentication  
 Bcrypt Password Hashing  
 Role-Based Access Control  
 Input Validation (Joi)  
 SQL Injection Prevention (MongoDB)  
 Rate Limiting  
 CORS Protection  
 Helmet.js Headers  
 Centralized Error Handling  

---

## Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 400 | Invalid input | Validation failed |
| 401 | No token provided | Missing authentication |
| 401 | Invalid token | Malformed/expired JWT |
| 403 | Access denied | Insufficient permissions |
| 404 | Not found | Resource doesn't exist |
| 409 | Already exists | Duplicate entry (SKU, email) |
| 500 | Server error | Unexpected error |

---

## Pagination

### Query Parameters
- `page`: Current page (default: 1)
- `pageSize`: Items per page (default: 10, max: 100)

### Response Fields
```json
{
  "pagination": {
    "currentPage": 1,
    "pageSize": 10,
    "totalItems": 50,
    "totalPages": 5
  }
}
```

---

## Sorting

### Valid Sort Fields
- Products: `price`, `rating`, `createdAt`, `name`
- Orders: `createdAt`, `totalAmount`, `status`
- Users: `createdAt`, `email`

### Sort Order
- `asc` - Ascending
- `desc` - Descending (default)

---

## Example API Flows

### Complete Purchase Flow

1. **Register/Login**
   ```
   POST /auth/register
   POST /auth/login
   ```

2. **Browse Products**
   ```
   GET /products?category=Electronics&sortBy=price
   GET /products/:id
   ```

3. **Add to Cart**
   ```
   POST /orders/cart/add {productId, quantity}
   ```

4. **Checkout**
   ```
   POST /orders/checkout {shippingAddress, paymentMethod}
   ```

5. **View Orders**
   ```
   GET /orders/my-orders
   GET /orders/:id
   ```

### Admin Workflow

1. **Create Product**
   ```
   POST /products {name, description, price, ...}
   ```

2. **View Orders**
   ```
   GET /orders
   ```

3. **Update Order Status**
   ```
   PUT /orders/:id/status {status: "shipped"}
   ```

---

## Testing

Run the test suite:
```bash
npm test
```

Tests cover:
-  Authentication (register, login, profile)
-  Products (CRUD, filtering, sorting)
-  Cart operations
-  Checkout and orders
-  Admin operations
-  Authorization
-  Input validation

---

## Changelog

### v1.0.0
- Initial release
- JWT authentication
- Product management
- Shopping cart
- Orders
- Admin features
- Jest test suite

---

## Support

For API questions or issues, refer to:
- README.md - Full documentation
- QUICK_START.md - Getting started guide
- tests/api.test.js - Test examples
- E-Commerce-API.postman_collection.json - Postman collection
