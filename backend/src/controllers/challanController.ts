import { Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';
import { generateChallanNumber } from '../utils/challanGenerator';

export const createSalesChallan = async (req: AuthRequest, res: Response) => {
  try {
    const { customerId, items, notes, status } = req.body;
    const userId = req.user!.id;

    if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'customerId and at least one item are required' });
    }

    const initialStatus = status === 'CONFIRMED' ? 'CONFIRMED' : 'DRAFT';

    const result = await prisma.$transaction(async (tx) => {
      // 1. Verify customer exists
      const customer = await tx.customer.findUnique({ where: { id: customerId } });
      if (!customer) {
        throw new Error('CUSTOMER_NOT_FOUND');
      }

      // 2. Fetch all products and calculate line totals
      const productIds = items.map((i: any) => i.productId);
      const dbProducts = await tx.product.findMany({
        where: { id: { in: productIds } }
      });

      const productMap = new Map(dbProducts.map(p => [p.id, p]));

      let grandTotal = 0;
      const preparedItems = [];

      for (const item of items) {
        const prod = productMap.get(item.productId);
        if (!prod) {
          throw new Error(`PRODUCT_NOT_FOUND:${item.productId}`);
        }

        const qty = parseInt(item.quantity, 10);
        if (isNaN(qty) || qty <= 0) {
          throw new Error(`INVALID_QUANTITY:${prod.name}`);
        }

        // Snapshot unit price: use item price if provided, otherwise current product price
        const price = item.unitPrice !== undefined ? parseFloat(item.unitPrice) : prod.unitPrice;
        const subtotal = price * qty;
        grandTotal += subtotal;

        preparedItems.push({
          productId: prod.id,
          productSku: prod.sku,
          productName: prod.name,
          unitPrice: price,
          quantity: qty,
          subtotal
        });
      }

      // 3. If initial status is CONFIRMED, validate stock levels first!
      if (initialStatus === 'CONFIRMED') {
        for (const pItem of preparedItems) {
          const prod = productMap.get(pItem.productId)!;
          if (prod.stockQuantity < pItem.quantity) {
            throw new Error(`INSUFFICIENT_STOCK: Product '${prod.name}' (SKU: ${prod.sku}) has only ${prod.stockQuantity} units available, but ${pItem.quantity} were requested.`);
          }
        }
      }

      // 4. Generate Challan Number
      const challanNumber = await generateChallanNumber();

      // 5. Create SalesChallan and ChallanItems
      const challan = await tx.salesChallan.create({
        data: {
          challanNumber,
          customerId,
          status: initialStatus,
          totalAmount: grandTotal,
          notes: notes || '',
          createdById: userId,
          items: {
            create: preparedItems
          }
        },
        include: {
          customer: { select: { name: true, company: true, email: true } },
          items: true,
          createdBy: { select: { name: true } }
        }
      });

      // 6. If CONFIRMED, deduct stock & create StockMovement records
      if (initialStatus === 'CONFIRMED') {
        for (const pItem of preparedItems) {
          await tx.product.update({
            where: { id: pItem.productId },
            data: { stockQuantity: { decrement: pItem.quantity } }
          });

          await tx.stockMovement.create({
            data: {
              productId: pItem.productId,
              type: 'CHALLAN',
              quantity: -pItem.quantity,
              referenceId: challan.challanNumber,
              reason: `Sales Challan Confirmation: ${challan.challanNumber}`,
              createdById: userId
            }
          });
        }
      }

      return challan;
    });

    return res.status(201).json({
      message: `Sales Challan created successfully in ${initialStatus} status`,
      challan: result
    });
  } catch (err: any) {
    if (err.message === 'CUSTOMER_NOT_FOUND') {
      return res.status(404).json({ error: 'Customer not found' });
    }
    if (err.message.startsWith('PRODUCT_NOT_FOUND')) {
      return res.status(404).json({ error: 'One or more products were not found' });
    }
    if (err.message.startsWith('INVALID_QUANTITY')) {
      return res.status(400).json({ error: err.message.replace('INVALID_QUANTITY:', 'Invalid quantity for product ') });
    }
    if (err.message.startsWith('INSUFFICIENT_STOCK')) {
      return res.status(400).json({ error: err.message.replace('INSUFFICIENT_STOCK: ', '') });
    }
    return res.status(500).json({ error: err.message });
  }
};

export const getSalesChallans = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const status = (req.query.status as string) || '';

    const skip = (page - 1) * limit;
    const whereCondition: any = {};

    if (search) {
      whereCondition.OR = [
        { challanNumber: { contains: search } },
        { customer: { name: { contains: search } } },
        { customer: { company: { contains: search } } }
      ];
    }

    if (status) {
      whereCondition.status = status;
    }

    const [challans, total] = await Promise.all([
      prisma.salesChallan.findMany({
        where: whereCondition,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true, company: true } },
          createdBy: { select: { name: true } },
          _count: { select: { items: true } }
        }
      }),
      prisma.salesChallan.count({ where: whereCondition })
    ]);

    return res.json({
      challans,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const getChallanById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const challan = await prisma.salesChallan.findUnique({
      where: { id },
      include: {
        customer: true,
        createdBy: { select: { name: true, email: true } },
        items: true
      }
    });

    if (!challan) {
      return res.status(404).json({ error: 'Sales Challan not found' });
    }

    return res.json({ challan });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const updateChallanStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user!.id;

    if (!['CONFIRMED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ error: 'New status must be CONFIRMED or CANCELLED' });
    }

    const updatedChallan = await prisma.$transaction(async (tx) => {
      const challan = await tx.salesChallan.findUnique({
        where: { id },
        include: { items: true }
      });

      if (!challan) {
        throw new Error('CHALLAN_NOT_FOUND');
      }

      if (challan.status === status) {
        return challan;
      }

      if (challan.status === 'CANCELLED') {
        throw new Error('CANNOT_CHANGE_CANCELLED: Cannot update status of a cancelled challan');
      }

      // Transition to CONFIRMED (from DRAFT)
      if (status === 'CONFIRMED' && challan.status === 'DRAFT') {
        // Validate stock for all items
        for (const item of challan.items) {
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (!product) {
            throw new Error(`PRODUCT_NOT_FOUND:${item.productName}`);
          }
          if (product.stockQuantity < item.quantity) {
            throw new Error(`INSUFFICIENT_STOCK: Product '${product.name}' (SKU: ${product.sku}) has ${product.stockQuantity} in stock, but ${item.quantity} are required.`);
          }
        }

        // Perform stock deduction & record movement
        for (const item of challan.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stockQuantity: { decrement: item.quantity } }
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              type: 'CHALLAN',
              quantity: -item.quantity,
              referenceId: challan.challanNumber,
              reason: `Sales Challan Confirmed: ${challan.challanNumber}`,
              createdById: userId
            }
          });
        }
      }

      // Transition to CANCELLED (from CONFIRMED)
      if (status === 'CANCELLED' && challan.status === 'CONFIRMED') {
        // Restore stock
        for (const item of challan.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stockQuantity: { increment: item.quantity } }
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              type: 'ADJUSTMENT',
              quantity: item.quantity,
              referenceId: challan.challanNumber,
              reason: `Stock restored from Cancelled Challan: ${challan.challanNumber}`,
              createdById: userId
            }
          });
        }
      }

      // Update status
      const updated = await tx.salesChallan.update({
        where: { id },
        data: { status },
        include: { customer: { select: { name: true, company: true } }, items: true }
      });

      return updated;
    });

    return res.json({
      message: `Sales Challan status updated to ${status}`,
      challan: updatedChallan
    });
  } catch (err: any) {
    if (err.message === 'CHALLAN_NOT_FOUND') {
      return res.status(404).json({ error: 'Sales Challan not found' });
    }
    if (err.message.startsWith('CANNOT_CHANGE_CANCELLED')) {
      return res.status(400).json({ error: err.message.replace('CANNOT_CHANGE_CANCELLED: ', '') });
    }
    if (err.message.startsWith('INSUFFICIENT_STOCK')) {
      return res.status(400).json({ error: err.message.replace('INSUFFICIENT_STOCK: ', '') });
    }
    return res.status(500).json({ error: err.message });
  }
};
