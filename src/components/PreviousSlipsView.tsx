import React, { useMemo, useState } from 'react';
import { FileDown, FileText, FolderOpen, Plus, Printer, Search, Trash2 } from 'lucide-react';
import { calcSlipTotals, formatINR, Slip } from '../types';

interface PreviousSlipsViewProps {
  slips: Slip[];
  onOpenSlip: (slip: Slip) => void;
  onPrintSlip: (slip: Slip) => void;
  onExportPDF: (slip: Slip) => void;
  onDeleteSlip: (slipId: number) => void;
  onNewSlip: () => void;
}

export const PreviousSlipsView: React.FC<PreviousSlipsViewProps> = ({
  slips,
  onOpenSlip,
  onPrintSlip,
  onExportPDF,
  onDeleteSlip,
  onNewSlip,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return slips;
    return slips.filter((s) =>
      `${s.name} ${s.date} ${s.place} ${s.transport ?? ''} ${s.mob}`.toLowerCase().includes(q)
    );
  }, [slips, query]);

  const totalVolume = useMemo(
    () => filtered.reduce((acc, s) => acc + calcSlipTotals(s).grandTotal, 0),
    [filtered]
  );

  return (
    <div className="w-full max-w-4xl mx-auto pb-12">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
            Previous Slips
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
            {filtered.length} {filtered.length === 1 ? 'slip' : 'slips'}
            {filtered.length > 0 && (
              <>
                {' · '}
                <span className="font-num font-semibold text-[#111827] dark:text-[#F3F4F6]">
                  ₹{formatINR(totalVolume)}
                </span>
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={onNewSlip}
          className="min-h-[48px] px-4 rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Slip</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-5">
        <Search className="w-5 h-5 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by customer name, place, mobile, or date"
          className="w-full min-h-[52px] pl-11 pr-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-white dark:bg-[#161B22] text-base text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D5BFF] focus:ring-2 focus:ring-[#1D5BFF]/20"
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] bg-white dark:bg-[#161B22] p-10 text-center">
          <FileText className="w-10 h-10 text-[#9CA3AF] mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-[#111827] dark:text-[#F3F4F6]">
            {slips.length === 0 ? 'No saved slips yet' : 'No matching slips found'}
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1 mb-5">
            {slips.length === 0
              ? 'Slips auto-save automatically as soon as you enter items.'
              : 'Try searching by a different customer name, place, or date.'}
          </p>
          {slips.length === 0 && (
            <button
              type="button"
              onClick={onNewSlip}
              className="min-h-[48px] px-5 rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Slip</span>
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] divide-y divide-[#E5E7EB] dark:divide-[#262C36] overflow-hidden">
          {filtered.map((slip) => {
            const { qtyTotal, grandTotal } = calcSlipTotals(slip);
            return (
              <div
                key={slip.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F9FAFB] dark:hover:bg-[#1B212B] transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-bold text-base text-[#111827] dark:text-[#F3F4F6] truncate">
                    {slip.name || 'Walk-in Customer'}
                  </div>
                  <div className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-num">{slip.date}</span>
                    {slip.place && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{slip.place}</span>
                      </>
                    )}
                    {slip.transport && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{slip.transport}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-num">{formatINR(qtyTotal)} pcs</span>
                    {slip.gst && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>GST 5%</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-num font-bold text-[#111827] dark:text-[#F3F4F6]">
                      ₹{formatINR(grandTotal)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSlip(slip)}
                    className="min-h-[44px] px-4 rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <FolderOpen className="w-4 h-4" />
                    <span>Open</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPrintSlip(slip)}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportPDF(slip)}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSlip(slip.id)}
                    aria-label="Delete slip"
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-[#FECACA] dark:border-[#5C2020] bg-[#FEF2F2] dark:bg-[#2B1414] hover:bg-[#FEE2E2] text-[#B91C1C] dark:text-[#FCA5A5] inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
