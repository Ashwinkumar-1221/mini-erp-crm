import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing data
  await prisma.challanItem.deleteMany();
  await prisma.salesChallan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.followUpNote.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // Password hashes
  const adminPass = await bcrypt.hash('Admin@123456', 10);
  const salesPass = await bcrypt.hash('Sales@123456', 10);
  const warehousePass = await bcrypt.hash('Warehouse@123456', 10);
  const accountsPass = await bcrypt.hash('Accounts@123456', 10);

  // 1. Create Users
  const adminUser = await prisma.user.create({
    data: {
      name: 'Alexander Pierce (Admin)',
      email: 'admin@erp.com',
      password: adminPass,
      role: 'ADMIN'
    }
  });

  const salesUser = await prisma.user.create({
    data: {
      name: 'Sarah Connor (Sales Manager)',
      email: 'sales@erp.com',
      password: salesPass,
      role: 'SALES'
    }
  });

  const warehouseUser = await prisma.user.create({
    data: {
      name: 'Wayne Marcus (Warehouse Supv)',
      email: 'warehouse@erp.com',
      password: warehousePass,
      role: 'WAREHOUSE'
    }
  });

  const accountsUser = await prisma.user.create({
    data: {
      name: 'Elena Rostova (Lead Accountant)',
      email: 'accounts@erp.com',
      password: accountsPass,
      role: 'ACCOUNTS'
    }
  });

  console.log('✅ Users seeded successfully');

  // 2. Create Customers
  const customer1 = await prisma.customer.create({
    data: {
      name: 'Robert Vance',
      company: 'Vance Refrigeration',
      email: 'robert@vancerig.com',
      phone: '+1 (555) 234-5678',
      address: '100 Industrial Parkway, Scranton, PA',
      status: 'CUSTOMER',
      tags: 'Enterprise, VIP, HVAC',
      createdById: salesUser.id
    }
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Michael Scott',
      company: 'Dunder Mifflin Paper Co',
      email: 'mscott@dundermifflin.com',
      phone: '+1 (555) 839-2001',
      address: '1725 Slough Avenue, Scranton, PA',
      status: 'PROSPECT',
      tags: 'Paper, High-Volume',
      createdById: salesUser.id
    }
  });

  const customer3 = await prisma.customer.create({
    data: {
      name: 'Bruce Wayne',
      company: 'Wayne Enterprises',
      email: 'bwayne@wayneent.com',
      phone: '+1 (555) 007-9999',
      address: '1 Wayne Tower, Gotham City',
      status: 'LEAD',
      tags: 'Defense, Tech, Urgent',
      createdById: salesUser.id
    }
  });

  const customer4 = await prisma.customer.create({
    data: {
      name: 'Tony Stark',
      company: 'Stark Industries',
      email: 'tony@starkindustries.io',
      phone: '+1 (555) 300-4000',
      address: '10880 Malibu Point, Malibu, CA',
      status: 'CUSTOMER',
      tags: 'Aerospace, Robotics',
      createdById: salesUser.id
    }
  });

  console.log('✅ Customers seeded successfully');

  // 3. Create Follow-Up Notes
  await prisma.followUpNote.create({
    data: {
      customerId: customer1.id,
      content: 'Quarterly maintenance contract review call. Requested revised quote.',
      followUpDate: new Date(Date.now() + 86400000 * 2), // 2 days from now
      status: 'PENDING',
      createdById: salesUser.id
    }
  });

  await prisma.followUpNote.create({
    data: {
      customerId: customer2.id,
      content: 'Demoed ERP challan generation workflow. Very enthusiastic about bulk discount.',
      followUpDate: new Date(Date.now() - 86400000 * 1), // 1 day ago
      status: 'COMPLETED',
      createdById: salesUser.id
    }
  });

  await prisma.followUpNote.create({
    data: {
      customerId: customer3.id,
      content: 'Follow up regarding titanium alloy plate specs and delivery lead times.',
      followUpDate: new Date(Date.now() + 86400000 * 5),
      status: 'PENDING',
      createdById: salesUser.id
    }
  });

  console.log('✅ Follow-up notes seeded successfully');

  // 4. Create Products
  const prod1 = await prisma.product.create({
    data: {
      sku: 'PRD-IND-001',
      name: 'Industrial HVAC Compressor 500HP',
      description: 'Heavy duty commercial Grade-A HVAC compressor with variable control.',
      category: 'HVAC Equipment',
      unitPrice: 4500.00,
      stockQuantity: 25,
      minStockThreshold: 5,
      status: 'ACTIVE'
    }
  });

  const prod2 = await prisma.product.create({
    data: {
      sku: 'PRD-MET-002',
      name: 'Titanium Grade 5 Sheet (4x8 ft)',
      description: 'Aerospace grade lightweight high-tensile strength titanium panel.',
      category: 'Raw Materials',
      unitPrice: 1250.00,
      stockQuantity: 4, // LOW STOCK ALERT!
      minStockThreshold: 10,
      status: 'ACTIVE'
    }
  });

  const prod3 = await prisma.product.create({
    data: {
      sku: 'PRD-ELE-003',
      name: 'PLC Automation Module X200',
      description: 'Programmable Logic Controller with Ethernet/IP and Modbus support.',
      category: 'Electronics & Automation',
      unitPrice: 850.00,
      stockQuantity: 60,
      minStockThreshold: 15,
      status: 'ACTIVE'
    }
  });

  const prod4 = await prisma.product.create({
    data: {
      sku: 'PRD-CAB-004',
      name: 'Armored Fiber Optic Cable 1000m',
      description: 'Outdoor direct-burial armored single-mode fiber optic spool.',
      category: 'Cabling & Networking',
      unitPrice: 620.00,
      stockQuantity: 3, // LOW STOCK ALERT!
      minStockThreshold: 8,
      status: 'ACTIVE'
    }
  });

  const prod5 = await prisma.product.create({
    data: {
      sku: 'PRD-PMP-005',
      name: 'Hydraulic High-Pressure Pump',
      description: '350 Bar heavy industry liquid pumping assembly.',
      category: 'Hydraulics',
      unitPrice: 2800.00,
      stockQuantity: 18,
      minStockThreshold: 5,
      status: 'ACTIVE'
    }
  });

  console.log('✅ Products seeded successfully');

  // 5. Create Initial Stock Movements
  const products = [prod1, prod2, prod3, prod4, prod5];
  for (const p of products) {
    await prisma.stockMovement.create({
      data: {
        productId: p.id,
        type: 'IN',
        quantity: p.stockQuantity,
        reason: 'Initial Inventory Inward Warehouse Audit',
        referenceId: 'INIT-INWARD-2026',
        createdById: warehouseUser.id
      }
    });
  }

  console.log('✅ Stock movements seeded successfully');

  // 6. Create Sales Challans
  // Challan 1: CONFIRMED
  const challan1 = await prisma.salesChallan.create({
    data: {
      challanNumber: 'CH-2026-0001',
      customerId: customer1.id,
      status: 'CONFIRMED',
      totalAmount: 13500.00,
      notes: 'Delivered to Vance Refrigeration Scranton Dock #4. Received signed acknowledgment.',
      createdById: salesUser.id,
      items: {
        create: [
          {
            productId: prod1.id,
            productSku: prod1.sku,
            productName: prod1.name,
            unitPrice: 4500.00,
            quantity: 3,
            subtotal: 13500.00
          }
        ]
      }
    }
  });

  // Log stock movement for Challan 1
  await prisma.stockMovement.create({
    data: {
      productId: prod1.id,
      type: 'CHALLAN',
      quantity: -3,
      reason: 'Sales Challan Confirmation: CH-2026-0001',
      referenceId: 'CH-2026-0001',
      createdById: salesUser.id
    }
  });

  // Challan 2: DRAFT
  await prisma.salesChallan.create({
    data: {
      challanNumber: 'CH-2026-0002',
      customerId: customer4.id,
      status: 'DRAFT',
      totalAmount: 8100.00,
      notes: 'Pending purchase order verification from Stark Industries Procurement team.',
      createdById: salesUser.id,
      items: {
        create: [
          {
            productId: prod3.id,
            productSku: prod3.sku,
            productName: prod3.name,
            unitPrice: 850.00,
            quantity: 2,
            subtotal: 1700.00
          },
          {
            productId: prod5.id,
            productSku: prod5.sku,
            productName: prod5.name,
            unitPrice: 2800.00,
            quantity: 2,
            subtotal: 5600.00
          },
          {
            productId: prod4.id,
            productSku: prod4.sku,
            productName: prod4.name,
            unitPrice: 400.00, // Special discounted snapshot price
            quantity: 2,
            subtotal: 800.00
          }
        ]
      }
    }
  });

  console.log('✅ Sales Challans seeded successfully');
  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
