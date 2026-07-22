"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateFollowUpStatus = exports.addFollowUpNote = exports.deleteCustomer = exports.updateCustomer = exports.createCustomer = exports.getCustomerById = exports.getCustomers = void 0;
const prisma_1 = require("../config/prisma");
const getCustomers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const status = req.query.status || '';
        const skip = (page - 1) * limit;
        const whereCondition = {};
        if (search) {
            whereCondition.OR = [
                { name: { contains: search } },
                { email: { contains: search } },
                { company: { contains: search } }
            ];
        }
        if (status) {
            whereCondition.status = status;
        }
        const [customers, total] = await Promise.all([
            prisma_1.prisma.customer.findMany({
                where: whereCondition,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    createdBy: { select: { name: true, email: true } },
                    _count: { select: { followUpNotes: true, salesChallans: true } }
                }
            }),
            prisma_1.prisma.customer.count({ where: whereCondition })
        ]);
        return res.json({
            customers,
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
exports.getCustomers = getCustomers;
const getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;
        const customer = await prisma_1.prisma.customer.findUnique({
            where: { id },
            include: {
                createdBy: { select: { name: true, email: true } },
                followUpNotes: {
                    orderBy: { followUpDate: 'asc' },
                    include: { createdBy: { select: { name: true } } }
                },
                salesChallans: {
                    orderBy: { createdAt: 'desc' },
                    take: 5
                }
            }
        });
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        return res.json({ customer });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.getCustomerById = getCustomerById;
const createCustomer = async (req, res) => {
    try {
        const { name, company, email, phone, address, status, tags } = req.body;
        const userId = req.user.id;
        if (!name || !company || !email || !phone) {
            return res.status(400).json({ error: 'Name, company, email, and phone are required' });
        }
        const customer = await prisma_1.prisma.customer.create({
            data: {
                name,
                company,
                email,
                phone,
                address: address || '',
                status: status || 'LEAD',
                tags: tags || '',
                createdById: userId
            }
        });
        return res.status(201).json({ message: 'Customer created successfully', customer });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.createCustomer = createCustomer;
const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, company, email, phone, address, status, tags } = req.body;
        const updated = await prisma_1.prisma.customer.update({
            where: { id },
            data: {
                name,
                company,
                email,
                phone,
                address,
                status,
                tags
            }
        });
        return res.json({ message: 'Customer updated successfully', customer: updated });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.updateCustomer = updateCustomer;
const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma_1.prisma.customer.delete({ where: { id } });
        return res.json({ message: 'Customer deleted successfully' });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.deleteCustomer = deleteCustomer;
const addFollowUpNote = async (req, res) => {
    try {
        const { id: customerId } = req.params;
        const { content, followUpDate } = req.body;
        const userId = req.user.id;
        if (!content || !followUpDate) {
            return res.status(400).json({ error: 'Note content and followUpDate are required' });
        }
        const note = await prisma_1.prisma.followUpNote.create({
            data: {
                customerId,
                content,
                followUpDate: new Date(followUpDate),
                status: 'PENDING',
                createdById: userId
            },
            include: {
                createdBy: { select: { name: true } }
            }
        });
        return res.status(201).json({ message: 'Follow-up note added', note });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.addFollowUpNote = addFollowUpNote;
const updateFollowUpStatus = async (req, res) => {
    try {
        const { noteId } = req.params;
        const { status } = req.body;
        if (!['PENDING', 'COMPLETED'].includes(status)) {
            return res.status(400).json({ error: 'Status must be PENDING or COMPLETED' });
        }
        const updated = await prisma_1.prisma.followUpNote.update({
            where: { id: noteId },
            data: { status }
        });
        return res.json({ message: 'Follow-up note status updated', note: updated });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.updateFollowUpStatus = updateFollowUpStatus;
