import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { CatalogItem, Customer, formatINR, SlipRow } from '../types';

interface ConfirmModalProps {
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  message,
  confirmLabel = 'Yes, continue',
  onConfirm,
  onCancel,
}) => (
  <div
    className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
    onClick={onCancel}
  >
    <div
      className="w-full max-w-md rounded-2xl bg-white dark:bg-[#161B22] border border-[#D8DCE3] dark:border-[#262C36] p-6 shadow-xl"
      onClick={(e) => e.stopPropagation()}
    >
      <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">Please Confirm</h2>
      <p className="text-base text-[#4B5563] dark:text-[#D1D5DB] mt-2 leading-relaxed">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[48px] px-5 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F4F5F7] dark:bg-[#1E242E] hover:bg-[#E5E7EB] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-[48px] px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-sm cursor-pointer"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);

interface RowMenuModalProps {
  rowIndex: number;
  row: SlipRow;
  onAddRowAbove: (rowIndex: number) => void;
  onAddRowBelow: (rowIndex: number) => void;
  onDeleteRow: (rowIndex: number) => void;
  onClose: () => void;
}

export const RowMenuModal: React.FC<RowMenuModalProps> = ({
  rowIndex,
  row,
  onAddRowAbove,
  onAddRowBelow,
  onDeleteRow,
  onClose,
}) => {
  const lineTotal = (Number(row.r) || 0) * (Number(row.q) || 0);

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#161B22] border border-[#D8DCE3] dark:border-[#262C36] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] dark:border-[#262C36]">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
              Row {rowIndex + 1} Options
            </h2>
            {(row.p || row.r || row.q) && (
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate mt-0.5">
                {row.p || 'Item'}
                {row.r ? ` · ₹${formatINR(row.r)}` : ''}
                {row.s ? ` · ${row.s}` : ''}
                {row.q ? ` · Qty ${formatINR(row.q)}` : ''}
                {lineTotal ? ` · ₹${formatINR(lineTotal)}` : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close row options"
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E] text-[#4B5563] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-2.5 pb-safe">
          <button
            type="button"
            onClick={() => {
              onAddRowBelow(rowIndex);
              onClose();
            }}
            className="w-full min-h-[54px] px-4 rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Add New Row Below</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddRowAbove(rowIndex);
              onClose();
            }}
            className="w-full min-h-[50px] px-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Row Above</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onDeleteRow(rowIndex);
              onClose();
            }}
            className="w-full min-h-[54px] px-4 rounded-xl border border-[#FECACA] dark:border-[#5C2020] bg-[#FEF2F2] dark:bg-[#2B1414] hover:bg-[#FEE2E2] dark:hover:bg-[#3A1B1B] text-[#B91C1C] dark:text-[#FCA5A5] font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Trash2 className="w-5 h-5" />
            <span>Delete Row {rowIndex + 1}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface AddSizeModalProps {
  onAdd: (size: string) => boolean;
  onClose: () => void;
}

export const AddSizeModal: React.FC<AddSizeModalProps> = ({ onAdd, onClose }) => {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAdd(value)) {
      onClose();
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#161B22] border border-[#D8DCE3] dark:border-[#262C36] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">Add New Size</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add size dialog"
            className="min-w-[40px] min-h-[40px] rounded-xl hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E] text-[#4B5563] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. 4XL, 28, 38/42, XS"
          className="w-full min-h-[50px] px-3.5 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F9FAFB] dark:bg-[#0E1116] text-base text-[#111827] dark:text-[#F3F4F6] focus:outline-none focus:border-[#1D5BFF]"
        />

        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F4F5F7] dark:bg-[#1E242E] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[46px] px-5 rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-semibold text-sm cursor-pointer"
          >
            Add Size
          </button>
        </div>
      </form>
    </div>
  );
};

interface ItemPickerModalProps {
  items: CatalogItem[];
  onSelect: (item: CatalogItem) => void;
  onSelectCustom: (customName: string) => void;
  onClose: () => void;
}

export const ItemPickerModal: React.FC<ItemPickerModalProps> = ({
  items,
  onSelect,
  onSelectCustom,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => `${item.n} ${item.c}`.toLowerCase().includes(q));
  }, [items, query]);

  const trimmedQuery = query.trim();

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[82vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#161B22] border border-[#D8DCE3] dark:border-[#262C36] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] dark:border-[#262C36]">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">Choose Item</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close item picker"
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E] text-[#4B5563] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-[#E5E7EB] dark:border-[#262C36] space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tap to search or type custom item..."
              className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F9FAFB] dark:bg-[#0E1116] text-base text-[#111827] dark:text-[#F3F4F6] focus:outline-none focus:border-[#1D5BFF]"
            />
          </div>
          {trimmedQuery && (
            <button
              type="button"
              onClick={() => onSelectCustom(trimmedQuery)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#EEF4FF] dark:bg-[#16233E] text-[#1D5BFF] dark:text-[#60A5FA] font-semibold text-sm text-left cursor-pointer"
            >
              Use &ldquo;{trimmedQuery}&rdquo; directly
            </button>
          )}
        </div>

        <div className="overflow-y-auto p-3 space-y-2 pb-safe">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-[#6B7280] dark:text-[#9CA3AF] py-8">
              {items.length === 0
                ? 'No items yet. Add them in the Items section.'
                : 'No saved items match your search.'}
            </p>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={`${item.n}-${idx}`}
                type="button"
                onClick={() => onSelect(item)}
                className="w-full min-h-[54px] px-4 rounded-xl border border-[#E5E7EB] dark:border-[#262C36] bg-[#F9FAFB] dark:bg-[#1B212B] hover:border-[#1D5BFF] hover:bg-[#EEF4FF] dark:hover:bg-[#16233E] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <span className="font-semibold text-base text-[#111827] dark:text-[#F3F4F6]">
                  {item.n}
                </span>
                {item.c && (
                  <span className="font-num text-sm font-bold text-[#1D5BFF] dark:text-[#60A5FA]">
                    {item.c}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface CustomerPickerModalProps {
  customers: Customer[];
  onSelect: (customer: Customer) => void;
  onClose: () => void;
}

export const CustomerPickerModal: React.FC<CustomerPickerModalProps> = ({
  customers,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.name} ${c.place} ${c.transport ?? ''} ${c.mob}`.toLowerCase().includes(q)
    );
  }, [customers, query]);

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[82vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#161B22] border border-[#D8DCE3] dark:border-[#262C36] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] dark:border-[#262C36]">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">Saved Customers</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer picker"
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E] text-[#4B5563] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {customers.length > 0 && (
          <div className="p-4 border-b border-[#E5E7EB] dark:border-[#262C36]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search saved customers..."
                className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F9FAFB] dark:bg-[#0E1116] text-base text-[#111827] dark:text-[#F3F4F6] focus:outline-none focus:border-[#1D5BFF]"
              />
            </div>
          </div>
        )}

        <div className="overflow-y-auto p-3 space-y-2 pb-safe">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-[#6B7280] dark:text-[#9CA3AF] py-8">
              {customers.length === 0
                ? 'No saved customers yet. They save automatically when you save a slip.'
                : 'No matching customers found.'}
            </p>
          ) : (
            filtered.map((customer, idx) => (
              <button
                key={`${customer.name}-${idx}`}
                type="button"
                onClick={() => onSelect(customer)}
                className="w-full min-h-[58px] px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#262C36] bg-[#F9FAFB] dark:bg-[#1B212B] hover:border-[#1D5BFF] hover:bg-[#EEF4FF] dark:hover:bg-[#16233E] text-left transition-colors cursor-pointer"
              >
                <div className="font-bold text-base text-[#111827] dark:text-[#F3F4F6]">
                  {customer.name}
                </div>
                <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                  {customer.place || 'No place'}
                  {customer.transport ? ` · ${customer.transport}` : ''}
                  {customer.mob ? ` · ${customer.mob}` : ''}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
