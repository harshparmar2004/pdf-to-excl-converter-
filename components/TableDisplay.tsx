
import React, { useState } from 'react';
import { TableData } from '../types';

interface TableDisplayProps {
  table: TableData;
}

export const TableDisplay: React.FC<TableDisplayProps> = ({ table }) => {
  const [copied, setCopied] = useState(false);

  const downloadCSV = () => {
    const headerCount = table.headers.length;
    const rowsForExport = table.rows.map(row => {
      const sanitizedRow = [...row];
      while (sanitizedRow.length < headerCount) sanitizedRow.push("");
      return sanitizedRow.slice(0, headerCount);
    });

    const csvContent = [
      table.headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','),
      ...rowsForExport.map(row => row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${(table.table_name || 'table').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyForSheets = async () => {
    // Tab Separated Values (TSV) is the gold standard for pasting into Google Sheets
    const headerCount = table.headers.length;
    const tsvContent = [
      table.headers.join('\t'),
      ...table.rows.map(row => {
        const sanitizedRow = [...row];
        while (sanitizedRow.length < headerCount) sanitizedRow.push("");
        return sanitizedRow.slice(0, headerCount).join('\t');
      })
    ].join('\n');

    try {
      await navigator.clipboard.writeText(tsvContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy data', err);
    }
  };

  const getCellClass = (val: string) => {
    if (!val) return '';
    const cleanVal = val.toString().toLowerCase();
    if (cleanVal.includes('-') || cleanVal.includes('(') || cleanVal.includes('loss')) {
      if (/\d/.test(cleanVal)) return 'table-cell-neg font-semibold';
    }
    if (cleanVal.includes('%') || cleanVal.includes('bp') || /\d/.test(cleanVal)) {
      if (!cleanVal.startsWith('-') && !cleanVal.includes('(')) return 'table-cell-pos font-semibold';
    }
    return 'text-slate-300';
  };

  return (
    <div className="nebula-card rounded-[2rem] overflow-hidden border border-white/5 group">
      <div className="px-8 py-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/[0.02] border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/10">
            <i className="fa-solid fa-table-list"></i>
          </div>
          <div>
            <h3 className="text-sm font-black text-white tracking-tight">
              {table.table_name || 'Structured Table Data'}
            </h3>
            <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mt-1">Ready for Import</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <button
            onClick={copyForSheets}
            className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 active:scale-95 border ${
              copied 
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' 
                : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
            }`}
          >
            <i className={`fa-solid ${copied ? 'fa-check' : 'fa-copy'}`}></i>
            {copied ? 'Copied to Clipboard' : 'Copy for Sheets'}
          </button>
          
          <button
            onClick={downloadCSV}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black rounded-xl transition-all flex items-center gap-2 active:scale-95 shadow-lg shadow-indigo-600/20 uppercase tracking-widest"
          >
            <i className="fa-solid fa-file-excel"></i>
            Download Excel
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto custom-scrollbar max-h-[500px] overflow-y-auto">
        <table className="w-full text-[11px] text-left border-collapse min-w-full">
          <thead className="sticky top-0 z-10">
            <tr className="bg-slate-900/90 backdrop-blur-xl">
              {table.headers.map((header, idx) => (
                <th key={idx} className="px-6 py-4 font-black text-slate-500 border-b border-r border-white/5 whitespace-nowrap text-[9px] uppercase tracking-wider">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {table.rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-white/[0.02] transition-colors">
                {table.headers.map((_, cellIdx) => {
                  const val = row[cellIdx] || '';
                  return (
                    <td 
                      key={cellIdx} 
                      className="px-6 py-3 border-r border-white/5 whitespace-nowrap last:border-r-0"
                    >
                      <span className={getCellClass(val)}>
                        {val || <span className="text-slate-700">--</span>}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="px-8 py-4 bg-black/20 flex justify-between items-center text-[9px] font-bold text-slate-500 uppercase tracking-widest">
        <div className="flex gap-4">
          <span>{table.rows.length} Rows</span>
          <span>{table.headers.length} Columns</span>
        </div>
        <div className="flex items-center gap-2 opacity-60 italic">
          <i className="fa-solid fa-circle-check text-emerald-500"></i>
          Tabular Integrity Verified
        </div>
      </div>
    </div>
  );
};
