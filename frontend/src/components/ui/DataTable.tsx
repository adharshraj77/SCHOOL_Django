import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface Column<T> {
  key: string;
  header: string;
  render?: (item: T, index: number) => ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  onRowClick?: (item: T) => void;
  actions?: (item: T) => ReactNode;
}

export default function DataTable<T extends Record<string, any>>({
  columns, data, isLoading, emptyMessage = 'No records found', onRowClick, actions,
}: DataTableProps<T>) {

  const allCols = actions
    ? [...columns, { key: '__actions', header: 'Actions', render: (_i: T) => null }]
    : columns;

  if (isLoading) {
    return (
      <div className="card overflow-hidden">
        <div style={{ padding:'1.25rem', display:'flex', flexDirection:'column', gap:'0.625rem' }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height:'2.25rem', width:'100%' }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div style={{ overflowX:'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key} style={{ width: col.width }}>{col.header}</th>
              ))}
              {actions && <th style={{ width:'120px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={allCols.length} style={{ padding:'3.5rem 1.25rem', textAlign:'center' }}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.75rem', opacity:0.5 }}>
                    <div style={{ width:'48px', height:'48px', borderRadius:'12px', background:'var(--bg-elevated)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--txt-muted)" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <p style={{ fontSize:'0.875rem', color:'var(--txt-muted)', fontWeight:500 }}>{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((item, idx) => (
                <motion.tr
                  key={item.id || idx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.02, duration: 0.25 }}
                  onClick={() => onRowClick?.(item)}
                  style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                >
                  {columns.map(col => (
                    <td key={col.key}>
                      {col.render ? col.render(item, idx) : (item[col.key] ?? '—')}
                    </td>
                  ))}
                  {actions && <td style={{ whiteSpace:'nowrap' }}>{actions(item)}</td>}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.length > 0 && (
        <div style={{ padding:'0.625rem 1.25rem', borderTop:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <p style={{ fontSize:'0.75rem', color:'var(--txt-muted)', fontWeight:500 }}>
            {data.length} record{data.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  );
}
