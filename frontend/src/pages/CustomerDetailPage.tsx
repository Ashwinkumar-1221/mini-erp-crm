import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/apiClient';
import { Customer, FollowUpNote, SalesChallan } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Plus,
  CheckCircle2,
  Clock,
  ArrowLeft,
  FileText,
  UserCheck
} from 'lucide-react';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  // Follow up state
  const [noteContent, setNoteContent] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  const { hasRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) fetchCustomerDetail();
  }, [id]);

  const fetchCustomerDetail = async () => {
    try {
      setLoading(true);
      const res = await apiRequest(`/customers/${id}`);
      setCustomer(res.customer);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch customer details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent || !followUpDate) {
      showToast('Please enter note content and follow-up date', 'warning');
      return;
    }

    setSubmittingNote(true);
    try {
      await apiRequest(`/customers/${id}/followups`, {
        method: 'POST',
        body: {
          content: noteContent,
          followUpDate
        }
      });
      showToast('Follow-up note added', 'success');
      setNoteContent('');
      setFollowUpDate('');
      fetchCustomerDetail();
    } catch (err: any) {
      showToast(err.message || 'Failed to add follow-up note', 'error');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleToggleNoteStatus = async (noteId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'PENDING' ? 'COMPLETED' : 'PENDING';
    try {
      await apiRequest(`/customers/followups/${noteId}/status`, {
        method: 'PATCH',
        body: { status: newStatus }
      });
      showToast(`Follow-up note marked as ${newStatus}`, 'success');
      fetchCustomerDetail();
    } catch (err: any) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  if (loading || !customer) {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Top Bar */}
      <button
        onClick={() => navigate('/customers')}
        className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Customers
      </button>

      {/* Customer Profile Card */}
      <div className="glass-panel p-6 rounded-2xl border border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-900 to-indigo-600 border border-indigo-400/30 flex items-center justify-center text-white font-bold text-xl shadow-glow-indigo">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-white tracking-tight">{customer.company}</h1>
              <Badge variant={customer.status.toLowerCase() as any}>{customer.status}</Badge>
            </div>
            <p className="text-sm text-gray-300 font-medium mt-0.5">Primary Contact: {customer.name}</p>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-gray-400">
              <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-gray-500" /> {customer.email}</span>
              <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-gray-500" /> {customer.phone}</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-gray-500" /> {customer.address || 'No address specified'}</span>
            </div>
          </div>
        </div>

        {hasRole(['ADMIN', 'SALES']) && (
          <button
            onClick={() => navigate(`/challans/new?customerId=${customer.id}`)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-glow-indigo transition-all shrink-0"
          >
            + Create Challan for Customer
          </button>
        )}
      </div>

      {/* Grid: Follow Up Notes & Sales History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Follow Ups Timeline Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Add Follow-Up Form */}
          {hasRole(['ADMIN', 'SALES']) && (
            <div className="glass-panel p-5 rounded-2xl border border-gray-800">
              <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" /> Add Follow-Up Note & Reminder
              </h3>
              <form onSubmit={handleAddFollowUp} className="space-y-3">
                <textarea
                  rows={2}
                  required
                  placeholder="Record customer discussion, requirements, or next steps..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-sm"
                />
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      required
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="px-3 py-1.5 rounded-xl glass-input text-xs bg-gray-900 text-gray-200"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingNote}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-glow-indigo transition-all disabled:opacity-50"
                  >
                    {submittingNote ? 'Saving...' : 'Save Follow-Up'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Notes History List */}
          <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-400" /> Follow-Up Timeline & History
            </h3>

            <div className="space-y-3">
              {(!customer.followUpNotes || customer.followUpNotes.length === 0) ? (
                <p className="text-xs text-gray-500 py-4 text-center">No follow-up notes recorded yet.</p>
              ) : (
                customer.followUpNotes.map((note) => (
                  <div
                    key={note.id}
                    className={`p-4 rounded-xl border transition-all ${
                      note.status === 'COMPLETED'
                        ? 'bg-emerald-950/20 border-emerald-500/20'
                        : 'bg-gray-900/60 border-gray-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-sm text-gray-200 leading-relaxed">{note.content}</p>
                        <div className="flex items-center gap-3 text-xs text-gray-400 pt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-gray-500" />
                            Target: {new Date(note.followUpDate).toLocaleDateString()}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-gray-500" />
                            By {note.createdBy?.name || 'Staff'}
                          </span>
                        </div>
                      </div>

                      {hasRole(['ADMIN', 'SALES']) && (
                        <button
                          onClick={() => handleToggleNoteStatus(note.id, note.status)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
                            note.status === 'COMPLETED'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                          }`}
                        >
                          {note.status === 'COMPLETED' ? '✓ Completed' : 'Mark Done'}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Sales Challan History */}
        <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" /> Recent Sales Challans
          </h3>

          <div className="space-y-3">
            {(!customer.salesChallans || customer.salesChallans.length === 0) ? (
              <p className="text-xs text-gray-500 py-4 text-center">No challans issued for this customer yet.</p>
            ) : (
              customer.salesChallans.map((ch: SalesChallan) => (
                <div
                  key={ch.id}
                  onClick={() => navigate('/challans')}
                  className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-indigo-500/40 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs font-bold text-indigo-300">{ch.challanNumber}</span>
                    <Badge variant={ch.status.toLowerCase() as any}>{ch.status}</Badge>
                  </div>
                  <div className="flex justify-between items-center text-xs mt-2">
                    <span className="text-gray-400">{new Date(ch.createdAt).toLocaleDateString()}</span>
                    <span className="font-bold text-emerald-400">${ch.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
