# 🔧 Installation & Setup Guide

Complete step-by-step guide to set up the E-Commerce API backend.

## Prerequisites

Before you begin, ensure you have:

### Required
- ✅ **Node.js** v14 or higher (Download: https://nodejs.org/)
- ✅ **npm** v6 or higher (comes with Node.js)
- ✅ **MongoDB** v4.4 or higher (Local or Cloud)
- ✅ **Git** (Optional, for version control)

### Recommended
- 📦 **Postman** (for testing APIs)
- 💻 **VS Code** (code editor)
- 📱 **Git Bash** (for Windows users)

## Verify Prerequisites

Check if you have Node.js and npm installed:

```bash
node --version
# Output: v16.x.x or higher

npm --version
# Output: 8.x.x or higher
```

## Installation Steps

### Step 1: Navigate to Project Directory

```bash
cd c:\Users\DELL\Downloads\e-back
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages listed in `package.json`:
- express.js (web framework)
- mongoose (MongoDB ODM)
- jsonwebtoken (JWT authentication)
- bcrypt (password hashing)
- joi (input validation)
- helmet (security headers)
- cors (cross-origin support)
- dotenv (environment variables)
- jest (testing framework)
- and more...

**Expected time**: 2-5 minutes depending on internet speed

**Successful output** should end with:
```
added X packages in Xs
```

### Step 3: Verify Installation

Check if node_modules directory was created:

```bash
dir node_modules
```

Or on Mac/Linux:
```bash
ls node_modules
```

## Configuration

### MongoDB Setup

Choose one option below:

#### Option A: Local MongoDB (Recommended for Development)

**Windows:**
1. Download MongoDB Community from https://www.mongodb.com/try/download/community
2. Run installer and follow prompts
3. MongoDB will run as Windows Service
4. Verify it's running:
```bash
mongo
# Should connect successfully
```

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

#### Option B: MongoDB Atlas (Cloud - Recommended for Production)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster
4. Get connection string (looks like: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`)
5. Update `MONGODB_URI` in `.env` file

### Environment Configuration

The `.env` file is already created with default values. Review and update if needed:

```bash
# Check current .env file
cat .env
```

**Default values:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
BCRYPT_ROUNDS=10
CORS_ORIGIN=http://localhost:3000
```

### For Production Environment

Update these values in `.env`:

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce
JWT_SECRET=<generate-new-random-key>
JWT_REFRESH_SECRET=<generate-new-random-key>
CORS_ORIGIN=https://your-frontend-domain.com
```

Generate secure keys:
```bash
openssl rand -base64 32
```

## Starting the Server

### Development Mode (With Auto-Reload)

```bash
npm run dev
```

This uses `nodemon` to automatically restart the server when you make changes.

Expected output:
```
╔════════════════════════════════════════╗
║  🚀 E-Commerce API Server Running      ║
║  Port: 5000                            ║
║  Environment: development              ║
╚════════════════════════════════════════╝
```

### Production Mode

```bash
npm start
```

This runs the server without auto-reload (suitable for production).

### Verify Server is Running

Open new terminal/command prompt:

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-11-17T..."
}
```

Or open browser and visit: `http://localhost:5000/health`

## Running Tests

```bash
npm test
```

This runs the Jest test suite with 50+ test cases.

Expected output:
```
PASS  tests/api.test.js
  Authentication Endpoints
    POST /api/auth/register
      ✓ should register a new customer user
      ✓ should reject duplicate email
      ...
  Product Endpoints
    POST /api/products (Create Product - Admin Only)
      ✓ should create a product as admin
      ...
  Order and Cart Endpoints
    ...

Test Suites: 1 passed, 1 total
Tests:       50 passed, 50 total
```

## Testing the API

### Option 1: Using Postman (Recommended)

1. Install Postman from https://www.postman.com/downloads/
2. Open Postman
3. Click "Import"
4. Select `E-Commerce-API.postman_collection.json`
5. Set environment variable `baseUrl` to `http://localhost:5000`
6. Start testing endpoints

### Option 2: Using cURL

**Test registration:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"firstName\": \"John\",
    \"lastName\": \"Doe\",
    \"email\": \"john@example.com\",
    \"password\": \"password123\",
    \"confirmPassword\": \"password123\"
  }"
```

**Save the token** from response, then use it:

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Option 3: VS Code REST Client

Install "REST Client" extension in VS Code, then create `.http` file:

```http
### Register
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}

### Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Click "Send Request" above each endpoint.

## First API Calls

### 1. Create Admin User

First, create an admin account. You can do this via MongoDB directly or create a customer and manually update the role.

**Via MongoDB:**
```bash
mongosh
use ecommerce
db.users.insertOne({
  firstName: "Admin",
  lastName: "User",
  email: "admin@example.com",
  password: "admin123",  // Will be hashed before use
  role: "admin",
  isActive: true,
  createdAt: new Date()
})
```

### 2. Login as Admin

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"admin@example.com\", \"password\": \"admin123\"}"
```

**Save the token** as `ADMIN_TOKEN`

### 3. Create a Product

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d "{
    \"name\": \"Sample Laptop\",
    \"description\": \"High-performance laptop with 16GB RAM\",
    \"price\": 999.99,
    \"category\": \"Electronics\",
    \"stock\": 50,
    \"sku\": \"LAPTOP-001\"
  }"
```

### 4. Register as Customer

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"firstName\": \"John\",
    \"lastName\": \"Doe\",
    \"email\": \"john@example.com\",
    \"password\": \"password123\",
    \"confirmPassword\": \"password123\"
  }"
```

**Save the token** as `CUSTOMER_TOKEN`

### 5. Add Product to Cart

```bash
curl -X POST http://localhost:5000/api/orders/cart/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CUSTOMER_TOKEN" \
  -d "{
    \"productId\": \"PRODUCT_ID_FROM_STEP_3\",
    \"quantity\": 2
  }"
```

### 6. Checkout

```bash
curl -X POST http://localhost:5000/api/orders/checkout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CUSTOMER_TOKEN" \
  -d "{
    \"shippingAddress\": {
      \"street\": \"123 Main St\",
      \"city\": \"New York\",
      \"state\": \"NY\",
      \"zipCode\": \"10001\",
      \"country\": \"USA\"
    },
    \"paymentMethod\": \"credit_card\"
  }"
```

## Project Structure

After installation, your project should look like this:

```
e-back/
├── node_modules/          # Dependencies (do not edit)
├── app.js                 # Main server file
├── package.json           # Project metadata
├── package-lock.json      # Lock file (do not edit)
├── .env                   # Configuration
├── .gitignore
├── jest.config.js
│
├── config/
│   └── db.js
├── models/
│   ├── User.js
│   ├── Product.js
│   ├── Order.js
│   ├── OrderItem.js
│   └── Cart.js
├── controllers/
│   ├── authController.js
│   ├── productController.js
│   └── orderController.js
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   └── orderRoutes.js
├── middleware/
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── errorHandler.js
├── utils/
│   ├── tokenUtils.js
│   └── validators.js
├── tests/
│   └── api.test.js
│
└── Documentation/
    ├── README.md
    ├── QUICK_START.md
    ├── DEPLOYMENT.md
    ├── API_SPECIFICATION.md
    ├── PROJECT_SUMMARY.md
    ├── SETUP.md (this file)
    └── E-Commerce-API.postman_collection.json
```

## Troubleshooting

### MongoDB Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:**
- Ensure MongoDB is running
- Check if you're using local MongoDB and it's started
- Verify connection string in `.env`
- Try connecting with mongosh: `mongosh mongodb://localhost:27017`

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solutions:**
1. Change PORT in `.env`:
   ```env
   PORT=5001
   ```

2. Or kill process using port 5000:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # Mac/Linux
   lsof -i :5000
   kill -9 <PID>
   ```

### npm install Fails

```
npm ERR! code ERESOLVE
```

**Solution:**
```bash
npm install --force
# or
npm install --legacy-peer-deps
```

### Tests Fail

```
Tests:       X passed, Y failed
```

**Causes:**
- MongoDB not running
- Wrong connection string in `.env`
- Port already in use
- Incomplete installation

**Solutions:**
1. Start MongoDB
2. Check `.env` configuration
3. Clear node_modules and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### JWT Errors

```
Invalid token / Token expired
```

**Solution:**
- Make sure you're using the token from the login/register response
- Include `Bearer` prefix: `Authorization: Bearer <token>`
- Check if token has expired (default 7 days)

## System Requirements

| Component | Minimum | Recommended |
|-----------|---------|------------|
| Node.js | v14 | v16+ LTS |
| npm | v6 | v8+ |
| RAM | 512 MB | 2 GB |
| Disk | 1 GB | 5 GB |
| MongoDB | v4.4 | v5.0+ |

## Common Commands

```bash
# Start server (development)
npm run dev

# Start server (production)
npm start

# Run tests
npm test

# Install packages
npm install

# Install specific package
npm install package-name

# Update packages
npm update

# Remove package
npm uninstall package-name

# View installed packages
npm list
```

## Environment Variables Reference

```env
# Server Configuration
PORT=5000                                    # Server port
NODE_ENV=development|production              # Environment mode

# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce  # Local MongoDB
# or
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ecommerce  # MongoDB Atlas

# JWT Settings
JWT_SECRET=random_secret_key                 # Access token secret
JWT_EXPIRE=7d                                # Access token expiry
JWT_REFRESH_SECRET=random_refresh_secret     # Refresh token secret
JWT_REFRESH_EXPIRE=30d                       # Refresh token expiry

# Security
BCRYPT_ROUNDS=10                             # Password hash rounds

# CORS
CORS_ORIGIN=http://localhost:3000           # Allowed frontend origin

# Pagination
DEFAULT_PAGE_SIZE=10                         # Default items per page
MAX_PAGE_SIZE=100                            # Maximum items per page
```

## Next Steps

1. ✅ **Complete installation** - Follow steps above
2. ✅ **Start MongoDB** - Required for API
3. ✅ **Start server** - `npm run dev`
4. ✅ **Test endpoints** - Use Postman or cURL
5. ✅ **Read documentation** - Start with README.md
6. ✅ **Explore code** - Review models, controllers, routes
7. ✅ **Run tests** - `npm test` to see examples
8. ✅ **Deploy** - Follow DEPLOYMENT.md when ready

## Support Resources

- 📖 **README.md** - Complete API documentation
- 🚀 **QUICK_START.md** - Quick setup guide
- 📋 **API_SPECIFICATION.md** - Detailed API specs
- 🚢 **DEPLOYMENT.md** - Production deployment
- 📝 **PROJECT_SUMMARY.md** - Project overview
- 🧪 **tests/api.test.js** - Example usage of all endpoints
- 📮 **E-Commerce-API.postman_collection.json** - Postman collection

## Verify Installation Success

Run this checklist:

- [ ] `npm install` completed without errors
- [ ] `npm test` shows 50+ passing tests
- [ ] Server starts with `npm run dev`
- [ ] `curl http://localhost:5000/health` returns success
- [ ] MongoDB connection successful
- [ ] Can register a new user
- [ ] Can login successfully
- [ ] Can create a product (as admin)
- [ ] Can browse products
- [ ] Can add to cart and checkout

If all checks pass, your installation is complete! 🎉

## Getting Help

If you encounter issues:

1. Check this SETUP.md file
2. Review QUICK_START.md
3. Check error logs in terminal
4. Verify MongoDB is running
5. Check `.env` configuration
6. Review test cases in `tests/api.test.js`
7. Check API_SPECIFICATION.md for endpoint details

---

**Happy Coding! 🚀**
