import React, { useMemo, useState } from 'react';
import { FilePlus2, Search, Trash2, Users } from 'lucide-react';
import { Customer } from '../types';

interface CustomersViewProps {
  customers: Customer[];
  onStartSlipForCustomer: (customer: Customer) => void;
  onDeleteCustomer: (index: number) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  onStartSlipForCustomer,
  onDeleteCustomer,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers
      .map((customer, index) => ({ customer, index }))
      .filter(({ customer }) =>
        !q
          ? true
          : `${customer.name} ${customer.place} ${customer.transport ?? ''} ${customer.mob}`
              .toLowerCase()
              .includes(q)
      );
  }, [customers, query]);

  return (
    <div className="w-full max-w-3xl mx-auto pb-12">
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
          Customers
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
          Customers save automatically whenever you save a slip with their name.
        </p>
      </div>

      {customers.length > 0 && (
        <div className="relative mb-5">
          <Search className="w-5 h-5 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved customers by name, place, or mobile"
            className="w-full min-h-[52px] pl-11 pr-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-white dark:bg-[#161B22] text-base text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D5BFF]"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] bg-white dark:bg-[#161B22] p-10 text-center">
          <Users className="w-10 h-10 text-[#9CA3AF] mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-[#111827] dark:text-[#F3F4F6]">
            {customers.length === 0 ? 'No saved customers yet' : 'No matching customers'}
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1">
            {customers.length === 0
              ? 'Save any slip with a customer name and they will appear here for one-tap reuse.'
              : 'Try searching with a different keyword.'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-[#D8DCE3] dark:border-[#262C36] divide-y divide-[#E5E7EB] dark:divide-[#262C36] overflow-hidden">
          {filtered.map(({ customer, index }) => (
            <div
              key={`${customer.name}-${index}`}
              className="p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="font-bold text-base text-[#111827] dark:text-[#F3F4F6] truncate">
                  {customer.name}
                </div>
                <div className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 flex flex-wrap gap-x-2">
                  <span>{customer.place || 'No place saved'}</span>
                  {customer.transport && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{customer.transport}</span>
                    </>
                  )}
                  {customer.mob && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-num">{customer.mob}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onStartSlipForCustomer(customer)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <FilePlus2 className="w-4 h-4" />
                  <span>New Slip</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCustomer(index)}
                  aria-label={`Delete ${customer.name}`}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#FECACA] dark:border-[#5C2020] bg-[#FEF2F2] dark:bg-[#2B1414] hover:bg-[#FEE2E2] text-[#B91C1C] dark:text-[#FCA5A5] inline-flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
