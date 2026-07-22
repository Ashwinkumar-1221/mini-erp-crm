"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = void 0;
const prisma_1 = require("../config/prisma");
const getDashboardStats = async (req, res) => {
    try {
        const [totalCustomers, customersByStatusRaw, totalProducts, allProducts, challansByStatusRaw, confirmedChallans, recentMovements, pendingFollowUps] = await Promise.all([
            prisma_1.prisma.customer.count(),
            prisma_1.prisma.customer.groupBy({
                by: ['status'],
                _count: { status: true }
            }),
            prisma_1.prisma.product.count(),
            prisma_1.prisma.product.findMany({ select: { stockQuantity: true, minStockThreshold: true } }),
            prisma_1.prisma.salesChallan.groupBy({
                by: ['status'],
                _count: { status: true }
            }),
            prisma_1.prisma.salesChallan.findMany({
                where: { status: 'CONFIRMED' },
                select: { totalAmount: true, createdAt: true }
            }),
            prisma_1.prisma.stockMovement.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: {
                    product: { select: { name: true, sku: true } },
                    createdBy: { select: { name: true } }
                }
            }),
            prisma_1.prisma.followUpNote.findMany({
                where: { status: 'PENDING' },
                take: 5,
                orderBy: { followUpDate: 'asc' },
                include: {
                    customer: { select: { name: true, company: true } },
                    createdBy: { select: { name: true } }
                }
            })
        ]);
        // Calculate low stock items count
        const lowStockCount = allProducts.filter(p => p.stockQuantity <= p.minStockThreshold).length;
        // Calculate total revenue
        const totalRevenue = confirmedChallans.reduce((sum, c) => sum + c.totalAmount, 0);
        // Structure Customer Status Map
        const customerStatusMap = { LEAD: 0, PROSPECT: 0, CUSTOMER: 0, INACTIVE: 0 };
        customersByStatusRaw.forEach(item => {
            customerStatusMap[item.status] = item._count.status;
        });
        // Structure Challan Status Map
        const challanStatusMap = { DRAFT: 0, CONFIRMED: 0, CANCELLED: 0 };
        challansByStatusRaw.forEach(item => {
            challanStatusMap[item.status] = item._count.status;
        });
        // Generate monthly sales breakdown for the last 6 months
        const monthlySales = {};
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        // Seed current and past months
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
            monthlySales[key] = 0;
        }
        confirmedChallans.forEach(c => {
            const d = new Date(c.createdAt);
            const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
            if (monthlySales[key] !== undefined) {
                monthlySales[key] += c.totalAmount;
            }
        });
        const chartData = Object.entries(monthlySales).map(([month, revenue]) => ({ month, revenue }));
        return res.json({
            summary: {
                totalCustomers,
                customerStatusMap,
                totalProducts,
                lowStockCount,
                totalRevenue,
                challanStatusMap
            },
            chartData,
            recentMovements,
            pendingFollowUps
        });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.getDashboardStats = getDashboardStats;
