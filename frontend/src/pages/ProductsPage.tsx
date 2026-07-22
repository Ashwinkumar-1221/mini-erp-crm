import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/apiClient';
import { Product, Pagination } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  Package,
  Search,
  Plus,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  Tag,
  DollarSign
} from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    category: 'General',
    unitPrice: 0,
    stockQuantity: 0,
    minStockThreshold: 5,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE'
  });

  const { hasRole } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    fetchProducts(1);
  }, [search, categoryFilter]);

  const fetchProducts = async (page: number = 1) => {
    try {
      setLoading(true);
      const query = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        search,
        category: categoryFilter
      });

      const res = await apiRequest(`/products?${query.toString()}`);
      setProducts(res.products);
      setPagination(res.pagination);
    } catch (err: any) {
      showToast(err.message || 'Failed to load product catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      sku: '',
      name: '',
      description: '',
      category: 'General',
      unitPrice: 0,
      stockQuantity: 0,
      minStockThreshold: 5,
      status: 'ACTIVE'
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      sku: product.sku,
      name: product.name,
      description: product.description || '',
      category: product.category,
      unitPrice: product.unitPrice,
      stockQuantity: product.stockQuantity,
      minStockThreshold: product.minStockThreshold,
      status: product.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await apiRequest(`/products/${editingProduct.id}`, {
          method: 'PUT',
          body: formData
        });
        showToast('Product updated successfully', 'success');
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: formData
        });
        showToast('Product created successfully', 'success');
      }
      setIsModalOpen(false);
      fetchProducts(pagination.page);
    } catch (err: any) {
      showToast(err.message || 'Product operation failed', 'error');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete product '${name}'?`)) return;

    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted successfully', 'success');
      fetchProducts(pagination.page);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete product', 'error');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Package className="w-6 h-6 text-indigo-400" />
            Product Catalog Master
          </h1>
          <p className="text-sm text-gray-400">SKU pricing, categories & inventory stock status</p>
        </div>

        {hasRole(['ADMIN', 'WAREHOUSE']) && (
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-glow-indigo transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="glass-panel p-4 rounded-2xl border border-gray-800 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by SKU, product name, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
          />
        </div>

        <div className="w-full md:w-52">
          <input
            type="text"
            placeholder="Filter Category..."
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl glass-input text-sm"
          />
        </div>
      </div>

      {/* Product List Table */}
      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="glass-panel rounded-2xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900/50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">SKU Code</th>
                  <th className="py-3.5 px-4">Product Name & Category</th>
                  <th className="py-3.5 px-4 text-right">Unit Price</th>
                  <th className="py-3.5 px-4 text-center">Stock Level</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-sm">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500 text-sm">
                      No products found in catalog.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const isLowStock = p.stockQuantity <= p.minStockThreshold;
                    return (
                      <tr key={p.id} className="hover:bg-gray-800/40 transition-colors">
                        <td className="py-4 px-4 font-mono font-bold text-xs text-indigo-300">
                          {p.sku}
                        </td>
                        <td className="py-4 px-4">
                          <h4 className="font-bold text-white">{p.name}</h4>
                          <p className="text-xs text-gray-400 line-clamp-1">{p.description}</p>
                          <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-gray-400 bg-gray-800 px-2 py-0.5 rounded border border-gray-700">
                            <Tag className="w-2.5 h-2.5" /> {p.category}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right font-bold text-emerald-400">
                          ${p.unitPrice.toFixed(2)}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="inline-flex flex-col items-center">
                            <span
                              className={`font-bold text-sm ${
                                isLowStock ? 'text-amber-400' : 'text-gray-200'
                              }`}
                            >
                              {p.stockQuantity} Units
                            </span>
                            {isLowStock && (
                              <span className="text-[10px] text-amber-400/90 font-medium flex items-center gap-0.5">
                                <AlertTriangle className="w-3 h-3" /> Min: {p.minStockThreshold}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge variant={p.status === 'ACTIVE' ? 'active' : 'inactive'}>
                            {p.status}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-right space-x-2">
                          {hasRole(['ADMIN', 'WAREHOUSE']) && (
                            <button
                              onClick={() => handleOpenEditModal(p)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-300 hover:bg-gray-800 transition-colors"
                              title="Edit Product"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          {hasRole(['ADMIN']) && (
                            <button
                              onClick={() => handleDelete(p.id, p.name)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              title="Delete Product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total products)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => fetchProducts(pagination.page - 1)}
                  className="px-3 py-1.5 rounded-lg glass-panel hover:bg-gray-800 disabled:opacity-40 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchProducts(pagination.page + 1)}
                  className="px-3 py-1.5 rounded-lg glass-panel hover:bg-gray-800 disabled:opacity-40 flex items-center gap-1"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product Catalog Item' : 'Add New Product to Catalog'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">SKU Code *</label>
              <input
                type="text"
                required
                disabled={!!editingProduct}
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="PRD-HVAC-001"
                className="w-full px-3 py-2 rounded-xl glass-input text-sm uppercase disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Category *</label>
              <input
                type="text"
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="HVAC Equipment"
                className="w-full px-3 py-2 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Product Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Industrial Air Compressor 500HP"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Technical specs, dimensions, material grade..."
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Unit Price ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm"
              />
            </div>
            {!editingProduct && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Initial Stock</label>
                <input
                  type="number"
                  value={formData.stockQuantity}
                  onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value, 10) || 0 })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Min Threshold</label>
              <input
                type="number"
                value={formData.minStockThreshold}
                onChange={(e) => setFormData({ ...formData, minStockThreshold: parseInt(e.target.value, 10) || 0 })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          {editingProduct && (
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl glass-input text-sm bg-gray-900 text-gray-200"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          )}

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
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-glow-indigo"
            >
              {editingProduct ? 'Save Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
