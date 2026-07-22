import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/apiClient';
import { SalesChallan, ChallanStatus, Pagination } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { ChallanModal } from '../components/common/ChallanModal';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  FileText,
  Search,
  Plus,
  Printer,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Building2,
  Calendar
} from 'lucide-react';

export const ChallansPage: React.FC = () => {
  const [challans, setChallans] = useState<SalesChallan[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Selected Challan for Modal
  const [selectedChallan, setSelectedChallan] = useState<SalesChallan | null>(null);

  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchChallans(1);
  }, [search, statusFilter]);

  const fetchChallans = async (page: number = 1) => {
    try {
      setLoading(true);
      const query = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        search,
        status: statusFilter
      });

      const res = await apiRequest(`/challans?${query.toString()}`);
      setChallans(res.challans);
      setPagination(res.pagination);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch sales challans', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetailModal = async (id: string) => {
    try {
      const res = await apiRequest(`/challans/${id}`);
      setSelectedChallan(res.challan);
    } catch (err: any) {
      showToast(err.message || 'Failed to load challan details', 'error');
    }
  };

  const handleStatusChange = async (id: string, newStatus: 'CONFIRMED' | 'CANCELLED', e: React.MouseEvent) => {
    e.stopPropagation();
    if (newStatus === 'CANCELLED' && !window.confirm('Are you sure you want to cancel this confirmed sales challan? Inventory will be restored.')) {
      return;
    }

    try {
      await apiRequest(`/challans/${id}/status`, {
        method: 'PATCH',
        body: { status: newStatus }
      });
      showToast(`Challan status updated to ${newStatus}`, 'success');
      fetchChallans(pagination.page);
    } catch (err: any) {
      showToast(err.message || 'Failed to update challan status', 'error');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-400" />
            Sales Delivery Challan Portal
          </h1>
          <p className="text-sm text-gray-400">Issue delivery challans, product snapshots & stock deductions</p>
        </div>

        {hasRole(['ADMIN', 'SALES']) && (
          <button
            onClick={() => navigate('/challans/new')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-glow-indigo transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Challan</span>
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="glass-panel p-4 rounded-2xl border border-gray-800 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Challan # (e.g. CH-2026-0001) or Customer Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
          />
        </div>

        <div className="w-full md:w-48">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl glass-input text-sm bg-gray-900 text-gray-200"
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">DRAFT</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="glass-panel rounded-2xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900/50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Challan #</th>
                  <th className="py-3.5 px-4">Customer Company</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Grand Total</th>
                  <th className="py-3.5 px-4 text-center">Items</th>
                  <th className="py-3.5 px-4">Date Issued</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-sm">
                {challans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500 text-sm">
                      No sales delivery challans found.
                    </td>
                  </tr>
                ) : (
                  challans.map((ch) => (
                    <tr
                      key={ch.id}
                      onClick={() => handleOpenDetailModal(ch.id)}
                      className="hover:bg-gray-800/40 transition-colors cursor-pointer group"
                    >
                      <td className="py-4 px-4 font-mono font-bold text-sm text-indigo-300 group-hover:underline">
                        {ch.challanNumber}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-bold text-white flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-gray-500" />
                          {ch.customer?.company || 'N/A'}
                        </div>
                        <div className="text-xs text-gray-400">{ch.customer?.name}</div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge
                          variant={
                            ch.status === 'CONFIRMED'
                              ? 'confirmed'
                              : ch.status === 'DRAFT'
                              ? 'draft'
                              : 'cancelled'
                          }
                        >
                          {ch.status}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 text-right font-bold text-emerald-400 text-base">
                        ${ch.totalAmount.toFixed(2)}
                      </td>
                      <td className="py-4 px-4 text-center text-xs font-semibold text-gray-300">
                        {ch._count?.items || 0} Line Items
                      </td>
                      <td className="py-4 px-4 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(ch.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 text-right space-x-2">
                        {ch.status === 'DRAFT' && hasRole(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']) && (
                          <button
                            onClick={(e) => handleStatusChange(ch.id, 'CONFIRMED', e)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
                            title="Confirm Challan & Deduct Inventory Stock"
                          >
                            Confirm
                          </button>
                        )}
                        {ch.status === 'CONFIRMED' && hasRole(['ADMIN', 'WAREHOUSE', 'ACCOUNTS']) && (
                          <button
                            onClick={(e) => handleStatusChange(ch.id, 'CANCELLED', e)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 transition-colors"
                            title="Cancel Challan & Restore Inventory Stock"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDetailModal(ch.id);
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                          title="View / Print Challan"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total challans)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => fetchChallans(pagination.page - 1)}
                  className="px-3 py-1.5 rounded-lg glass-panel hover:bg-gray-800 disabled:opacity-40 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchChallans(pagination.page + 1)}
                  className="px-3 py-1.5 rounded-lg glass-panel hover:bg-gray-800 disabled:opacity-40 flex items-center gap-1"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Printable Challan Modal */}
      <ChallanModal
        challan={selectedChallan}
        onClose={() => setSelectedChallan(null)}
      />
    </div>
  );
};
