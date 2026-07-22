import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/apiClient';
import { Product, StockMovement, MovementType, Pagination } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  Boxes,
  ArrowDownRight,
  ArrowUpRight,
  RefreshCw,
  AlertTriangle,
  Search,
  Filter,
  PlusCircle,
  FileText,
  UserCheck
} from 'lucide-react';

export const InventoryPage: React.FC = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Stock Adjustment Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adjData, setAdjData] = useState({
    productId: '',
    type: 'IN' as MovementType,
    quantity: 1,
    reason: '',
    referenceId: ''
  });
  const [submittingAdj, setSubmittingAdj] = useState(false);

  const { hasRole } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    fetchInitialData();
  }, [typeFilter]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [movRes, prodRes, lowRes] = await Promise.all([
        apiRequest(`/inventory/movements?page=1&limit=15&type=${typeFilter}`),
        apiRequest('/products?limit=100'),
        apiRequest('/inventory/low-stock')
      ]);

      setMovements(movRes.movements);
      setPagination(movRes.pagination);
      setProducts(prodRes.products);
      setLowStockProducts(lowRes.lowStockProducts);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch inventory logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjData.productId || !adjData.reason || adjData.quantity <= 0) {
      showToast('Please fill all required stock adjustment fields', 'warning');
      return;
    }

    setSubmittingAdj(true);
    try {
      await apiRequest('/inventory/adjust', {
        method: 'POST',
        body: adjData
      });
      showToast('Stock level adjusted and movement logged!', 'success');
      setIsModalOpen(false);
      fetchInitialData();
    } catch (err: any) {
      showToast(err.message || 'Stock adjustment failed', 'error');
    } finally {
      setSubmittingAdj(false);
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Boxes className="w-6 h-6 text-indigo-400" />
            Inventory & Stock Audit Portal
          </h1>
          <p className="text-sm text-gray-400">Stock inward/outward adjustments & immutable movement log ledger</p>
        </div>

        {hasRole(['ADMIN', 'WAREHOUSE']) && (
          <button
            onClick={() => {
              setAdjData({ productId: products[0]?.id || '', type: 'IN', quantity: 1, reason: '', referenceId: '' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-glow-indigo transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Perform Stock Adjustment</span>
          </button>
        )}
      </div>

      {/* Low Stock Alerts Section */}
      {lowStockProducts.length > 0 && (
        <div className="p-5 rounded-2xl bg-amber-950/40 border border-amber-500/30">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-base text-amber-300">
              Low Stock Replenishment Warnings ({lowStockProducts.length} Items Below Threshold)
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {lowStockProducts.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-gray-900/80 border border-amber-500/20 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-white line-clamp-1">{p.name}</h4>
                  <span className="text-xs font-mono text-indigo-300">{p.sku}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-sm text-amber-400 block">{p.stockQuantity} Left</span>
                  <span className="text-[10px] text-gray-400">Min: {p.minStockThreshold}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit Log Table Header & Filter */}
      <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="font-bold text-lg text-white">Stock Movement Audit History</h3>
            <p className="text-xs text-gray-400">Immutable ledger of all stock additions, deductions, sales, & audit fixes</p>
          </div>

          <div className="flex items-center gap-3">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl glass-input text-xs bg-gray-900 text-gray-200"
            >
              <option value="">All Movement Types</option>
              <option value="IN">IN (Stock Added)</option>
              <option value="OUT">OUT (Stock Removed)</option>
              <option value="ADJUSTMENT">ADJUSTMENT (Audit)</option>
              <option value="CHALLAN">CHALLAN (Sales)</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900/50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Product Details</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-center">Quantity</th>
                  <th className="py-3 px-4">Reason & Reference ID</th>
                  <th className="py-3 px-4">Operator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-sm">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500 text-sm">
                      No stock movement logs found.
                    </td>
                  </tr>
                ) : (
                  movements.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-800/40 transition-colors">
                      <td className="py-3.5 px-4 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(m.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-sm">{m.product?.name}</div>
                        <div className="text-xs font-mono text-indigo-300">{m.product?.sku}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={m.type === 'IN' ? 'in' : m.type === 'OUT' ? 'out' : m.type === 'CHALLAN' ? 'confirmed' : 'adjustment'}>
                          {m.type}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`font-extrabold text-sm ${m.quantity > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-gray-300">
                        <div>{m.reason}</div>
                        {m.referenceId && (
                          <div className="text-[10px] text-gray-500 font-mono">Ref: {m.referenceId}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-gray-500" />
                          {m.createdBy?.name}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stock Adjustment Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Manual Stock Adjustment"
      >
        <form onSubmit={handleAdjustStock} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Select Product *</label>
            <select
              required
              value={adjData.productId}
              onChange={(e) => setAdjData({ ...adjData, productId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm bg-gray-900 text-gray-200"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — Stock: {p.stockQuantity}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Movement Type *</label>
              <select
                value={adjData.type}
                onChange={(e) => setAdjData({ ...adjData, type: e.target.value as MovementType })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm bg-gray-900 text-gray-200"
              >
                <option value="IN">IN (Stock Received / Added)</option>
                <option value="OUT">OUT (Damaged / Removed)</option>
                <option value="ADJUSTMENT">ADJUSTMENT (Audit Fix)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={adjData.quantity}
                onChange={(e) => setAdjData({ ...adjData, quantity: parseInt(e.target.value, 10) || 1 })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Reason / Description *</label>
            <input
              type="text"
              required
              value={adjData.reason}
              onChange={(e) => setAdjData({ ...adjData, reason: e.target.value })}
              placeholder="e.g., Inward Shipment #4928 or Damaged during unloading"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Reference ID (Optional)</label>
            <input
              type="text"
              value={adjData.referenceId}
              onChange={(e) => setAdjData({ ...adjData, referenceId: e.target.value })}
              placeholder="e.g., PO-8921 or AUDIT-2026"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl glass-panel hover:bg-gray-800 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAdj}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-glow-indigo disabled:opacity-50"
            >
              {submittingAdj ? 'Processing...' : 'Confirm Stock Adjustment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
