import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, MoreVertical, Plus, Users, X } from 'lucide-react';
import {
  ActiveField,
  calcRowsTotals,
  calcSlipTotals,
  CatalogItem,
  formatINR,
  paginateSlipRows,
  PRINT_ROWS_PER_PAGE,
  Slip,
} from '../types';

export type HeaderFieldKey = 'name' | 'place' | 'transport' | 'mob' | 'date';

interface SlipEditorProps {
  slip: Slip;
  items: CatalogItem[];
  sizes: string[];
  activeField: ActiveField;
  autoSaveLabel: string;
  isMobileKeypadOpen: boolean;
  onHeaderChange: (field: HeaderFieldKey, value: string) => void;
  onHeaderKeyDown: (e: React.KeyboardEvent<HTMLInputElement>, field: HeaderFieldKey) => void;
  onCellChange: (row: number, field: 'r' | 'p' | 's' | 'q', value: string) => void;
  onSelectParticularsSuggestion: (row: number, itemName: string) => void;
  onQuickSizeSelect: (row: number, size: string) => void;
  onParticularsBlur: (row: number) => void;
  onFocusField: (field: ActiveField, hasExistingValue: boolean) => void;
  onCellKeyDown: (
    e: React.KeyboardEvent<HTMLElement>,
    row: number,
    col: 0 | 1 | 2 | 3
  ) => void;
  onOpenRowMenu: (row: number) => void;
  onToggleGst: () => void;
  onOpenCustomerPicker: () => void;
  onOpenItemPicker: (row: number) => void;
  onOpenAddSize: () => void;
  registerCellRef: (key: string, el: HTMLElement | null) => void;
}

interface FloatingRect {
  top: number;
  left: number;
  width: number;
  openUp: boolean;
}

export const SlipEditor: React.FC<SlipEditorProps> = ({
  slip,
  items,
  sizes,
  activeField,
  autoSaveLabel,
  isMobileKeypadOpen,
  onHeaderChange,
  onHeaderKeyDown,
  onCellChange,
  onSelectParticularsSuggestion,
  onQuickSizeSelect,
  onParticularsBlur,
  onFocusField,
  onCellKeyDown,
  onOpenRowMenu,
  onToggleGst,
  onOpenCustomerPicker,
  onOpenItemPicker,
  onOpenAddSize,
  registerCellRef,
}) => {
  const { qtyTotal, gstAmount, grandTotal } = calcSlipTotals(slip);
  const printPages = paginateSlipRows(slip.rows, PRINT_ROWS_PER_PAGE);

  // Local DOM refs for anchoring in-column suggestion & Size picker popovers
  const particularsInputRefs = useRef<Map<number, HTMLInputElement>>(new Map());
  const sizeBtnRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  // Inline Particulars autocomplete state
  const [typingRow, setTypingRow] = useState<number | null>(null);
  const [highlightIdx, setHighlightIdx] = useState<number>(0);
  const [popoverRect, setPopoverRect] = useState<FloatingRect | null>(null);

  // Improved custom Size Picker Menu state
  const [sizeMenuRow, setSizeMenuRow] = useState<number | null>(null);
  const [sizeHighlightIdx, setSizeHighlightIdx] = useState<number>(0);
  const [sizeNavigated, setSizeNavigated] = useState<boolean>(false);
  const [sizeMenuRect, setSizeMenuRect] = useState<FloatingRect | null>(null);

  const isCellActive = (row: number, col: 0 | 1 | 2 | 3) =>
    activeField?.kind === 'cell' && activeField.row === row && activeField.col === col;

  const isHeaderActive = (field: HeaderFieldKey) =>
    activeField?.kind === 'header' && activeField.field === field;

  const activeParticularsRow =
    activeField?.kind === 'cell' && activeField.col === 1 ? activeField.row : null;
  const activeSizeRow =
    activeField?.kind === 'cell' && activeField.col === 2 ? activeField.row : null;

  const activeParticularsQuery =
    activeParticularsRow !== null ? (slip.rows[activeParticularsRow]?.p ?? '').trim() : '';

  // Compute matching suggestions when user is typing in Particulars column
  const suggestions = useMemo(() => {
    if (activeParticularsRow === null || typingRow !== activeParticularsRow) return [];
    const q = activeParticularsQuery.toLowerCase();
    if (!q) return items.slice(0, 8);
    return items
      .filter((item) => {
        const name = item.n.toLowerCase();
        const code = item.c.toLowerCase();
        return name.includes(q) || code.includes(q);
      })
      .sort((a, b) => {
        const aStarts =
          a.n.toLowerCase().startsWith(q) || a.c.toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts =
          b.n.toLowerCase().startsWith(q) || b.c.toLowerCase().startsWith(q) ? 0 : 1;
        return aStarts - bStarts;
      })
      .slice(0, 8);
  }, [activeParticularsRow, typingRow, activeParticularsQuery, items]);

  const showSuggestions =
    activeParticularsRow !== null && typingRow === activeParticularsRow && suggestions.length > 0;

  useEffect(() => {
    setHighlightIdx(0);
  }, [activeParticularsQuery, activeParticularsRow]);

  useEffect(() => {
    if (activeParticularsRow === null || typingRow !== activeParticularsRow) {
      setTypingRow(null);
    }
  }, [activeParticularsRow, typingRow]);

  // Open custom Size Picker Menu automatically whenever a Size cell becomes active
  useEffect(() => {
    if (activeSizeRow !== null) {
      setSizeMenuRow(activeSizeRow);
      const currentVal = slip.rows[activeSizeRow]?.s ?? '';
      const existingIdx = sizes.findIndex((s) => s.toLowerCase() === currentVal.toLowerCase());
      setSizeHighlightIdx(existingIdx >= 0 ? existingIdx : 0);
      setSizeNavigated(false);
    } else {
      setSizeMenuRow(null);
      setSizeNavigated(false);
    }
  }, [activeSizeRow]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync highlight when current row's size changes (e.g. letter cycling)
  const activeRowSizeVal = activeSizeRow !== null ? slip.rows[activeSizeRow]?.s ?? '' : '';
  useEffect(() => {
    if (activeSizeRow === null || !activeRowSizeVal) return;
    const idx = sizes.findIndex((s) => s.toLowerCase() === activeRowSizeVal.toLowerCase());
    if (idx >= 0) setSizeHighlightIdx(idx);
  }, [activeSizeRow, activeRowSizeVal, sizes]);

  // Keep Particulars suggestion popover anchored under active Particulars input
  useEffect(() => {
    if (!showSuggestions || activeParticularsRow === null) {
      setPopoverRect(null);
      return;
    }
    const updatePosition = () => {
      const el = particularsInputRefs.current.get(activeParticularsRow);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < 220 && rect.top > 220;
      setPopoverRect({
        top: openUp ? rect.top - 4 : rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width + 44, 220),
        openUp,
      });
    };
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [showSuggestions, activeParticularsRow, suggestions.length]);

  // Keep improved Size Picker Menu anchored near active Size cell
  useEffect(() => {
    if (sizeMenuRow === null) {
      setSizeMenuRect(null);
      return;
    }
    const updatePos = () => {
      const el = sizeBtnRefs.current.get(sizeMenuRow);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const popupWidth = Math.min(340, window.innerWidth - 20);
      const estimatedHeight = 250;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
      const clampedLeft = Math.max(
        10,
        Math.min(rect.left + rect.width / 2 - popupWidth / 2, window.innerWidth - popupWidth - 10)
      );
      setSizeMenuRect({
        top: openUp ? rect.top - 6 : rect.bottom + 6,
        left: clampedLeft,
        width: popupWidth,
        openUp,
      });
    };
    updatePos();
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [sizeMenuRow, sizes.length]);

  const handleParticularsKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowIdx: number
  ) => {
    if (showSuggestions) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightIdx((idx) => (idx + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightIdx((idx) => (idx - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setTypingRow(null);
        return;
      }
      if ((e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) && suggestions[highlightIdx]) {
        e.preventDefault();
        const picked = suggestions[highlightIdx];
        setTypingRow(null);
        onSelectParticularsSuggestion(rowIdx, picked.n);
        return;
      }
    } else if (e.key === 'ArrowDown' && e.altKey) {
      e.preventDefault();
      setTypingRow(rowIdx);
      return;
    }

    onCellKeyDown(e, rowIdx, 1);
  };

  const handleSizeCellKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    rowIdx: number
  ) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setSizeMenuRow(null);
      return;
    }

    // ArrowDown / ArrowUp smoothly navigate the Size Picker Menu
    if (e.key === 'ArrowDown' && sizes.length > 0) {
      e.preventDefault();
      setSizeMenuRow(rowIdx);
      setSizeNavigated(true);
      setSizeHighlightIdx((idx) => (sizeMenuRow === rowIdx && sizeNavigated ? (idx + 1) % sizes.length : idx));
      return;
    }
    if (e.key === 'ArrowUp' && sizes.length > 0) {
      e.preventDefault();
      setSizeMenuRow(rowIdx);
      setSizeNavigated(true);
      setSizeHighlightIdx((idx) =>
        sizeMenuRow === rowIdx && sizeNavigated ? (idx - 1 + sizes.length) % sizes.length : sizes.length - 1
      );
      return;
    }
    // Space toggles Size Menu open
    if (e.key === ' ') {
      e.preventDefault();
      setSizeMenuRow((cur) => (cur === rowIdx ? null : rowIdx));
      return;
    }
    // Enter / Tab confirms arrow-highlighted size (if navigated) and jumps to Qty
    if ((e.key === 'Enter' && !e.shiftKey) || (e.key === 'Tab' && !e.shiftKey)) {
      if (sizeMenuRow === rowIdx && sizeNavigated && sizes[sizeHighlightIdx]) {
        e.preventDefault();
        const picked = sizes[sizeHighlightIdx];
        setSizeMenuRow(null);
        setSizeNavigated(false);
        onQuickSizeSelect(rowIdx, picked);
        return;
      }
      setSizeMenuRow(null);
    }

    onCellKeyDown(e, rowIdx, 2);
  };

  return (
    <>
      {/* Screen Interactive Slip Editor */}
      <div
        className={`screen-only w-full max-w-5xl mx-auto ${
          isMobileKeypadOpen ? 'pb-[360px] sm:pb-[310px]' : 'pb-24'
        } lg:pb-8`}
      >
        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] p-4 sm:p-5 shadow-xs">
          {/* Header: Estimate only */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#E5E7EB] dark:border-[#262C36]">
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
                Estimate
              </h1>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">{autoSaveLabel}</p>
            </div>
          </div>

          {/* Customer & Dispatch Metadata Grid (Name, Place, Lorry/Transport, Mobile, Date) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-4">
            {/* Name + Saved picker */}
            <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
              <span className="text-xs font-semibold text-[#525A66] dark:text-[#9CA3AF]">
                Customer Name
              </span>
              <div className="flex gap-1.5">
                <input
                  ref={(el) => registerCellRef('h:name', el)}
                  type="text"
                  value={slip.name}
                  placeholder="Customer name"
                  onFocus={(e) =>
                    onFocusField({ kind: 'header', field: 'name' }, Boolean(e.target.value))
                  }
                  onChange={(e) => onHeaderChange('name', e.target.value)}
                  onKeyDown={(e) => onHeaderKeyDown(e, 'name')}
                  className={`flex-1 min-w-0 min-h-[48px] px-3 rounded-xl border text-base font-medium bg-[#F9FAFB] dark:bg-[#0E1116] text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none transition-colors ${
                    isHeaderActive('name')
                      ? 'border-[#1D5BFF] ring-2 ring-[#1D5BFF]/25 bg-white dark:bg-[#111622]'
                      : 'border-[#CBD2DC] dark:border-[#2E3542]'
                  }`}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={onOpenCustomerPicker}
                  className="min-h-[48px] px-3 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F4F5F7] dark:bg-[#1E242E] hover:bg-[#E7EAF0] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] text-sm font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Users className="w-4 h-4" />
                  <span>Saved</span>
                </button>
              </div>
            </label>

            {/* Place */}
            <label className="flex flex-col gap-1 lg:col-span-3">
              <span className="text-xs font-semibold text-[#525A66] dark:text-[#9CA3AF]">Place</span>
              <input
                ref={(el) => registerCellRef('h:place', el)}
                type="text"
                value={slip.place}
                placeholder="City / Market"
                onFocus={(e) =>
                  onFocusField({ kind: 'header', field: 'place' }, Boolean(e.target.value))
                }
                onChange={(e) => onHeaderChange('place', e.target.value)}
                onKeyDown={(e) => onHeaderKeyDown(e, 'place')}
                className={`w-full min-h-[48px] px-3 rounded-xl border text-base font-medium bg-[#F9FAFB] dark:bg-[#0E1116] text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none transition-colors ${
                  isHeaderActive('place')
                    ? 'border-[#1D5BFF] ring-2 ring-[#1D5BFF]/25 bg-white dark:bg-[#111622]'
                    : 'border-[#CBD2DC] dark:border-[#2E3542]'
                }`}
              />
            </label>

            {/* Lorry / Transport */}
            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-semibold text-[#525A66] dark:text-[#9CA3AF]">
                Lorry / Transport
              </span>
              <input
                ref={(el) => registerCellRef('h:transport', el)}
                type="text"
                value={slip.transport ?? ''}
                placeholder="Transport / Lorry name"
                onFocus={(e) =>
                  onFocusField({ kind: 'header', field: 'transport' }, Boolean(e.target.value))
                }
                onChange={(e) => onHeaderChange('transport', e.target.value)}
                onKeyDown={(e) => onHeaderKeyDown(e, 'transport')}
                className={`w-full min-h-[48px] px-3 rounded-xl border text-base font-medium bg-[#F9FAFB] dark:bg-[#0E1116] text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none transition-colors ${
                  isHeaderActive('transport')
                    ? 'border-[#1D5BFF] ring-2 ring-[#1D5BFF]/25 bg-white dark:bg-[#111622]'
                    : 'border-[#CBD2DC] dark:border-[#2E3542]'
                }`}
              />
            </label>

            {/* Mob No (inputMode="none" so soft keyboard never auto-opens) */}
            <label className="flex flex-col gap-1 lg:col-span-2">
              <span className="text-xs font-semibold text-[#525A66] dark:text-[#9CA3AF]">
                Mobile No
              </span>
              <input
                ref={(el) => registerCellRef('h:mob', el)}
                type="text"
                inputMode="none"
                value={slip.mob}
                placeholder="Use keypad"
                onFocus={(e) =>
                  onFocusField({ kind: 'header', field: 'mob' }, Boolean(e.target.value))
                }
                onChange={(e) => onHeaderChange('mob', e.target.value)}
                onKeyDown={(e) => onHeaderKeyDown(e, 'mob')}
                className={`font-num w-full min-h-[48px] px-3 rounded-xl border text-base font-medium bg-[#F9FAFB] dark:bg-[#0E1116] text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none transition-colors ${
                  isHeaderActive('mob')
                    ? 'border-[#1D5BFF] ring-2 ring-[#1D5BFF]/25 bg-white dark:bg-[#111622]'
                    : 'border-[#CBD2DC] dark:border-[#2E3542]'
                }`}
              />
            </label>

            {/* Date */}
            <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-2">
              <span className="text-xs font-semibold text-[#525A66] dark:text-[#9CA3AF]">Date</span>
              <input
                ref={(el) => registerCellRef('h:date', el)}
                type="date"
                value={slip.date}
                onFocus={(e) =>
                  onFocusField({ kind: 'header', field: 'date' }, Boolean(e.target.value))
                }
                onChange={(e) => onHeaderChange('date', e.target.value)}
                onKeyDown={(e) => onHeaderKeyDown(e, 'date')}
                className={`font-num w-full min-h-[48px] px-3 rounded-xl border text-base font-medium bg-[#F9FAFB] dark:bg-[#0E1116] text-[#111827] dark:text-[#F3F4F6] focus:outline-none transition-colors ${
                  isHeaderActive('date')
                    ? 'border-[#1D5BFF] ring-2 ring-[#1D5BFF]/25 bg-white dark:bg-[#111622]'
                    : 'border-[#CBD2DC] dark:border-[#2E3542]'
                }`}
              />
            </label>
          </div>

          {/* Ledger Table */}
          <div className="overflow-x-auto rounded-xl border border-[#CBD2DC] dark:border-[#2E3542]">
            <table className="w-full border-collapse table-fixed min-w-[540px]">
              <colgroup>
                <col className="w-[46px]" />
                <col className="w-[14%]" />
                <col />
                <col className="w-[15%]" />
                <col className="w-[11%]" />
                <col className="w-[18%]" />
                <col className="w-[48px]" />
              </colgroup>
              <thead>
                <tr className="bg-[#F4F5F7] dark:bg-[#1E242E] text-[#374151] dark:text-[#D1D5DB] text-xs sm:text-sm font-bold">
                  <th className="py-3 px-1 border-b border-r border-[#CBD2DC] dark:border-[#2E3542] text-center">
                    Sl
                  </th>
                  <th className="py-3 px-2 border-b border-r border-[#CBD2DC] dark:border-[#2E3542] text-center">
                    Rate
                  </th>
                  <th className="py-3 px-2 border-b border-r border-[#CBD2DC] dark:border-[#2E3542] text-left">
                    Particulars / Code
                  </th>
                  <th className="py-3 px-2 border-b border-r border-[#CBD2DC] dark:border-[#2E3542] text-center">
                    Size
                  </th>
                  <th className="py-3 px-2 border-b border-r border-[#CBD2DC] dark:border-[#2E3542] text-center">
                    Qty
                  </th>
                  <th className="py-3 px-2 border-b border-r border-[#CBD2DC] dark:border-[#2E3542] text-right">
                    Total
                  </th>
                  <th className="py-3 px-1 border-b border-[#CBD2DC] dark:border-[#2E3542] text-center" />
                </tr>
              </thead>
              <tbody>
                {slip.rows.map((row, i) => {
                  const lineTotal = (Number(row.r) || 0) * (Number(row.q) || 0);

                  return (
                    <tr
                      key={i}
                      className="border-b border-[#E2E6EC] dark:border-[#262C36] last:border-b-0"
                    >
                      {/* Sl No */}
                      <td className="font-num text-sm font-semibold text-[#6B7280] dark:text-[#9CA3AF] text-center border-r border-[#E2E6EC] dark:border-[#262C36]">
                        {i + 1}
                      </td>

                      {/* Rate (col 0) */}
                      <td
                        className={`p-0.5 border-r border-[#E2E6EC] dark:border-[#262C36] transition-colors ${
                          isCellActive(i, 0) ? 'bg-[#EEF4FF] dark:bg-[#16233E]' : ''
                        }`}
                      >
                        <input
                          ref={(el) => registerCellRef(`${i}:0`, el)}
                          type="text"
                          inputMode="none"
                          value={row.r}
                          aria-label={`Row ${i + 1} rate`}
                          onFocus={() =>
                            onFocusField({ kind: 'cell', row: i, col: 0 }, Boolean(row.r))
                          }
                          onChange={(e) => onCellChange(i, 'r', e.target.value)}
                          onKeyDown={(e) => onCellKeyDown(e, i, 0)}
                          className={`font-num w-full min-h-[48px] px-2 text-center text-base font-semibold bg-transparent text-[#111827] dark:text-[#F3F4F6] rounded-lg focus:outline-none ${
                            isCellActive(i, 0) ? 'ring-2 ring-[#1D5BFF]' : ''
                          }`}
                        />
                      </td>

                      {/* Particulars / Code (col 1) */}
                      <td
                        className={`p-0.5 border-r border-[#E2E6EC] dark:border-[#262C36] transition-colors ${
                          isCellActive(i, 1) ? 'bg-[#EEF4FF] dark:bg-[#16233E]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <input
                            ref={(el) => {
                              registerCellRef(`${i}:1`, el);
                              if (el) particularsInputRefs.current.set(i, el);
                              else particularsInputRefs.current.delete(i);
                            }}
                            type="text"
                            inputMode="none"
                            value={row.p}
                            placeholder="Type item, code or ▾"
                            aria-label={`Row ${i + 1} particulars`}
                            autoComplete="off"
                            onFocus={(e) => {
                              onFocusField({ kind: 'cell', row: i, col: 1 }, Boolean(row.p));
                              if (row.p) {
                                e.currentTarget.select();
                              }
                            }}
                            onChange={(e) => {
                              setTypingRow(i);
                              onCellChange(i, 'p', e.target.value);
                            }}
                            onBlur={() => {
                              setTypingRow((curRow) => (curRow === i ? null : curRow));
                              onParticularsBlur(i);
                            }}
                            onKeyDown={(e) => handleParticularsKeyDown(e, i)}
                            className={`flex-1 min-w-0 min-h-[48px] px-2.5 text-left text-base font-medium bg-transparent placeholder:text-[#9CA3AF] rounded-lg focus:outline-none ${
                              row.auto && !row.r && !row.q && !row.s
                                ? 'text-[#6B7280] dark:text-[#9CA3AF] italic'
                                : 'text-[#111827] dark:text-[#F3F4F6]'
                            } ${isCellActive(i, 1) ? 'ring-2 ring-[#1D5BFF]' : ''}`}
                          />
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={() => onOpenItemPicker(i)}
                            aria-label={`Pick item for row ${i + 1}`}
                            className="min-w-[40px] min-h-[44px] rounded-lg bg-[#F4F5F7] dark:bg-[#1E242E] hover:bg-[#E5E7EB] dark:hover:bg-[#2C3442] text-[#374151] dark:text-[#D1D5DB] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                      {/* Size (col 2) — Custom Tactile + Keyboard Size Picker Trigger (replaces clunky native <select>) */}
                      <td
                        className={`p-0.5 border-r border-[#E2E6EC] dark:border-[#262C36] transition-colors ${
                          isCellActive(i, 2) ? 'bg-[#EEF4FF] dark:bg-[#16233E]' : ''
                        }`}
                      >
                        <button
                          ref={(el) => {
                            registerCellRef(`${i}:2`, el);
                            if (el) sizeBtnRefs.current.set(i, el);
                            else sizeBtnRefs.current.delete(i);
                          }}
                          type="button"
                          role="combobox"
                          aria-expanded={sizeMenuRow === i}
                          aria-haspopup="listbox"
                          aria-label={`Row ${i + 1} size ${row.s || 'not selected'}`}
                          onFocus={() => {
                            onFocusField({ kind: 'cell', row: i, col: 2 }, Boolean(row.s));
                            setSizeMenuRow(i);
                          }}
                          onClick={() => {
                            onFocusField({ kind: 'cell', row: i, col: 2 }, Boolean(row.s));
                            setSizeMenuRow(i);
                          }}
                          onKeyDown={(e) => handleSizeCellKeyDown(e, i)}
                          className={`w-full min-h-[48px] px-2 rounded-lg flex items-center justify-between gap-1 text-base font-semibold bg-transparent focus:outline-none cursor-pointer touch-manipulation ${
                            row.s
                              ? 'text-[#111827] dark:text-[#F3F4F6]'
                              : 'text-[#9CA3AF] dark:text-[#6B7280]'
                          } ${isCellActive(i, 2) ? 'ring-2 ring-[#1D5BFF]' : ''}`}
                        >
                          <span className="flex-1 text-center truncate">{row.s || 'Size'}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 shrink-0 text-[#6B7280] dark:text-[#9CA3AF] transition-transform ${
                              sizeMenuRow === i ? 'rotate-180 text-[#1D5BFF]' : ''
                            }`}
                          />
                        </button>
                      </td>

                      {/* Qty (col 3) */}
                      <td
                        className={`p-0.5 border-r border-[#E2E6EC] dark:border-[#262C36] transition-colors ${
                          isCellActive(i, 3) ? 'bg-[#EEF4FF] dark:bg-[#16233E]' : ''
                        }`}
                      >
                        <input
                          ref={(el) => registerCellRef(`${i}:3`, el)}
                          type="text"
                          inputMode="none"
                          value={row.q}
                          aria-label={`Row ${i + 1} quantity`}
                          onFocus={() =>
                            onFocusField({ kind: 'cell', row: i, col: 3 }, Boolean(row.q))
                          }
                          onChange={(e) => onCellChange(i, 'q', e.target.value)}
                          onKeyDown={(e) => onCellKeyDown(e, i, 3)}
                          className={`font-num w-full min-h-[48px] px-2 text-center text-base font-semibold bg-transparent text-[#111827] dark:text-[#F3F4F6] rounded-lg focus:outline-none ${
                            isCellActive(i, 3) ? 'ring-2 ring-[#1D5BFF]' : ''
                          }`}
                        />
                      </td>

                      {/* Line Total */}
                      <td className="font-num px-2.5 text-right text-base font-bold text-[#111827] dark:text-[#F3F4F6] border-r border-[#E2E6EC] dark:border-[#262C36]">
                        {lineTotal ? formatINR(lineTotal) : ''}
                      </td>

                      {/* Row Menu Button (Add / Delete Row) */}
                      <td className="p-0.5 text-center">
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => onOpenRowMenu(i)}
                          aria-label={`Row ${i + 1} add or delete options`}
                          className="min-w-[44px] min-h-[44px] rounded-lg text-[#4B5563] dark:text-[#D1D5DB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E] hover:text-[#1D5BFF] dark:hover:text-[#60A5FA] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Totals Footer: GST @ 5% -> Final Total */}
              <tfoot>
                <tr className="border-t-2 border-[#CBD2DC] dark:border-[#2E3542] bg-[#FAFBFD] dark:bg-[#1A2029]">
                  <td
                    colSpan={5}
                    className="py-2.5 px-3 text-right text-sm font-semibold text-[#374151] dark:text-[#D1D5DB] border-r border-[#E2E6EC] dark:border-[#262C36]"
                  >
                    <div className="inline-flex items-center justify-end gap-3">
                      <span>GST @ 5%</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={onToggleGst}
                        className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          slip.gst
                            ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                            : 'bg-[#E5E7EB] dark:bg-[#2B3240] text-[#374151] dark:text-[#D1D5DB] hover:bg-[#D1D5DB] dark:hover:bg-[#374151]'
                        }`}
                      >
                        {slip.gst ? 'GST ON ✓' : 'GST OFF'}
                      </button>
                    </div>
                  </td>
                  <td className="font-num py-2.5 px-2.5 text-right text-base font-bold text-[#111827] dark:text-[#F3F4F6] border-r border-[#E2E6EC] dark:border-[#262C36]">
                    {slip.gst ? formatINR(gstAmount) : ''}
                  </td>
                  <td />
                </tr>

                <tr className="border-t border-[#CBD2DC] dark:border-[#2E3542] bg-[#F4F5F7] dark:bg-[#1E242E]">
                  <td
                    colSpan={4}
                    className="py-3.5 px-3 text-right text-sm sm:text-base font-bold text-[#111827] dark:text-[#F3F4F6] border-r border-[#CBD2DC] dark:border-[#2E3542]"
                  >
                    Qty Total / Total Amount
                  </td>
                  <td className="font-num py-3.5 px-2 text-center text-base sm:text-lg font-bold text-[#111827] dark:text-[#F3F4F6] border-r border-[#CBD2DC] dark:border-[#2E3542]">
                    {formatINR(qtyTotal)}
                  </td>
                  <td className="font-num py-3.5 px-2.5 text-right text-lg sm:text-xl font-extrabold text-[#1D5BFF] dark:text-[#60A5FA] border-r border-[#CBD2DC] dark:border-[#2E3542]">
                    ₹{formatINR(grandTotal)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Tally-style Keyboard Shortcut Guide */}
          <p className="mt-3 text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">Enter</span> Next ·{' '}
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">Bksp (empty)</span>{' '}
            Back ·{' '}
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">1–0 / Letter</span>{' '}
            Size ·{' '}
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">Alt+G</span> GST ·{' '}
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">Ctrl+S</span> Save ·{' '}
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">Alt+P</span> Print ·{' '}
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">Alt+N</span> New ·{' '}
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">⋮</span> Add/Delete Row
          </p>
        </div>
      </div>

      {/* Floating In-Column Particulars Autocomplete Dropdown (Tally-style) */}
      {showSuggestions && popoverRect && activeParticularsRow !== null && (
        <div
          role="listbox"
          aria-label="Item suggestions"
          style={{
            position: 'fixed',
            left: popoverRect.left,
            width: popoverRect.width,
            ...(popoverRect.openUp
              ? { bottom: window.innerHeight - popoverRect.top }
              : { top: popoverRect.top }),
          }}
          className="no-print z-50 max-h-[240px] overflow-y-auto rounded-xl border border-[#1D5BFF]/40 bg-white dark:bg-[#161B22] shadow-xl py-1"
        >
          <div className="px-3 py-1 text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] border-b border-[#E5E7EB] dark:border-[#262C36] flex items-center justify-between">
            <span>Suggestions</span>
            <span>↑↓ · Enter</span>
          </div>
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === highlightIdx;
            return (
              <button
                key={`${item.n}-${item.c}-${idx}`}
                type="button"
                role="option"
                aria-selected={isHighlighted}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setTypingRow(null);
                  onSelectParticularsSuggestion(activeParticularsRow, item.n);
                }}
                onMouseEnter={() => setHighlightIdx(idx)}
                className={`w-full px-3 py-2.5 text-left text-sm flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  isHighlighted
                    ? 'bg-[#1D5BFF] text-white font-semibold'
                    : 'text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E]'
                }`}
              >
                <span className="truncate">{item.n}</span>
                {item.c && (
                  <span
                    className={`font-num text-xs shrink-0 ${
                      isHighlighted ? 'text-white/90' : 'text-[#1D5BFF] dark:text-[#60A5FA] font-semibold'
                    }`}
                  >
                    {item.c}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Improved Custom Size Selecting Menu (Works smoothly on ALL screen sizes + external keyboard) */}
      {sizeMenuRow !== null && sizeMenuRect && (
        <div
          role="listbox"
          aria-label="Select size"
          style={{
            position: 'fixed',
            left: sizeMenuRect.left,
            width: sizeMenuRect.width,
            ...(sizeMenuRect.openUp
              ? { bottom: window.innerHeight - sizeMenuRect.top }
              : { top: sizeMenuRect.top }),
          }}
          onPointerDown={(e) => e.preventDefault()}
          className="no-print z-50 rounded-2xl border-2 border-[#1D5BFF]/50 bg-white dark:bg-[#161B22] shadow-2xl overflow-hidden touch-manipulation select-none"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 bg-[#F4F7FF] dark:bg-[#1A2236] border-b border-[#DCE5FA] dark:border-[#26324E]">
            <div>
              <span className="text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD]">
                Select Size
              </span>
              <span className="ml-2 text-[11px] text-[#525A66] dark:text-[#9CA3AF]">
                1–0 · Letter · ↑↓ · Enter
              </span>
            </div>
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => {
                e.preventDefault();
                setSizeMenuRow(null);
              }}
              aria-label="Close size menu"
              className="w-7 h-7 rounded-lg hover:bg-[#DCE5FA] dark:hover:bg-[#26324E] text-[#4B5563] dark:text-[#9CA3AF] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Spacious Size Tiles */}
          <div className="p-2.5 max-h-[220px] overflow-y-auto grid grid-cols-3 gap-1.5">
            {sizes.map((sz, idx) => {
              const isSelected = slip.rows[sizeMenuRow]?.s === sz;
              const isHighlighted = sizeNavigated && idx === sizeHighlightIdx;
              const keyHint = idx < 9 ? String(idx + 1) : idx === 9 ? '0' : null;

              return (
                <button
                  key={sz}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={-1}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setSizeMenuRow(null);
                    setSizeNavigated(false);
                    onQuickSizeSelect(sizeMenuRow, sz);
                  }}
                  onMouseEnter={() => {
                    setSizeHighlightIdx(idx);
                    setSizeNavigated(true);
                  }}
                  className={`relative min-h-[46px] px-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-transform duration-75 active:scale-[0.95] cursor-pointer ${
                    isSelected
                      ? 'bg-[#1D5BFF] text-white shadow-xs'
                      : isHighlighted
                        ? 'bg-[#E0EAFF] dark:bg-[#20335A] text-[#1D5BFF] dark:text-[#93C5FD] ring-2 ring-[#1D5BFF]'
                        : 'bg-[#F4F5F7] dark:bg-[#1E242E] text-[#111827] dark:text-[#F3F4F6] border border-[#E2E6EC] dark:border-[#2C3442] hover:border-[#1D5BFF]'
                  }`}
                >
                  {keyHint && (
                    <span
                      className={`font-num absolute top-1 left-1.5 text-[10px] leading-none font-bold ${
                        isSelected
                          ? 'text-white/80'
                          : isHighlighted
                            ? 'text-[#1D5BFF] dark:text-[#93C5FD]'
                            : 'text-[#6B7280] dark:text-[#9CA3AF]'
                      }`}
                    >
                      {keyHint}
                    </span>
                  )}
                  <span className="truncate">{sz}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Menu Footer: Clear + Add New Size */}
          <div className="flex items-center gap-2 px-2.5 py-2 border-t border-[#E5E7EB] dark:border-[#262C36] bg-[#FAFBFD] dark:bg-[#12161D]">
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => {
                e.preventDefault();
                onCellChange(sizeMenuRow, 's', '');
                setSizeMenuRow(null);
              }}
              className="min-h-[40px] px-3 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-white dark:bg-[#1E242E] text-xs font-semibold text-[#4B5563] dark:text-[#D1D5DB] hover:bg-[#F3F4F6] cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => {
                e.preventDefault();
                setSizeMenuRow(null);
                onOpenAddSize();
              }}
              className="flex-1 min-h-[40px] px-3 rounded-xl border border-dashed border-[#1D5BFF] bg-[#EEF4FF] dark:bg-[#16233E] text-xs font-bold text-[#1D5BFF] dark:text-[#93C5FD] flex items-center justify-center gap-1.5 hover:bg-[#E0EAFF] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Size (+)</span>
            </button>
          </div>
        </div>
      )}

      {/* A5 Paginated Print-Only Sheet (Heading: Estimate, Per-Page "Page Total") */}
      <div className="print-only">
        {printPages.map((pageRows, pageIdx) => {
          const {
            qtyTotal: pageQty,
            gstAmount: pageGst,
            pageTotal,
          } = calcRowsTotals(pageRows, slip.gst);
          const startSl = pageIdx * PRINT_ROWS_PER_PAGE;
          const pageTotalLabel =
            printPages.length > 1 ? `Page ${pageIdx + 1} Total` : 'Page Total';

          return (
            <div key={pageIdx} className="print-page">
              <div className="flex items-baseline justify-between border-b-2 border-black pb-1.5 mb-2">
                <h1 className="text-lg font-bold text-black">Estimate</h1>
                {printPages.length > 1 && (
                  <span className="font-num text-xs font-semibold text-black">
                    Page {pageIdx + 1} of {printPages.length}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs mb-2 text-black">
                <div>
                  <span className="font-bold">Name: </span>
                  <span>{slip.name || '—'}</span>
                </div>
                <div>
                  <span className="font-bold">Mobile: </span>
                  <span className="font-num">{slip.mob || '—'}</span>
                </div>
                <div>
                  <span className="font-bold">Place: </span>
                  <span>{slip.place || '—'}</span>
                </div>
                <div>
                  <span className="font-bold">Date: </span>
                  <span className="font-num">{slip.date || '—'}</span>
                </div>
                <div className="col-span-2">
                  <span className="font-bold">Lorry / Transport: </span>
                  <span>{slip.transport || '—'}</span>
                </div>
              </div>

              <table className="w-full border-collapse table-fixed border-[1.5px] border-black text-black">
                <colgroup>
                  <col style={{ width: '30px' }} />
                  <col style={{ width: '15%' }} />
                  <col />
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '12%' }} />
                  <col style={{ width: '19%' }} />
                </colgroup>
                <thead>
                  <tr className="border-b border-black text-[11px] font-bold">
                    <th className="py-1 px-1 border-r border-black text-center">Sl</th>
                    <th className="py-1 px-1.5 border-r border-black text-right">Rate</th>
                    <th className="py-1 px-1.5 border-r border-black text-left">Particulars</th>
                    <th className="py-1 px-1 border-r border-black text-center">Size</th>
                    <th className="py-1 px-1.5 border-r border-black text-right">Qty</th>
                    <th className="py-1 px-1.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row, idx) => {
                    const lt = (Number(row.r) || 0) * (Number(row.q) || 0);
                    return (
                      <tr key={idx} className="border-b border-black text-xs">
                        <td className="font-num py-1 px-1 border-r border-black text-center">
                          {startSl + idx + 1}
                        </td>
                        <td className="font-num py-1 px-1.5 border-r border-black text-right">
                          {row.r ? formatINR(Number(row.r)) : ''}
                        </td>
                        <td className="py-1 px-1.5 border-r border-black text-left">{row.p}</td>
                        <td className="py-1 px-1 border-r border-black text-center">
                          {row.s || '-'}
                        </td>
                        <td className="font-num py-1 px-1.5 border-r border-black text-right">
                          {row.q ? formatINR(Number(row.q)) : ''}
                        </td>
                        <td className="font-num py-1 px-1.5 text-right font-semibold">
                          {lt ? formatINR(lt) : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  {slip.gst && (
                    <tr className="border-t border-black text-xs font-semibold">
                      <td colSpan={5} className="py-1 px-1.5 border-r border-black text-right">
                        GST @ 5%
                      </td>
                      <td className="font-num py-1 px-1.5 text-right">₹{formatINR(pageGst)}</td>
                    </tr>
                  )}
                  <tr className="border-t-[1.5px] border-black text-xs font-bold">
                    <td colSpan={4} className="py-1.5 px-1.5 border-r border-black text-right">
                      {pageTotalLabel}
                    </td>
                    <td className="font-num py-1.5 px-1.5 border-r border-black text-right">
                      {formatINR(pageQty)}
                    </td>
                    <td className="font-num py-1.5 px-1.5 text-right text-sm">
                      ₹{formatINR(pageTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          );
        })}
      </div>
    </>
  );
};
