# 🥬 Local Farmer's Product Directory & Sales

![MERN Stack](https://img.shields.io/badge/MERN-Stack-green?style=for-the-badge)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge)
![AI Powered](https://img.shields.io/badge/AI-Powered-ff69b4?style=for-the-badge)

A modern, full-stack marketplace application connecting local farmers with customers for fresh produce sales. Built with the MERN stack and enhanced with AI for pricing, descriptions, and marketing assistance.

## ✨ Features

### 👤 User Roles
- **Customers**: Browse products, place orders, track delivery, and leave reviews.
- **Farmers**: List products, manage orders, track earnings, and get AI assistance.
- **Admins**: Manage users and verify farmer status for trusted sellers.

### 🚀 Key Functionalities
- **🤖 AI Integration**: Intelligent assistance for product descriptions, pricing strategies, and marketing content using **Groq API** (Llama-3.1 model).
- **🛒 Shopping Cart**: Persistent global cart system allowing users to add products from multiple farmers and manage quantities.
- **📅 Service Bookings**: Dedicated system for booking farm services (consultations, tours, labor) with a real-time availability calendar.
- **🔐 Secure Authentication**: JWT-based auth with Role-Based Access Control (RBAC).
- **📦 Order Management**: End-to-end flow from order placement to delivery tracking and farmer fulfillment.
- **🛡️ Farmer Verification**: Admin verification system with badges for trusted farmers.
- **🎫 Promotions System**: Create and manage discount codes and special offers.
- **⭐ Reviews & Ratings**: Customer feedback system for quality assurance.
- **🎨 Modern UI/UX**: Fresh, nature-inspired design with smooth animations (Framer Motion) and responsive layout.

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Framer Motion, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas (Mongoose ODM)
- **AI Service**: Groq API (Llama-3.1-8b-instant)

## 📂 Project Structure

```bash
├── backend/             # Express.js API
│   ├── models/          # Mongoose Schemas (User, Product, Order, Review, Promotion, Service, Booking)
│   ├── routes/          # API Routes (Auth, Products, Orders, Reviews, Promotions, Admin, AI, Services, Bookings)
│   ├── middleware/      # Authentication middleware (JWT & RBAC)
│   └── server.js        # Entry point
│
└── frontend/            # React + Vite App
    ├── src/
    │   ├── components/  # Reusable components (Navbar, ChatAssistant, ProductCard)
    │   ├── context/     # Global state Management (AuthContext, CartContext)
    │   ├── pages/       # Dashboard, Cart, Checkout, Services, ProductList, Orders, etc.
    │   └── ...
    └── ...
```

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB Atlas account (or local MongoDB instance)

### 1. Backend Setup
```bash
cd backend
npm install
# Create a .env file with:
# MONGO_URI=your_mongodb_connection_string
# JWT_SECRET=your_jwt_secret_key
# GROQ_API_KEY=your_groq_api_key
# PORT=5000
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Usage
- Open `http://localhost:5173`
- **Register** as a Customer or Farmer.
- **Farmers**: Go to Dashboard -> Create Product -> Use AI to write description/pricing -> Publish.
- **Customers**: Browse products -> Add to Cart -> Manage quantities -> Checkout.
- **Booking Services**: Navigate to "Services" -> Select a date -> Confirm booking.

## 📸 Features Overview

### 🥬 Product Management
- Farmers can list products with categories and manage inventory.
- Stock management and pricing control.
- Organic and seasonal indicators.

### 🛒 Shopping Cart & Checkout
- Persistent global cart (stored in `localStorage`).
- Direct checkout with delivery address and contact information collection.
- Automated stock deduction upon order placement.

### 📅 Service Bookings
- farmers can offer services like farm tours or expertise.
- Interactive booking modal with date selection.
- tracking of upcoming bookings for both providers and customers.

### 🤖 AI-Powered Features
- **Product Descriptions**: Compelling copy highlighting freshness.
- **Pricing Suggestions**: Recommendations based on category and market trends.
- **Marketing Assistant**: Social media content generation.
- **General Chat**: 24/7 AI support for farming and marketplace queries.

## ✅ API Status & Endpoints

### 🔐 Authentication
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user/farmer | No |
| `POST` | `/api/auth/login` | Login user and get Token | No |
| `GET` | `/api/auth/me` | Get current user details | Yes |

### 🥬 Products
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Get all available products | No |
| `POST` | `/api/products` | Create a new product | Yes (Farmer) |
| `GET` | `/api/products/my-products` | Get your own products | Yes (Farmer) |
| `PUT` | `/api/products/:id` | Update a product | Yes (Owner) |

### 📦 Orders
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Place a new order | Yes |
| `GET` | `/api/orders/my-orders` | Get your order history | Yes |
| `GET` | `/api/orders/farmer-orders` | Get incoming orders | Yes (Farmer) |
| `PUT` | `/api/orders/:id/status` | Update order progress | Yes |

### 📅 Services & Bookings
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/services` | View all available farm services | No |
| `POST` | `/api/bookings` | Book a specific service | Yes |
| `GET` | `/api/bookings/my-bookings` | Customer booking history | Yes |
| `GET` | `/api/bookings/provider-bookings` | Farmer incoming bookings | Yes (Farmer) |

## 🤝 Contributing
Contributions are welcome! Please fork the repository and create a pull request.

## 📄 License
This project is open-source and available under the MIT License.
