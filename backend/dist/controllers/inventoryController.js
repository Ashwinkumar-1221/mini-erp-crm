"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLowStockAlerts = exports.getStockMovements = exports.adjustStock = void 0;
const prisma_1 = require("../config/prisma");
const adjustStock = async (req, res) => {
    try {
        const { productId, type, quantity, reason, referenceId } = req.body;
        const userId = req.user.id;
        if (!productId || !type || quantity === undefined || !reason) {
            return res.status(400).json({ error: 'productId, type (IN/OUT/ADJUSTMENT), quantity, and reason are required' });
        }
        const qty = parseInt(quantity, 10);
        if (isNaN(qty) || qty === 0) {
            return res.status(400).json({ error: 'Quantity must be a non-zero integer' });
        }
        const validTypes = ['IN', 'OUT', 'ADJUSTMENT'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({ error: `Type must be one of: ${validTypes.join(', ')}` });
        }
        const result = await prisma_1.prisma.$transaction(async (tx) => {
            const product = await tx.product.findUnique({ where: { id: productId } });
            if (!product) {
                throw new Error('PRODUCT_NOT_FOUND');
            }
            // Calculate quantity change
            let stockChange = qty;
            if (type === 'OUT') {
                stockChange = -Math.abs(qty);
            }
            else if (type === 'IN') {
                stockChange = Math.abs(qty);
            }
            const newStock = product.stockQuantity + stockChange;
            if (newStock < 0) {
                throw new Error(`INSUFFICIENT_STOCK: Current stock is ${product.stockQuantity}, resulting stock cannot be negative (${newStock}).`);
            }
            const updatedProduct = await tx.product.update({
                where: { id: productId },
                data: { stockQuantity: newStock }
            });
            const movement = await tx.stockMovement.create({
                data: {
                    productId,
                    type,
                    quantity: stockChange,
                    reason,
                    referenceId: referenceId || null,
                    createdById: userId
                },
                include: {
                    product: { select: { sku: true, name: true } },
                    createdBy: { select: { name: true } }
                }
            });
            return { product: updatedProduct, movement };
        });
        return res.status(200).json({
            message: 'Stock adjusted successfully',
            product: result.product,
            movement: result.movement
        });
    }
    catch (err) {
        if (err.message === 'PRODUCT_NOT_FOUND') {
            return res.status(404).json({ error: 'Product not found' });
        }
        if (err.message.startsWith('INSUFFICIENT_STOCK')) {
            return res.status(400).json({ error: err.message.replace('INSUFFICIENT_STOCK: ', '') });
        }
        return res.status(500).json({ error: err.message });
    }
};
exports.adjustStock = adjustStock;
const getStockMovements = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const productId = req.query.productId;
        const type = req.query.type;
        const skip = (page - 1) * limit;
        const whereCondition = {};
        if (productId)
            whereCondition.productId = productId;
        if (type)
            whereCondition.type = type;
        const [movements, total] = await Promise.all([
            prisma_1.prisma.stockMovement.findMany({
                where: whereCondition,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    product: { select: { sku: true, name: true, unitPrice: true } },
                    createdBy: { select: { name: true, role: true } }
                }
            }),
            prisma_1.prisma.stockMovement.count({ where: whereCondition })
        ]);
        return res.json({
            movements,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.getStockMovements = getStockMovements;
const getLowStockAlerts = async (req, res) => {
    try {
        // Fetch products where stockQuantity <= minStockThreshold
        const allProducts = await prisma_1.prisma.product.findMany({
            where: { status: 'ACTIVE' },
            orderBy: { stockQuantity: 'asc' }
        });
        const lowStockProducts = allProducts.filter(p => p.stockQuantity <= p.minStockThreshold);
        return res.json({ lowStockProducts, count: lowStockProducts.length });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.getLowStockAlerts = getLowStockAlerts;
