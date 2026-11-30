import React, { useState } from 'react';
import { Package, Plus, Ruler, Trash2, X } from 'lucide-react';
import { CatalogItem } from '../types';

interface ItemsViewProps {
  items: CatalogItem[];
  sizes: string[];
  onAddItem: (name: string, code: string) => boolean;
  onUpdateCode: (index: number, code: string) => void;
  onDeleteItem: (index: number) => void;
  onAddSize: (size: string) => boolean;
  onDeleteSize: (index: number) => void;
}

export const ItemsView: React.FC<ItemsViewProps> = ({
  items,
  sizes,
  onAddItem,
  onUpdateCode,
  onDeleteItem,
  onAddSize,
  onDeleteSize,
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [newSize, setNewSize] = useState('');

  const handleSubmitItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddItem(name, code)) {
      setName('');
      setCode('');
    }
  };

  const handleSubmitSize = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddSize(newSize)) {
      setNewSize('');
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto pb-12 space-y-8">
      {/* Items Section */}
      <section>
        <div className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
            Items &amp; Quick Codes
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
            Assign numeric codes to garments so typing a code on the keypad fills the item
            automatically.
          </p>
        </div>

        <form
          onSubmit={handleSubmitItem}
          className="bg-white dark:bg-[#161B22] rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] p-4 mb-4 grid grid-cols-1 sm:grid-cols-[1fr_160px_auto] gap-3"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New item name (e.g. Polo T-Shirt)"
            className="min-h-[50px] px-3.5 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F9FAFB] dark:bg-[#0E1116] text-base text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D5BFF]"
          />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Code (e.g. 1125)"
            className="font-num min-h-[50px] px-3.5 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F9FAFB] dark:bg-[#0E1116] text-base text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D5BFF]"
          />
          <button
            type="submit"
            className="min-h-[50px] px-5 rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </button>
        </form>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] bg-white dark:bg-[#161B22] p-8 text-center">
            <Package className="w-9 h-9 text-[#9CA3AF] mx-auto mb-2.5" />
            <h2 className="text-base font-semibold text-[#111827] dark:text-[#F3F4F6]">
              No items yet
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1">
              Add your frequently billed items above for faster tablet entry.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] divide-y divide-[#E5E7EB] dark:divide-[#262C36] overflow-hidden">
            {items.map((item, idx) => (
              <div
                key={`${item.n}-${idx}`}
                className="p-3.5 sm:px-4 flex flex-wrap items-center justify-between gap-3"
              >
                <span className="font-semibold text-base text-[#111827] dark:text-[#F3F4F6]">
                  {item.n}
                </span>

                <div className="flex items-center gap-2.5">
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                    <span>Code</span>
                    <input
                      type="text"
                      value={item.c}
                      onChange={(e) => onUpdateCode(idx, e.target.value)}
                      placeholder="None"
                      className="font-num w-28 min-h-[44px] px-3 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F9FAFB] dark:bg-[#0E1116] text-sm font-semibold text-center text-[#111827] dark:text-[#F3F4F6] focus:outline-none focus:border-[#1D5BFF]"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(idx)}
                    aria-label={`Delete ${item.n}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-[#FECACA] dark:border-[#5C2020] bg-[#FEF2F2] dark:bg-[#2B1414] hover:bg-[#FEE2E2] text-[#B91C1C] dark:text-[#FCA5A5] inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sizes Management Section */}
      <section className="pt-6 border-t border-[#E5E7EB] dark:border-[#262C36]">
        <div className="mb-4 flex items-center gap-2">
          <Ruler className="w-5 h-5 text-[#1D5BFF]" />
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
              Sizes
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Add custom sizes to appear in the Size dropdown and 1-tap Size keypad strip.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmitSize}
          className="bg-white dark:bg-[#161B22] rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] p-4 mb-4 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={newSize}
            onChange={(e) => setNewSize(e.target.value)}
            placeholder="New size (e.g. 4XL, XS, 28/30, 40)"
            className="flex-1 min-h-[50px] px-3.5 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F9FAFB] dark:bg-[#0E1116] text-base text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D5BFF]"
          />
          <button
            type="submit"
            className="min-h-[50px] px-5 rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Size</span>
          </button>
        </form>

        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] p-4">
          {sizes.length === 0 ? (
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] text-center py-4">
              No sizes configured. Add a size above.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {sizes.map((sz, idx) => (
                <div
                  key={`${sz}-${idx}`}
                  className="min-h-[48px] pl-3.5 pr-1.5 rounded-xl border border-[#E5E7EB] dark:border-[#262C36] bg-[#F9FAFB] dark:bg-[#1B212B] flex items-center justify-between gap-2"
                >
                  <span className="font-semibold text-sm text-[#111827] dark:text-[#F3F4F6] truncate">
                    {sz}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteSize(idx)}
                    aria-label={`Remove size ${sz}`}
                    className="min-w-[36px] min-h-[36px] rounded-lg text-[#DC2626] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#2B1414] inline-flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
