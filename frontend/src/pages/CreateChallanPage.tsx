import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/apiClient';
import { Customer, Product } from '../types';
import { useToast } from '../context/ToastContext';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  FileText,
  Plus,
  Trash2,
  AlertTriangle,
  ArrowLeft,
  Building2,
  Package,
  DollarSign,
  CheckCircle2
} from 'lucide-react';

interface SelectedItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export const CreateChallanPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCustomerId = searchParams.get('customerId') || '';

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(initialCustomerId);
  const [items, setItems] = useState<SelectedItem[]>([]);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'CONFIRMED'>('DRAFT');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      setLoading(true);
      const [cRes, pRes] = await Promise.all([
        apiRequest('/customers?limit=100'),
        apiRequest('/products?status=ACTIVE&limit=100')
      ]);

      setCustomers(cRes.customers);
      setProducts(pRes.products);

      if (cRes.customers.length > 0 && !selectedCustomerId) {
        setSelectedCustomerId(cRes.customers[0].id);
      }

      if (pRes.products.length > 0) {
        setItems([
          {
            productId: pRes.products[0].id,
            quantity: 1,
            unitPrice: pRes.products[0].unitPrice
          }
        ]);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to initialize challan form', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItemRow = () => {
    if (products.length === 0) return;
    const defaultProd = products[0];
    setItems((prev) => [
      ...prev,
      {
        productId: defaultProd.id,
        quantity: 1,
        unitPrice: defaultProd.unitPrice
      }
    ]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length === 1) {
      showToast('A Sales Challan must contain at least one line item', 'warning');
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProductChange = (index: number, productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    setItems((prev) =>
      prev.map((item, i) => {
        if (i === index) {
          return {
            ...item,
            productId,
            unitPrice: prod.unitPrice
          };
        }
        return item;
      })
    );
  };

  const handleQuantityChange = (index: number, qty: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i === index) {
          return { ...item, quantity: Math.max(1, qty) };
        }
        return item;
      })
    );
  };

  const handleUnitPriceChange = (index: number, price: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i === index) {
          return { ...item, unitPrice: Math.max(0, price) };
        }
        return item;
      })
    );
  };

  // Grand Total calculation
  const grandTotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  // Check for anti-negative stock issues if Status is CONFIRMED
  const stockErrors: string[] = [];
  if (status === 'CONFIRMED') {
    items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod && prod.stockQuantity < item.quantity) {
        stockErrors.push(
          `Product '${prod.name}' has only ${prod.stockQuantity} units in stock, but ${item.quantity} are requested.`
        );
      }
    });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      showToast('Please select a customer', 'warning');
      return;
    }

    if (status === 'CONFIRMED' && stockErrors.length > 0) {
      showToast(stockErrors[0], 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/challans', {
        method: 'POST',
        body: {
          customerId: selectedCustomerId,
          items,
          notes,
          status
        }
      });

      showToast(`Sales Challan ${res.challan.challanNumber} created successfully!`, 'success');
      navigate('/challans');
    } catch (err: any) {
      showToast(err.message || 'Failed to create sales challan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Top Navigation */}
      <button
        onClick={() => navigate('/challans')}
        className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Challans List
      </button>

      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <FileText className="w-6 h-6 text-indigo-400" />
          Create New Delivery Sales Challan
        </h1>
        <p className="text-sm text-gray-400">Generate multi-item delivery voucher with product snapshots</p>
      </div>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer & Settings Section */}
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-400" /> Customer & Order Parameters
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Select Customer Company *</label>
              <select
                required
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm bg-gray-900 text-gray-200"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company} ({c.name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Initial Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'CONFIRMED')}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm bg-gray-900 text-gray-200"
              >
                <option value="DRAFT">DRAFT (No Immediate Stock Deduction)</option>
                <option value="CONFIRMED">CONFIRMED (Deduct Inventory Stock Immediately)</option>
              </select>
            </div>
          </div>

          {/* Warning Banner if Stock Issue */}
          {status === 'CONFIRMED' && stockErrors.length > 0 && (
            <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold text-rose-300">
                <AlertTriangle className="w-4 h-4" /> Insufficient Stock Alert
              </div>
              {stockErrors.map((err, i) => (
                <p key={i}>• {err}</p>
              ))}
            </div>
          )}
        </div>

        {/* Multi-Item Builder */}
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-400" /> Line Item Builder & Pricing Snapshots
            </h3>

            <button
              type="button"
              onClick={handleAddItemRow}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Line Item
            </button>
          </div>

          {/* Items Table */}
          <div className="space-y-3">
            {items.map((item, idx) => {
              const selectedProd = products.find((p) => p.id === item.productId);
              const subtotal = item.quantity * item.unitPrice;
              const hasStockErr = selectedProd && selectedProd.stockQuantity < item.quantity;

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center gap-4 transition-all ${
                    hasStockErr && status === 'CONFIRMED'
                      ? 'bg-rose-950/20 border-rose-500/40'
                      : 'bg-gray-900/60 border-gray-800'
                  }`}
                >
                  <span className="font-bold text-xs text-gray-500 w-6">#{idx + 1}</span>

                  <div className="flex-1 w-full">
                    <label className="block text-[10px] uppercase text-gray-400 font-semibold mb-1">Product</label>
                    <select
                      value={item.productId}
                      onChange={(e) => handleProductChange(idx, e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-gray-900 text-gray-200"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku}) — Stock: {p.stockQuantity} Available
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-full md:w-28">
                    <label className="block text-[10px] uppercase text-gray-400 font-semibold mb-1">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(idx, parseInt(e.target.value, 10) || 1)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                    />
                  </div>

                  <div className="w-full md:w-32">
                    <label className="block text-[10px] uppercase text-gray-400 font-semibold mb-1">Unit Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => handleUnitPriceChange(idx, parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                    />
                  </div>

                  <div className="w-full md:w-32 text-right">
                    <label className="block text-[10px] uppercase text-gray-400 font-semibold mb-1">Line Subtotal</label>
                    <span className="font-bold text-emerald-400 text-sm block py-1.5">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItemRow(idx)}
                    className="p-2 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors self-end md:self-center"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Order Summary & Notes */}
          <div className="pt-4 border-t border-gray-800 grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Dispatch Remarks / Internal Notes</label>
              <textarea
                rows={3}
                placeholder="e.g. Delivery dock instructions, payment terms, or courier tracking #..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="p-4 rounded-xl glass-panel bg-indigo-950/30 border-indigo-500/30 text-right space-y-1">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Grand Total Amount</span>
              <span className="text-3xl font-extrabold text-emerald-400 block">${grandTotal.toFixed(2)}</span>
              <span className="text-[10px] text-gray-400 block">Includes auto-generated Challan # snapshot</span>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/challans')}
            className="px-5 py-2.5 rounded-xl glass-panel hover:bg-gray-800 text-sm font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || (status === 'CONFIRMED' && stockErrors.length > 0)}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-sm shadow-glow-indigo disabled:opacity-50 transition-all flex items-center gap-2"
          >
            {submitting ? 'Generating Challan...' : `Generate Sales Challan (${status})`}
          </button>
        </div>
      </form>
    </div>
  );
};
