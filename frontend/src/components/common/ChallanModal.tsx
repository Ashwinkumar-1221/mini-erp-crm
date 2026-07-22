import React from 'react';
import { SalesChallan } from '../../types';
import { Badge } from './Badge';
import { Printer, Download, X, Building2, User, Calendar, CheckCircle2 } from 'lucide-react';

interface ChallanModalProps {
  challan: SalesChallan | null;
  onClose: () => void;
}

export const ChallanModal: React.FC<ChallanModalProps> = ({ challan, onClose }) => {
  if (!challan) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-3xl glass-panel rounded-2xl border border-gray-700 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 no-print">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-white">Sales Delivery Challan</h3>
            <Badge
              variant={
                challan.status === 'CONFIRMED'
                  ? 'confirmed'
                  : challan.status === 'DRAFT'
                  ? 'draft'
                  : 'cancelled'
              }
            >
              {challan.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Challan</span>
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Challan Printable Content */}
        <div className="p-8 overflow-y-auto bg-slate-900 text-gray-100 print:bg-white print:text-black" id="printable-challan">
          {/* Header */}
          <div className="flex justify-between items-start pb-6 border-b border-gray-800 print:border-gray-300">
            <div>
              <h1 className="text-2xl font-bold text-indigo-400 print:text-indigo-900">APEX OPERATIONS CORP</h1>
              <p className="text-sm text-gray-400 print:text-gray-600">100 Enterprise Boulevard, Suite 500</p>
              <p className="text-sm text-gray-400 print:text-gray-600">Email: logistics@apexerp.com | Phone: +1 (800) 555-APEX</p>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-bold text-gray-100 print:text-black">{challan.challanNumber}</h2>
              <p className="text-sm text-gray-400 print:text-gray-600 mt-1">
                Date: {new Date(challan.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              <div className="mt-2">
                <span className="text-xs uppercase px-2 py-0.5 rounded font-semibold bg-indigo-900/60 text-indigo-300 print:bg-gray-200 print:text-black">
                  Status: {challan.status}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Info & Dispatch Details */}
          <div className="grid grid-cols-2 gap-8 my-6">
            <div className="p-4 rounded-xl glass-panel border-gray-800 print:border-gray-300 print:bg-gray-50">
              <p className="text-xs font-bold text-indigo-400 print:text-indigo-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Building2 className="w-4 h-4" /> Customer & Delivery Address
              </p>
              <h3 className="font-bold text-lg text-white print:text-black">{challan.customer?.company || 'N/A'}</h3>
              <p className="text-sm text-gray-300 print:text-gray-800 font-medium">{challan.customer?.name}</p>
              <p className="text-sm text-gray-400 print:text-gray-600 mt-1">{challan.customer?.address || 'Standard Delivery Address'}</p>
              <p className="text-xs text-gray-400 print:text-gray-600 mt-1">Email: {challan.customer?.email} | Tel: {challan.customer?.phone}</p>
            </div>

            <div className="p-4 rounded-xl glass-panel border-gray-800 print:border-gray-300 print:bg-gray-50">
              <p className="text-xs font-bold text-indigo-400 print:text-indigo-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <User className="w-4 h-4" /> Issuing Details
              </p>
              <p className="text-sm text-gray-300 print:text-gray-800"><span className="text-gray-400">Created By:</span> {challan.createdBy?.name || 'System Admin'}</p>
              <p className="text-sm text-gray-300 print:text-gray-800 mt-1"><span className="text-gray-400">Notes / Remarks:</span> {challan.notes || 'N/A'}</p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="my-6">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 print:border-gray-300 bg-gray-800/40 print:bg-gray-100 text-xs font-semibold text-gray-400 print:text-gray-700 uppercase">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Item Description</th>
                  <th className="py-3 px-4 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-center">Qty</th>
                  <th className="py-3 px-4 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 print:divide-gray-300 text-sm">
                {challan.items?.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td className="py-3 px-4 text-gray-400">{idx + 1}</td>
                    <td className="py-3 px-4 font-mono text-xs text-indigo-300 print:text-indigo-900 font-semibold">{item.productSku}</td>
                    <td className="py-3 px-4 font-medium text-white print:text-black">{item.productName}</td>
                    <td className="py-3 px-4 text-right text-gray-300 print:text-gray-800">${item.unitPrice.toFixed(2)}</td>
                    <td className="py-3 px-4 text-center font-bold text-white print:text-black">{item.quantity}</td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-400 print:text-black">${item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Grand Total */}
          <div className="flex justify-end pt-4 border-t border-gray-800 print:border-gray-300">
            <div className="w-64 text-right space-y-2">
              <div className="flex justify-between text-sm text-gray-400 print:text-gray-700">
                <span>Total Quantity:</span>
                <span className="font-semibold text-white print:text-black">{challan.items?.reduce((s, i) => s + i.quantity, 0)} Units</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-white print:text-black border-t border-gray-800 print:border-gray-400 pt-2">
                <span>Grand Total:</span>
                <span className="text-emerald-400 print:text-black">${challan.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer & Signatures */}
          <div className="mt-12 pt-8 border-t border-gray-800 print:border-gray-300 grid grid-cols-2 gap-8 text-xs text-gray-400 print:text-gray-600">
            <div>
              <p className="font-semibold text-gray-300 print:text-gray-800 mb-8">Authorized Dispatcher Signature</p>
              <div className="border-b border-gray-600 print:border-gray-400 w-48"></div>
              <p className="mt-1">Warehouse Supervisor</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-gray-300 print:text-gray-800 mb-8">Received In Good Condition By</p>
              <div className="border-b border-gray-600 print:border-gray-400 w-48 ml-auto"></div>
              <p className="mt-1">Receiver Name & Stamp</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
