"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateChallanNumber = generateChallanNumber;
const prisma_1 = require("../config/prisma");
async function generateChallanNumber() {
    const currentYear = new Date().getFullYear();
    const prefix = `CH-${currentYear}-`;
    const lastChallan = await prisma_1.prisma.salesChallan.findFirst({
        where: {
            challanNumber: {
                startsWith: prefix
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });
    if (!lastChallan) {
        return `${prefix}0001`;
    }
    const parts = lastChallan.challanNumber.split('-');
    const lastSeqStr = parts[parts.length - 1];
    const lastSeq = parseInt(lastSeqStr, 10) || 0;
    const nextSeq = lastSeq + 1;
    const paddedSeq = String(nextSeq).padStart(4, '0');
    return `${prefix}${paddedSeq}`;
}
