# Architecture & Design Specifications - Mini ERP + CRM Portal

## System Architecture

```
 ┌─────────────────────────────────────────────────────────────┐
 │                  React 18 + Vite + TypeScript               │
 │       (Glassmorphism Theme, Tailwind, Responsive UI)        │
 └──────────────────────────────┬──────────────────────────────┘
                                │ REST API (Bearer JWT)
 ┌──────────────────────────────▼──────────────────────────────┐
 │                Node.js + Express + TypeScript               │
 │  (Auth Middleware, RBAC Guards, Zod, Central Error Handler) │
 └──────────────────────────────┬──────────────────────────────┘
                                │ Prisma ORM
 ┌──────────────────────────────▼──────────────────────────────┐
 │                 PostgreSQL / SQLite Database                │
 │  (Users, Customers, Notes, Products, Movements, Challans)   │
 └─────────────────────────────────────────────────────────┘
```

## Role-Based Access Control (RBAC) Matrix

| Module / Feature | Admin | Sales | Warehouse | Accounts |
| :--- | :---: | :---: | :---: | :---: |
| **User Administration** | ✅ Full | ❌ | ❌ | ❌ |
| **CRM Customer CRUD** | ✅ Full | ✅ Full | ❌ | 👁️ View |
| **CRM Follow-Up Notes** | ✅ Full | ✅ Full | ❌ | 👁️ View |
| **Product Catalog Management** | ✅ Full | 👁️ View | ✅ Full | 👁️ View |
| **Stock Adjustments (In/Out)** | ✅ Full | ❌ | ✅ Full | ❌ |
| **Stock Audit Logs** | ✅ Full | ❌ | ✅ Full | 👁️ View |
| **Create Sales Challans** | ✅ Full | ✅ Full | ❌ | ❌ |
| **Confirm / Cancel Challans** | ✅ Full | ✅ Full | ✅ Full | ✅ Full |
| **Financial & Ops Reports** | ✅ Full | ❌ | ❌ | ✅ Full |

## Key Workflows & Anti-Negative Stock Protocol

```mermaid
sequenceDiagram
    autonumber
    actor User as Sales/Warehouse User
    participant API as Express API
    participant Tx as Prisma Transaction
    participant DB as Database

    User->>API: POST /api/challans/status { status: "CONFIRMED" }
    API->>Tx: Begin Atomic Database Transaction
    Tx->>DB: Fetch SalesChallan and Item Snapshots
    Tx->>DB: Query current stock for each product item
    
    alt Stock Available < Requested Quantity
        Tx-->>API: Throw Stock Error ("Insufficient stock for SKU...")
        API-->>User: 400 Bad Request ("Stock cannot go negative")
    else Stock Sufficient
        Tx->>DB: Update Product stockQuantity (Decrement)
        Tx->>DB: Insert StockMovement Record (Type: CHALLAN, Qty: -N)
        Tx->>DB: Update SalesChallan Status to CONFIRMED
        Tx-->>API: Commit Transaction
        API-->>User: 200 OK (Challan Confirmed & Inventory Deducted)
    end
```

## Historical Price & Product Snapshots
When a Sales Challan is generated, line items store immutable copies of:
- `productSku`
- `productName`
- `unitPrice` (Snapshot unit price at time of sale)

This ensures that future edits to catalog pricing or product names will never corrupt historical delivery vouchers or ledger reports.
