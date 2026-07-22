"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProduct = exports.updateProduct = exports.createProduct = exports.getProductById = exports.getProducts = void 0;
const prisma_1 = require("../config/prisma");
const getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const category = req.query.category || '';
        const status = req.query.status || '';
        const skip = (page - 1) * limit;
        const whereCondition = {};
        if (search) {
            whereCondition.OR = [
                { name: { contains: search } },
                { sku: { contains: search } },
                { description: { contains: search } }
            ];
        }
        if (category) {
            whereCondition.category = category;
        }
        if (status) {
            whereCondition.status = status;
        }
        const [products, total] = await Promise.all([
            prisma_1.prisma.product.findMany({
                where: whereCondition,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma_1.prisma.product.count({ where: whereCondition })
        ]);
        return res.json({
            products,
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
exports.getProducts = getProducts;
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await prisma_1.prisma.product.findUnique({
            where: { id },
            include: {
                stockMovements: {
                    take: 10,
                    orderBy: { createdAt: 'desc' },
                    include: { createdBy: { select: { name: true } } }
                }
            }
        });
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        return res.json({ product });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.getProductById = getProductById;
const createProduct = async (req, res) => {
    try {
        const { sku, name, description, category, unitPrice, stockQuantity, minStockThreshold } = req.body;
        const userId = req.user.id;
        if (!sku || !name || unitPrice === undefined) {
            return res.status(400).json({ error: 'SKU, name, and unitPrice are required' });
        }
        const existing = await prisma_1.prisma.product.findUnique({ where: { sku: sku.toUpperCase() } });
        if (existing) {
            return res.status(400).json({ error: `Product with SKU '${sku}' already exists` });
        }
        const initialStock = parseInt(stockQuantity, 10) || 0;
        const product = await prisma_1.prisma.$transaction(async (tx) => {
            const newProduct = await tx.product.create({
                data: {
                    sku: sku.toUpperCase(),
                    name,
                    description: description || '',
                    category: category || 'General',
                    unitPrice: parseFloat(unitPrice),
                    stockQuantity: initialStock,
                    minStockThreshold: parseInt(minStockThreshold, 10) || 5,
                    status: 'ACTIVE'
                }
            });
            if (initialStock > 0) {
                await tx.stockMovement.create({
                    data: {
                        productId: newProduct.id,
                        type: 'IN',
                        quantity: initialStock,
                        reason: 'Initial Product Stock Setup',
                        createdById: userId
                    }
                });
            }
            return newProduct;
        });
        return res.status(201).json({ message: 'Product created successfully', product });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.createProduct = createProduct;
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, category, unitPrice, minStockThreshold, status } = req.body;
        const updated = await prisma_1.prisma.product.update({
            where: { id },
            data: {
                name,
                description,
                category,
                unitPrice: unitPrice !== undefined ? parseFloat(unitPrice) : undefined,
                minStockThreshold: minStockThreshold !== undefined ? parseInt(minStockThreshold, 10) : undefined,
                status
            }
        });
        return res.json({ message: 'Product updated successfully', product: updated });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.updateProduct = updateProduct;
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma_1.prisma.product.delete({ where: { id } });
        return res.json({ message: 'Product deleted successfully' });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.deleteProduct = deleteProduct;
