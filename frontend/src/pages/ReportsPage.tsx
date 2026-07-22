import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/apiClient';
import { DashboardStats, Product } from '../types';
import { useToast } from '../context/ToastContext';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { BarChart3, DollarSign, Boxes, Users, FileText, Printer } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const { showToast } = useToast();

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [sRes, pRes] = await Promise.all([
        apiRequest<DashboardStats>('/dashboard/stats'),
        apiRequest('/products?limit=100')
      ]);

      setStats(sRes);
      setProducts(pRes.products);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch report metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !stats) {
    return (
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  // Calculate total inventory asset valuation ($ sum of stockQuantity * unitPrice)
  const totalInventoryValuation = products.reduce(
    (sum, p) => sum + p.stockQuantity * p.unitPrice,
    0
  );

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-emerald-400" />
            Financial & Inventory Operations Report
          </h1>
          <p className="text-sm text-gray-400">Accounts reconciliation & asset valuation metrics</p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-semibold text-sm transition-all"
        >
          <Printer className="w-4 h-4" />
          <span>Print Financial Report</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel p-6 rounded-2xl border border-gray-800">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Confirmed Sales Revenue</p>
          <h3 className="text-3xl font-extrabold text-emerald-400 mt-2">
            ${stats.summary.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-gray-400 mt-1">Realized from confirmed delivery challans</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-gray-800">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Stock Asset Valuation</p>
          <h3 className="text-3xl font-extrabold text-indigo-400 mt-2">
            ${totalInventoryValuation.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-gray-400 mt-1">Cumulative unit cost across {products.length} catalog items</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-gray-800">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active CRM Pipeline</p>
          <h3 className="text-3xl font-extrabold text-white mt-2">
            {stats.summary.totalCustomers} Accounts
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            {stats.summary.customerStatusMap.CUSTOMER || 0} active client companies
          </p>
        </div>
      </div>

      {/* Detailed Valuation Table */}
      <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
        <h3 className="font-bold text-lg text-white">Product Inventory Asset Breakdown</h3>

        <div className="overflow-x-auto rounded-xl border border-gray-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-900/50 text-xs font-semibold text-gray-400 uppercase">
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4 text-right">Unit Cost</th>
                <th className="py-3 px-4 text-center">In Stock Qty</th>
                <th className="py-3 px-4 text-right">Asset Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-sm">
              {products.map((p) => {
                const assetValue = p.stockQuantity * p.unitPrice;
                return (
                  <tr key={p.id} className="hover:bg-gray-800/40">
                    <td className="py-3 px-4 font-mono text-xs text-indigo-300 font-bold">{p.sku}</td>
                    <td className="py-3 px-4 font-medium text-white">{p.name}</td>
                    <td className="py-3 px-4 text-right text-gray-300">${p.unitPrice.toFixed(2)}</td>
                    <td className="py-3 px-4 text-center font-bold text-gray-200">{p.stockQuantity}</td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-400">${assetValue.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
