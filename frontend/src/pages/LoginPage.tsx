import React, { useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../api/apiClient';
import {
  Layers,
  Shield,
  ArrowRight,
  UserCheck,
  Sparkles,
  Box,
  Lock,
  Mail,
  Loader2,
  Diamond,
  Hexagon,
} from 'lucide-react';

const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.09, delayChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: easeOut } },
};

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password }
      });

      login(res.token, res.user);
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      navigate('/dashboard');
    } catch (err: any) {
      showToast(err.message || 'Invalid login credentials', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const setDemoCredentials = (role: 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS') => {
    switch (role) {
      case 'ADMIN':
        setEmail('admin@erp.com');
        setPassword('Admin@123456');
        break;
      case 'SALES':
        setEmail('sales@erp.com');
        setPassword('Sales@123456');
        break;
      case 'WAREHOUSE':
        setEmail('warehouse@erp.com');
        setPassword('Warehouse@123456');
        break;
      case 'ACCOUNTS':
        setEmail('accounts@erp.com');
        setPassword('Accounts@123456');
        break;
    }
    showToast(`Loaded demo credentials for ${role} role`, 'info');
  };

  const demoRoles: Array<{
    role: 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';
    label: string;
    emoji: string;
    dot: string;
    text: string;
    bg: string;
    border: string;
  }> = [
    { role: 'ADMIN', label: 'Admin', emoji: '👑', dot: 'bg-purple-400', text: 'text-purple-300', bg: 'bg-purple-500/10 hover:bg-purple-500/20', border: 'border-purple-500/30' },
    { role: 'SALES', label: 'Sales Rep', emoji: '💼', dot: 'bg-indigo-400', text: 'text-indigo-300', bg: 'bg-indigo-500/10 hover:bg-indigo-500/20', border: 'border-indigo-500/30' },
    { role: 'WAREHOUSE', label: 'Warehouse', emoji: '📦', dot: 'bg-amber-400', text: 'text-amber-300', bg: 'bg-amber-500/10 hover:bg-amber-500/20', border: 'border-amber-500/30' },
    { role: 'ACCOUNTS', label: 'Accounts', emoji: '💳', dot: 'bg-emerald-400', text: 'text-emerald-300', bg: 'bg-emerald-500/10 hover:bg-emerald-500/20', border: 'border-emerald-500/30' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#090D16]">
      {/* Animated Gradient Mesh Backdrop */}
      <div
        className="absolute inset-0 z-0 opacity-70 animate-gradient-pan pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(120deg, rgba(99,102,241,0.16) 0%, rgba(139,92,246,0.12) 25%, rgba(9,13,22,0) 50%, rgba(16,185,129,0.10) 75%, rgba(99,102,241,0.14) 100%)',
        }}
      />

      {/* Large Ambient Glow Orbs */}
      <motion.div
        className="absolute top-10 left-[10%] w-72 h-72 rounded-full bg-gradient-to-tr from-indigo-600/20 to-purple-600/20 blur-3xl pointer-events-none"
        animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.08, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-14 right-[10%] w-80 h-80 rounded-full bg-gradient-to-tr from-emerald-500/15 to-indigo-600/15 blur-3xl pointer-events-none"
        animate={{ opacity: [0.25, 0.55, 0.25], scale: [1, 1.1, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      />

      {/* Floating Geometric Ornaments — slow motion drift */}
      <motion.div
        className="absolute top-1/4 left-10 w-24 h-24 rounded-3xl glass-panel border-indigo-500/20 pointer-events-none hidden lg:flex items-center justify-center text-indigo-400/40"
        animate={{ y: [0, -18, 0], rotate: [0, 6, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Box className="w-10 h-10" />
      </motion.div>
      <motion.div
        className="absolute bottom-1/4 right-12 w-28 h-28 rounded-full glass-panel border-emerald-500/20 pointer-events-none hidden lg:flex items-center justify-center text-emerald-400/40"
        animate={{ y: [0, 16, 0], rotate: [0, -8, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkles className="w-12 h-12" />
      </motion.div>
      <motion.div
        className="absolute top-1/3 right-1/4 w-16 h-16 rounded-2xl glass-panel border-purple-500/20 pointer-events-none hidden lg:flex items-center justify-center text-purple-400/30"
        animate={{ y: [0, -14, 0], rotate: [0, 10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
      >
        <Lock className="w-6 h-6" />
      </motion.div>
      <motion.div
        className="absolute top-16 right-1/3 w-14 h-14 rounded-xl glass-panel border-indigo-500/20 pointer-events-none hidden lg:flex items-center justify-center text-indigo-300/30"
        animate={{ y: [0, 12, 0], rotate: [0, -12, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      >
        <Hexagon className="w-6 h-6" />
      </motion.div>
      <motion.div
        className="absolute bottom-16 left-1/4 w-12 h-12 rounded-full glass-panel border-purple-500/20 pointer-events-none hidden lg:flex items-center justify-center text-purple-300/30"
        animate={{ y: [0, -10, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      >
        <Diamond className="w-5 h-5" />
      </motion.div>

      {/* Main Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: easeOut }}
        className="w-full max-w-md glass-panel rounded-3xl p-8 border border-gray-800/80 shadow-2xl z-10 relative"
      >
        {/* Top Glow Accent */}
        <div className="absolute -top-px left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
        {/* Soft outer luxe ring */}
        <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10 pointer-events-none" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative"
        >
          {/* Branding */}
          <motion.div variants={itemVariants} className="text-center mb-8">
            <motion.div
              className="inline-flex p-3.5 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 text-white shadow-glow-indigo mb-4"
              whileHover={{ scale: 1.06, rotate: 3 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            >
              <Layers className="w-8 h-8" />
            </motion.div>
            <p className="text-[10px] font-semibold tracking-[0.3em] text-indigo-400/80 uppercase mb-1.5">
              Enterprise Portal
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
              Apex ERP <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent font-medium text-xl">+ CRM</span>
            </h1>
            <p className="text-xs text-gray-400 mt-2 tracking-wide">Enterprise Operations &amp; Inventory Portal</p>
          </motion.div>

          {/* Quick Demo Credentials Switcher */}
          <motion.div
            variants={itemVariants}
            className="mb-6 p-4 rounded-2xl bg-gray-900/80 border border-indigo-500/20 shadow-inner"
          >
            <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-indigo-400" /> Select Test Role Credentials:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {demoRoles.map((r) => (
                <motion.button
                  key={r.role}
                  type="button"
                  onClick={() => setDemoCredentials(r.role)}
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  className={`px-3 py-2 text-xs font-medium rounded-xl ${r.bg} ${r.text} border ${r.border} transition-colors text-left flex items-center gap-1.5 group`}
                >
                  <span className={`w-2 h-2 rounded-full ${r.dot} group-hover:scale-125 transition-transform`} />
                  <span>{r.emoji} {r.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <motion.div variants={itemVariants}>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors pointer-events-none ${
                    emailFocused ? 'text-indigo-400' : 'text-gray-500'
                  }`}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  placeholder="admin@erp.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                  required
                />
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors pointer-events-none ${
                    passwordFocused ? 'text-indigo-400' : 'text-gray-500'
                  }`}
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                  required
                />
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={submitting ? {} : { scale: 1.015 }}
                whileTap={submitting ? {} : { scale: 0.985 }}
                className="relative w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold shadow-glow-indigo transition-all duration-300 flex items-center justify-center gap-2 mt-2 disabled:opacity-70 overflow-hidden"
              >
                {submitting && (
                  <span className="absolute inset-0 -skew-x-12">
                    <span className="absolute inset-y-0 left-0 w-1/3 bg-white/15 animate-shimmer-sweep" />
                  </span>
                )}
                <AnimatePresence mode="wait" initial={false}>
                  {submitting ? (
                    <motion.span
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative flex items-center gap-2"
                    >
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative flex items-center gap-2"
                    >
                      <span>Sign In to Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </motion.div>
          </form>

          <motion.div variants={itemVariants} className="mt-6 text-center text-xs text-gray-500 flex items-center justify-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-gray-600" />
            <p>Protected by JWT Bearer &amp; 4-Tier RBAC</p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};
