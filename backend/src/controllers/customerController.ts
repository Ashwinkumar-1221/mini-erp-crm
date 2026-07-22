import { Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const getCustomers = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const status = (req.query.status as string) || '';

    const skip = (page - 1) * limit;

    const whereCondition: any = {};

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
      prisma.customer.findMany({
        where: whereCondition,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: { select: { name: true, email: true } },
          _count: { select: { followUpNotes: true, salesChallans: true } }
        }
      }),
      prisma.customer.count({ where: whereCondition })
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
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const getCustomerById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findUnique({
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
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const createCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const { name, company, email, phone, address, status, tags } = req.body;
    const userId = req.user!.id;

    if (!name || !company || !email || !phone) {
      return res.status(400).json({ error: 'Name, company, email, and phone are required' });
    }

    const customer = await prisma.customer.create({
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
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, company, email, phone, address, status, tags } = req.body;

    const updated = await prisma.customer.update({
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
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const deleteCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.customer.delete({ where: { id } });
    return res.json({ message: 'Customer deleted successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const addFollowUpNote = async (req: AuthRequest, res: Response) => {
  try {
    const { id: customerId } = req.params;
    const { content, followUpDate } = req.body;
    const userId = req.user!.id;

    if (!content || !followUpDate) {
      return res.status(400).json({ error: 'Note content and followUpDate are required' });
    }

    const note = await prisma.followUpNote.create({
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
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const updateFollowUpStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { noteId } = req.params;
    const { status } = req.body;

    if (!['PENDING', 'COMPLETED'].includes(status)) {
      return res.status(400).json({ error: 'Status must be PENDING or COMPLETED' });
    }

    const updated = await prisma.followUpNote.update({
      where: { id: noteId },
      data: { status }
    });

    return res.json({ message: 'Follow-up note status updated', note: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
