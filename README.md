# Apex ERP + CRM - Full Stack Operations Portal

A production-quality Full Stack Mini ERP + CRM Operations Portal built with React 18, TypeScript, Vite, Node.js, Express, Prisma ORM, and PostgreSQL / SQLite.

![Portal Overview](https://img.shields.io/badge/Stack-React_18_%7C_Node.js_%7C_Prisma-indigo)
![Security](https://img.shields.io/badge/Auth-JWT_%2B_4--Tier_RBAC-emerald)
![Status](https://img.shields.io/badge/Build-Passing_Production_Ready-brightgreen)

---

## 🔑 Test User Credentials (RBAC Roles)

The database includes 4 pre-seeded test accounts for testing Role-Based Access Control:

| Role | Email Address | Password | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **👑 ADMIN** | `admin@erp.com` | `Admin@123456` | Full system access (Users, Customers, Products, Stock, Challans, Reports) |
| **💼 SALES** | `sales@erp.com` | `Sales@123456` | Customer CRM, Follow-up notes, Product catalog view, Create Sales Challans |
| **📦 WAREHOUSE**| `warehouse@erp.com` | `Warehouse@123456` | Product Catalog, Stock Inward/Outward Adjustments, Audit Logs, Confirm Challans |
| **💳 ACCOUNTS** | `accounts@erp.com` | `Accounts@123456` | Financial overview, Sales Challan verification, Inventory valuation reports |

> 💡 **Quick Login Tip**: The login screen features interactive quick-login buttons to test all 4 roles instantly!

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher

### 1. Backend Setup
```bash
cd backend
npm install
npx prisma db push
npm run prisma:seed
npm run dev
```
*Backend API will start at: `http://localhost:5000`*

### 2. Frontend Setup
Open a second terminal window:
```bash
cd frontend
npm install
npm run dev
```
*Frontend Portal will launch at: `http://localhost:3000`*

---

## ✨ Features Checklist

### 1. Authentication & Security
- [x] **JWT Authentication**: Secure Bearer Token authorization with automatic 7-day expiration.
- [x] **Role-Based Access Control (RBAC)**: 4 distinct roles (`ADMIN`, `SALES`, `WAREHOUSE`, `ACCOUNTS`).
- [x] **Route Protection**: Client-side & server-side route guards enforcing strict HTTP status code responses (401 Unauthorized, 403 Forbidden).

### 2. Customer CRM
- [x] **Customer CRUD**: Manage company accounts, primary contact details, email, phone, and delivery addresses.
- [x] **Pipeline Stages**: Filter by customer lifecycle status (`LEAD`, `PROSPECT`, `CUSTOMER`, `INACTIVE`).
- [x] **Follow-Up Notes Timeline**: Schedule targeted follow-up dates, add conversation logs, and toggle completion status.
- [x] **Search & Pagination**: Live text search across company name, contact, and email fields.

### 3. Product Catalog & Inventory
- [x] **Product Master**: Manage SKU codes, product names, categories, and unit pricing.
- [x] **Stock Management**: Record inward, outward, and audit stock adjustments with mandated reason logging.
- [x] **Immutable Stock Movement Log**: Complete ledger tracking every stock addition, deduction, or sales challan fulfillment.
- [x] **Low Stock Warnings**: Automated highlight indicators when product stock drops below `minStockThreshold`.

### 4. Sales Delivery Challans
- [x] **Auto Challan Numbering**: Auto-sequenced format (`CH-2026-0001`, `CH-2026-0002`).
- [x] **Multi-Item Line Builder**: Add multiple products with custom quantities and real-time subtotal calculation.
- [x] **Product Pricing Snapshot**: Line items lock historical SKU, product name, and unit price at time of order.
- [x] **Anti-Negative Stock Validation**: Rejects confirmation if requested quantity exceeds current in-stock inventory level.
- [x] **Stock Deduction & Restoration Flow**:
  - `DRAFT` ➔ `CONFIRMED`: Deducts stock inventory & logs movement (`type: CHALLAN`).
  - `CONFIRMED` ➔ `CANCELLED`: Restores stock inventory & logs movement (`type: ADJUSTMENT`).
- [x] **Printable Delivery Voucher Modal**: Professional printable invoice/challan format with company headers and signature fields.

### 5. Analytics & Dashboard
- [x] **KPI Summary Cards**: Real-time total revenue, customer count, low stock alert counter, and confirmed challans count.
- [x] **Revenue Performance Chart**: SVG monthly sales revenue trend visualizer.
- [x] **Financial & Inventory Reports**: Total asset valuation summary and inventory ledger breakdown for Accounts.

---

## 📡 REST API Reference

| Endpoint | Method | Role Allowed | Description |
| :--- | :---: | :--- | :--- |
| `/api/auth/login` | `POST` | Public | Authenticate user & retrieve JWT token |
| `/api/auth/me` | `GET` | Authenticated | Fetch current user profile |
| `/api/users` | `GET` | Admin | List all user accounts |
| `/api/users/:id/role` | `PATCH` | Admin | Update user RBAC role |
| `/api/customers` | `GET` | Admin, Sales, Accounts | Search & filter customers |
| `/api/customers` | `POST` | Admin, Sales | Create customer record |
| `/api/customers/:id/followups` | `POST` | Admin, Sales | Add follow-up note to customer |
| `/api/products` | `GET` | All Roles | Fetch product catalog |
| `/api/products` | `POST` | Admin, Warehouse | Add new product to catalog |
| `/api/inventory/adjust` | `POST` | Admin, Warehouse | Adjust stock (IN/OUT/ADJUSTMENT) |
| `/api/inventory/movements` | `GET` | Admin, Warehouse, Accounts | Get stock audit logs |
| `/api/challans` | `GET` | All Roles | List sales delivery challans |
| `/api/challans` | `POST` | Admin, Sales | Create delivery challan |
| `/api/challans/:id/status` | `PATCH` | Admin, Warehouse, Accounts, Sales | Confirm or Cancel sales challan |
| `/api/dashboard/stats` | `GET` | Authenticated | Executive dashboard metrics |

---

## 📁 Repository Directory Structure

```
mini-erp-crm/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database Schema Definitions
│   │   └── seed.ts             # Test Data Seeder Script
│   ├── src/
│   │   ├── config/             # Prisma client setup
│   │   ├── controllers/        # Business logic controllers
│   │   ├── middleware/         # JWT Auth, RBAC, Error Handler
│   │   ├── routes/             # Express API routes
│   │   ├── utils/              # Challan Generator
│   │   └── server.ts           # Express Application Entrypoint
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                # API fetch client
│   │   ├── components/         # Glassmorphism UI components & Challan Modal
│   │   ├── context/            # AuthContext & ToastContext
│   │   ├── pages/              # Dashboard, Customers, Products, Inventory, Challans
│   │   ├── types/              # TypeScript Type Interfaces
│   │   ├── App.tsx             # Protected Routing & RBAC Guards
│   │   ├── index.css           # Glassmorphism Dark Theme Styling
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── architecture.md         # Technical Architecture & Sequence Flow
│   ├── deployment.md           # Cloud Deployment (Neon + Render + Vercel)
│   └── postman_collection.json # Exported Postman Collection
├── .env.example
├── README.md
└── package.json
```

---

## 🚀 Cloud Deployment

Detailed step-by-step instructions for deploying to **Neon PostgreSQL**, **Render.com**, and **Vercel** can be found in [`docs/deployment.md`](docs/deployment.md).
