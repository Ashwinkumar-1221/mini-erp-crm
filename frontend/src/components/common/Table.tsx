import React from 'react';

/**
 * Lightweight, styled table primitives for enterprise data grids. These wrap
 * the native <table> elements with consistent glassmorphism, spacing, and
 * hover states, so a page can compose:
 *
 *   <Table>
 *     <TableHead><tr><TableHeaderCell>Name</TableHeaderCell></tr></TableHead>
 *     <TableBody>
 *       <TableRow><TableCell>Ada</TableCell></TableRow>
 *     </TableBody>
 *   </Table>
 *
 * Purely presentational — no data-fetching or business logic.
 */

export const Table: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`glass-panel rounded-2xl border border-gray-800/80 shadow-glass overflow-hidden ${className}`}>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">{children}</table>
    </div>
  </div>
);

export const TableHead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <thead className="bg-gray-900/70 border-b border-gray-800/80">{children}</thead>
);

export const TableBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <tbody className="divide-y divide-gray-800/60">{children}</tbody>
);

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ className = '', children, ...rest }) => (
  <tr className={`transition-colors duration-150 hover:bg-gray-800/40 ${className}`} {...rest}>
    {children}
  </tr>
);

export const TableHeaderCell: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <th
    className={`text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3.5 ${className}`}
    {...rest}
  >
    {children}
  </th>
);

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <td className={`px-5 py-3.5 text-gray-200 ${className}`} {...rest}>
    {children}
  </td>
);
