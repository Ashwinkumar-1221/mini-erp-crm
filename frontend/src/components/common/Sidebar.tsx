import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  FileText,
  UserCheck,
  BarChart3,
  PlusCircle
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { hasRole } = useAuth();

  const navItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']
    },
    {
      label: 'Customers CRM',
      path: '/customers',
      icon: Users,
      roles: ['ADMIN', 'SALES', 'ACCOUNTS']
    },
    {
      label: 'Products Catalog',
      path: '/products',
      icon: Package,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']
    },
    {
      label: 'Inventory & Stock',
      path: '/inventory',
      icon: Boxes,
      roles: ['ADMIN', 'WAREHOUSE', 'ACCOUNTS']
    },
    {
      label: 'Sales Challans',
      path: '/challans',
      icon: FileText,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']
    },
    {
      label: 'User Management',
      path: '/users',
      icon: UserCheck,
      roles: ['ADMIN']
    },
    {
      label: 'Reports & Audit',
      path: '/reports',
      icon: BarChart3,
      roles: ['ADMIN', 'ACCOUNTS']
    }
  ];

  return (
    <aside className="w-64 glass-panel border-r border-gray-800/60 p-4 flex flex-col justify-between hidden md:flex shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        {hasRole(['ADMIN', 'SALES']) && (
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <NavLink
              to="/challans/new"
              className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold shadow-glow-indigo transition-all duration-300"
            >
              <PlusCircle className="w-5 h-5" />
              <span>New Sales Challan</span>
            </NavLink>
          </motion.div>
        )}

        <motion.nav
          className="space-y-1.5"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } }
          }}
        >
          <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Main Navigation</p>
          {navItems.map((item) => {
            if (!hasRole(item.roles as any)) return null;

            return (
              <motion.div
                key={item.path}
                variants={{
                  hidden: { opacity: 0, x: -10 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } }
                }}
              >
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-colors duration-200 overflow-hidden group ${
                      isActive
                        ? 'text-indigo-300 font-semibold'
                        : 'text-gray-400 hover:text-gray-200'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active-pill"
                          className="absolute inset-0 rounded-xl bg-indigo-600/20 border border-indigo-500/40"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        />
                      )}
                      {!isActive && (
                        <span className="absolute inset-0 rounded-xl bg-gray-800/0 group-hover:bg-gray-800/50 transition-colors duration-200" />
                      )}
                      <item.icon className="w-5 h-5 relative z-10 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                      <span className="relative z-10">{item.label}</span>
                    </>
                  )}
                </NavLink>
              </motion.div>
            );
          })}
        </motion.nav>
      </div>

      <motion.div
        whileHover={{ scale: 1.02 }}
        className="p-4 rounded-xl glass-panel bg-indigo-950/20 border-indigo-500/20 text-xs text-gray-400"
      >
        <p className="font-semibold text-indigo-300 mb-1 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          System Status: Active
        </p>
        <p>PostgreSQL + Prisma Sync</p>
        <p className="mt-2 text-[10px] text-gray-500">v1.0.0 Production Build</p>
      </motion.div>
    </aside>
  );
};
