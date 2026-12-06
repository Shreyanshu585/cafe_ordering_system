# Cafe Ordering System

A QR Code-Based Cafe Ordering System built using Java Spring Boot Microservices and React.

Customers can scan a QR code placed on their table, browse the menu, place orders, make payments and track their orders directly from their phones. The cafe owner can manage orders, menu items, tables, payments and customers through an admin dashboard.

## 🚀 Technologies Used

**Backend**
- Java 17
- Spring Boot & Microservices
- Spring Security & JWT Authentication
- Spring Cloud Gateway
- Netflix Eureka
- Spring Data JPA
- MySQL
- RabbitMQ
- ZXing (QR Code Generation)

**Frontend**
- React.js
- Vite
- Tailwind CSS
- React Router
- Axios

## 🏗️ Backend Microservices

| Service | Port |
|---|---:|
| Eureka Server | 8761 |
| Gateway Service | 8030 |
| Auth Service | 8031 |
| Category Service | 8032 |
| Product Service | 8033 |
| Cart Service | 8034 |
| Order Service | 8035 |
| Payment Service | 8036 |
| Menu Service | 8037 |
| Table Service | 8038 |
| Notification Service | 8039 |
| Review Service | 8040 |
| Analytics Service | 8041 |

Each service has its own MySQL database. The API Gateway handles frontend requests, while RabbitMQ is used for asynchronous order notifications.

## ✨ Customer Features

- Scan table QR codes to start a table session.
- Sign up and log in securely.
- Browse menu items and add products to the cart.
- Place orders and choose cash or online payment.
- Track order status in real time.
- View order history.
- Receive order notifications.
- Submit ratings and reviews.

## 👨‍💻 Admin Features

- Dashboard with revenue, orders and customer statistics.
- Accept, reject and manage customer orders.
- Update order status.
- Manage products and categories.
- Create and manage cafe tables.
- Generate, download and print table QR codes.
- Confirm cash payments.
- Close table sessions.
- View payments, customers and reviews.
- Access analytics and order notifications.

## 🔄 Order Workflow

1. Customer scans the table QR code.
2. Customer signs in or registers.
3. Customer browses the menu and adds items to the cart.
4. Customer places an order.
5. Customer selects cash or online payment.
6. Admin manages and processes the order.
7. Customer tracks the order until it is ready.
8. Payment is completed and the table session is closed.

## ⚙️ How to Run the Project

### Prerequisites

- Java 17
- Maven
- Node.js and npm
- MySQL
- RabbitMQ

### 1. Start MySQL and RabbitMQ

Make sure both services are running.

### 2. Start Backend Services

Start the services in this order:

1. Eureka Server
2. Auth, Category, Product, Cart, Order, Payment, Menu, Table, Notification, Review and Analytics services.
3. Gateway Service

Make sure the database configurations and application settings are correct.

### 3. Start Frontend

Open a terminal inside the `Frontend` folder:

```bash
npm install
npm run dev
```

### 4. Open the Application

Visit:

http://localhost:5173

## 🔐 Important Business Rules

- Cash payments remain pending until confirmed by the admin.
- Online payment success is verified by the backend, not the frontend.
- The backend manages table-session assignment.
- A table already occupied by another customer cannot start a new session.
- Browser push notifications and email notifications are not implemented yet.

## 📁 Project Structure

```text
Cafe-Ordering-System/
│
├── Backend/
│   ├── eureka-server/
│   ├── gateway-service/
│   ├── auth-service/
│   ├── category-service/
│   ├── product-service/
│   ├── cart-service/
│   ├── order-service/
│   ├── payment-service/
│   ├── menu-service/
│   ├── table-service/
│   ├── notification-service/
│   ├── review-service/
│   └── analytics-service/
│
├── Frontend/
│
└── README.md
```

## 👨‍💻 Author

**Shreyanshu Shendre**

- GitHub: [Shreyanshu585](https://github.com/Shreyanshu585)

---

*Built as a full-stack microservices project to simplify cafe ordering and management using QR code technology.*
