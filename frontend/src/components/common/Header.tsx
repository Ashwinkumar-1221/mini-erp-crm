import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { Badge } from './Badge';
import { LogOut, Layers } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();

  const getRoleVariant = (role?: string) => {
    switch (role) {
      case 'ADMIN': return 'admin';
      case 'SALES': return 'sales';
      case 'WAREHOUSE': return 'warehouse';
      case 'ACCOUNTS': return 'accounts';
      default: return 'lead';
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-30 h-16 glass-panel border-b border-gray-800/60 px-6 flex items-center justify-between relative"
    >
      {/* Subtle bottom accent glow */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

      <div className="flex items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.08, rotate: 3 }}
          transition={{ type: 'spring', stiffness: 320, damping: 16 }}
          className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white shadow-glow-indigo"
        >
          <Layers className="w-5 h-5" />
        </motion.div>
        <div className="hidden sm:block">
          <h1 className="font-bold text-lg text-white leading-none tracking-tight">
            ApexERP <span className="text-indigo-400 font-normal text-sm">&amp; CRM</span>
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">Enterprise Operations Portal</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <div className="flex items-center gap-3 pl-4 border-l border-gray-800">
            <motion.div
              whileHover={{ scale: 1.08 }}
              transition={{ type: 'spring', stiffness: 320, damping: 16 }}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-900 to-gray-800 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold text-sm shadow-inner"
            >
              {user.name.charAt(0)}
            </motion.div>
            <div className="hidden md:block text-left">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-100 tracking-tight">{user.name}</span>
                <Badge variant={getRoleVariant(user.role)}>{user.role}</Badge>
              </div>
              <span className="text-xs text-gray-400">{user.email}</span>
            </div>
            <motion.button
              onClick={logout}
              whileHover={{ scale: 1.08, rotate: -6 }}
              whileTap={{ scale: 0.92 }}
              className="p-2 rounded-xl text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors ml-2"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </motion.button>
          </div>
        )}
      </div>
    </motion.header>
  );
};
