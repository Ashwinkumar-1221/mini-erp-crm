import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'lead' | 'prospect' | 'customer' | 'inactive' | 'draft' | 'confirmed' | 'cancelled' | 'in' | 'out' | 'adjustment' | 'admin' | 'sales' | 'warehouse' | 'accounts' | 'active' | 'danger';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'lead', size = 'sm' }) => {
  const getStyle = () => {
    switch (variant) {
      case 'customer':
      case 'confirmed':
      case 'in':
      case 'active':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'prospect':
      case 'draft':
      case 'adjustment':
      case 'sales':
      case 'accounts':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'lead':
      case 'warehouse':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'cancelled':
      case 'out':
      case 'inactive':
      case 'danger':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'admin':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
    }
  };

  const px = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${getStyle()} ${px}`}>
      {children}
    </span>
  );
};
