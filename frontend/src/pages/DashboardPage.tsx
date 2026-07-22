import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, Variants } from 'framer-motion';
import { apiRequest } from '../api/apiClient';
import { DashboardStats } from '../types';
import { Badge } from '../components/common/Badge';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  DollarSign,
  Users,
  AlertTriangle,
  FileCheck,
  TrendingUp,
  ArrowUpRight,
  Clock,
  Boxes,
  Sparkles
} from 'lucide-react';

const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
};

/** Lightweight count-up used only for the KPI headline numbers. Purely presentational. */
const AnimatedNumber: React.FC<{ value: number; format?: (n: number) => string; duration?: number }> = ({
  value,
  format = (n) => Math.round(n).toLocaleString('en-US'),
  duration = 900,
}) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf: number;
    let start: number | null = null;

    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <>{format(display)}</>;
};

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await apiRequest<DashboardStats>('/dashboard/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="p-6 space-y-6">
        <h2 className="text-xl font-bold text-white">Operations Dashboard</h2>
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  const { summary, chartData, recentMovements, pendingFollowUps } = stats;
  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1000);

  const kpiCards = [
    {
      key: 'revenue',
      label: 'Total Revenue',
      value: summary.totalRevenue,
      format: (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: 'From Confirmed Challans',
      subIcon: TrendingUp,
      subColor: 'text-emerald-400',
      icon: DollarSign,
      iconColor: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10 border-emerald-500/20',
      glow: 'shadow-glow-emerald',
      onClick: undefined as (() => void) | undefined,
    },
    {
      key: 'customers',
      label: 'Total CRM Customers',
      value: summary.totalCustomers,
      format: (n: number) => Math.round(n).toLocaleString('en-US'),
      sub: `${summary.customerStatusMap.CUSTOMER || 0} Active Customers`,
      subColor: 'text-indigo-400',
      icon: Users,
      iconColor: 'text-indigo-400',
      iconBg: 'bg-indigo-500/10 border-indigo-500/20',
      glow: 'shadow-glow-indigo',
      onClick: () => navigate('/customers'),
    },
    {
      key: 'lowstock',
      label: 'Low Stock Items',
      value: summary.lowStockCount,
      format: (n: number) => Math.round(n).toLocaleString('en-US'),
      sub: summary.lowStockCount > 0 ? 'Requires Stock Replenishment' : 'All Stock Levels Healthy',
      subColor: 'text-amber-300/80',
      valueColor: 'text-amber-400',
      icon: AlertTriangle,
      iconColor: 'text-amber-400',
      iconBg: 'bg-amber-500/10 border-amber-500/20',
      glow: '',
      onClick: () => navigate('/inventory'),
    },
    {
      key: 'challans',
      label: 'Confirmed Challans',
      value: summary.challanStatusMap.CONFIRMED || 0,
      format: (n: number) => Math.round(n).toLocaleString('en-US'),
      sub: `${summary.challanStatusMap.DRAFT || 0} Pending Drafts`,
      subColor: 'text-gray-400',
      icon: FileCheck,
      iconColor: 'text-purple-400',
      iconBg: 'bg-purple-500/10 border-purple-500/20',
      glow: '',
      onClick: () => navigate('/challans'),
    },
  ];

  return (
    <div className="relative">
      {/* Subtle animated dashboard background — scoped to this page only */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <motion.div
          className="absolute -top-24 left-[8%] w-96 h-96 rounded-full bg-indigo-600/10 blur-3xl"
          animate={{ opacity: [0.25, 0.45, 0.25], scale: [1, 1.06, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-1/3 right-[5%] w-96 h-96 rounded-full bg-emerald-500/8 blur-3xl"
          animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.08, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
        />
        <motion.div
          className="absolute bottom-0 left-1/3 w-96 h-96 rounded-full bg-purple-500/8 blur-3xl"
          animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.05, 1] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 2.4 }}
        />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-6 space-y-8 max-w-7xl mx-auto"
      >
        {/* Top Header */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.25em] text-indigo-400/80 uppercase mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> Live Overview
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Operations Executive Dashboard</h1>
            <p className="text-sm text-gray-400 mt-1">Real-time Mini ERP + CRM metrics &amp; inventory health</p>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/challans/new')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold shadow-glow-indigo text-sm transition-colors"
            >
              + Create Challan
            </motion.button>
          </div>
        </motion.div>

        {/* KPI Cards Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {kpiCards.map((card) => {
            const CardIcon = card.icon;
            const SubIcon = card.subIcon;
            return (
              <motion.div
                key={card.key}
                onClick={card.onClick}
                whileHover={{ y: -4, scale: 1.015 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className={`glass-panel p-5 rounded-2xl relative overflow-hidden ${card.onClick ? 'cursor-pointer' : ''}`}
              >
                <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-white/[0.02] blur-2xl pointer-events-none" />
                <div className="flex items-center justify-between relative">
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{card.label}</p>
                    <h3 className={`text-2xl font-extrabold mt-1 ${card.valueColor || 'text-white'}`}>
                      <AnimatedNumber value={card.value} format={card.format} />
                    </h3>
                    <p className={`text-xs mt-1.5 flex items-center gap-1 font-medium ${card.subColor}`}>
                      {SubIcon && <SubIcon className="w-3.5 h-3.5" />}
                      {card.sub}
                    </p>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.12, rotate: 6 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 14 }}
                    className={`p-3 rounded-xl border ${card.iconBg} ${card.iconColor} ${card.glow}`}
                  >
                    <CardIcon className="w-6 h-6" />
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Analytics & Charts Row */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales Trend SVG Bar Chart */}
          <div className="lg:col-span-2 glass-panel glass-panel-hover p-6 rounded-2xl border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-base text-white tracking-tight">Monthly Revenue Performance</h3>
                <p className="text-xs text-gray-400 mt-0.5">Confirmed Sales Challans Trend</p>
              </div>
              <span className="text-xs text-indigo-400 font-semibold px-2.5 py-1 rounded-lg bg-indigo-500/10">
                6 Month View
              </span>
            </div>

            <div className="h-64 flex items-end justify-between gap-4 pt-8 pb-2 px-2 border-b border-gray-800">
              {chartData.map((item, index) => {
                const heightPercent = Math.max((item.revenue / maxRevenue) * 100, 8);
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2 group relative">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-gray-900 text-xs text-emerald-400 px-2 py-1 rounded border border-gray-700 pointer-events-none whitespace-nowrap z-20">
                      ${item.revenue.toLocaleString()}
                    </div>
                    <div className="w-full bg-gray-800/60 rounded-t-lg overflow-hidden flex items-end h-full">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPercent}%` }}
                        transition={{ duration: 0.7, delay: index * 0.06, ease: easeOut }}
                        className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 group-hover:from-indigo-500 group-hover:to-emerald-400 transition-colors duration-500 rounded-t-lg shadow-glow-indigo"
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-400">{item.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Challan & Customer Status Breakdown */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-gray-800 space-y-6">
            <div>
              <h3 className="font-bold text-base text-white mb-1 tracking-tight">Customer CRM Distribution</h3>
              <p className="text-xs text-gray-400 mb-4">Pipeline lead stages</p>
              <div className="space-y-3">
                {Object.entries(summary.customerStatusMap).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Badge variant={status.toLowerCase() as any}>{status}</Badge>
                    </div>
                    <span className="font-bold text-white">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-800">
              <h3 className="font-bold text-base text-white mb-1 tracking-tight">Sales Challan Breakdown</h3>
              <div className="mt-3 space-y-3">
                {Object.entries(summary.challanStatusMap).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-medium">{status}</span>
                    <span className="font-bold text-gray-200">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Audit Logs & Reminders Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Stock Movement Audit Stream */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Boxes className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white tracking-tight">Recent Stock Movement Logs</h3>
              </div>
              <button
                onClick={() => navigate('/inventory')}
                className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
              >
                <span>View All</span> <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {recentMovements.length === 0 ? (
                <p className="text-xs text-gray-500">No stock movements recorded yet.</p>
              ) : (
                recentMovements.map((mv, idx) => (
                  <motion.div
                    key={mv.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.04, ease: easeOut }}
                    whileHover={{ x: 2 }}
                    className="p-3 rounded-xl bg-gray-900/60 border border-gray-800/80 flex items-center justify-between transition-colors hover:border-indigo-500/30"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-gray-200">{mv.product?.name}</span>
                        <span className="text-xs text-gray-500 font-mono">({mv.product?.sku})</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{mv.reason}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant={mv.type === 'IN' ? 'in' : mv.type === 'OUT' ? 'out' : 'adjustment'}>
                        {mv.type}: {mv.quantity > 0 ? `+${mv.quantity}` : mv.quantity}
                      </Badge>
                      <p className="text-[10px] text-gray-500 mt-1">By {mv.createdBy?.name}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Pending Follow-up Reminders */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base text-white tracking-tight">Pending CRM Follow-ups</h3>
              </div>
              <button
                onClick={() => navigate('/customers')}
                className="text-xs text-amber-400 hover:underline flex items-center gap-1"
              >
                <span>Manage</span> <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {pendingFollowUps.length === 0 ? (
                <p className="text-xs text-gray-500">No pending follow-ups scheduled.</p>
              ) : (
                pendingFollowUps.map((note, idx) => (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.04, ease: easeOut }}
                    whileHover={{ x: 2 }}
                    className="p-3 rounded-xl bg-gray-900/60 border border-gray-800/80 flex items-center justify-between transition-colors hover:border-amber-500/30"
                  >
                    <div>
                      <span className="font-semibold text-sm text-indigo-300">{note.customer?.company || note.customer?.name}</span>
                      <p className="text-xs text-gray-300 mt-0.5 line-clamp-1">{note.content}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-semibold text-amber-400 block">
                        {new Date(note.followUpDate).toLocaleDateString()}
                      </span>
                      <span className="text-[10px] text-gray-500">Assignee: {note.createdBy?.name}</span>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
