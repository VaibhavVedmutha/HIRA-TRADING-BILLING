import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  CornerDownLeft,
  Delete,
  FileDown,
  Plus,
  Printer,
  Save,
} from 'lucide-react';
import { ActiveField } from '../types';

interface KeypadPanelProps {
  activeField: ActiveField;
  activeSizeValue: string;
  sizes: string[];
  isMobileKeypadOpen: boolean;
  onToggleMobileKeypad: () => void;
  onSave: () => void;
  onPrint: () => void;
  onExportPDF: () => void;
  onKey: (key: string) => void;
  onNavigate: (dr: number, dc: number) => void;
  onQuickSize: (size: string) => void;
  onOpenAddSize: () => void;
}

const NUM_KEYS: Array<{ label: string; value: string; isErase?: boolean }> = [
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '.', value: '.' },
  { label: '0', value: '0' },
  { label: '⌫', value: 'B', isErase: true },
];

export const KeypadPanel: React.FC<KeypadPanelProps> = ({
  activeField,
  activeSizeValue,
  sizes,
  isMobileKeypadOpen,
  onToggleMobileKeypad,
  onSave,
  onPrint,
  onExportPDF,
  onKey,
  onNavigate,
  onQuickSize,
  onOpenAddSize,
}) => {
  const preventFocusLoss = (e: React.MouseEvent | React.PointerEvent) => {
    e.preventDefault();
  };

  // Fire immediately on pointerdown for zero-latency POS/tablet keypad response
  const fireInstant = (e: React.PointerEvent, action: () => void) => {
    e.preventDefault();
    action();
  };

  const isSizeActive = activeField?.kind === 'cell' && activeField.col === 2;

  const activeFieldLabel = (() => {
    if (!activeField) return 'Tap any cell to type';
    if (activeField.kind === 'header') {
      const map = {
        name: 'Customer Name',
        place: 'Place',
        transport: 'Lorry / Transport',
        mob: 'Mobile No',
        date: 'Date',
      };
      return map[activeField.field];
    }
    const colNames = ['Rate', 'Particulars / Code', 'Size', 'Qty'];
    return `Row ${activeField.row + 1} · ${colNames[activeField.col]}`;
  })();

  const renderKeypadGrid = (compact = false) => (
    <div
      className="rounded-2xl bg-[#E7B647] dark:bg-[#3A2E14] p-2.5 shadow-inner border border-[#CFA033] dark:border-[#5C4A22] touch-manipulation select-none"
      onPointerDown={preventFocusLoss}
    >
      <div className={`grid grid-cols-3 ${compact ? 'gap-1.5' : 'gap-2'}`}>
        {NUM_KEYS.map((item) => (
          <button
            key={item.value}
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => fireInstant(e, () => onKey(item.value))}
            aria-label={item.isErase ? 'Erase' : `Key ${item.label}`}
            className={`${
              compact ? 'h-12 text-xl' : 'h-[54px] text-2xl'
            } font-num font-bold rounded-xl flex items-center justify-center touch-manipulation select-none transition-transform duration-75 active:scale-[0.94] active:translate-y-[1px] cursor-pointer ${
              item.isErase
                ? 'bg-[#F5D993] dark:bg-[#3F3116] text-[#78350F] dark:text-[#FDE68A] border-b-4 border-[#C99628] dark:border-[#241B0A] hover:bg-[#F7E0A6]'
                : 'bg-[#FBF0CF] dark:bg-[#4E3E1C] text-[#1C1917] dark:text-[#FEF3C7] border-b-4 border-[#D6A435] dark:border-[#2C220D] hover:bg-[#FDF6DF] dark:hover:bg-[#5B4922]'
            }`}
          >
            {item.isErase ? <Delete className="w-6 h-6" /> : item.label}
          </button>
        ))}

        {/* Bottom Row: CLR (1 col) + BIG ENTER (2 cols) */}
        <button
          type="button"
          tabIndex={-1}
          onPointerDown={(e) => fireInstant(e, () => onKey('C'))}
          aria-label="Clear cell"
          className={`${
            compact ? 'h-[52px] text-sm' : 'h-[60px] text-base'
          } font-extrabold rounded-xl flex items-center justify-center touch-manipulation select-none bg-[#F5D993] dark:bg-[#3F3116] text-[#78350F] dark:text-[#FDE68A] border-b-4 border-[#C99628] dark:border-[#241B0A] active:scale-[0.95] active:translate-y-[1px] transition-transform duration-75 cursor-pointer`}
        >
          CLR
        </button>

        <button
          type="button"
          tabIndex={-1}
          onPointerDown={(e) => fireInstant(e, () => onKey('E'))}
          aria-label="Enter / Next cell"
          className={`col-span-2 ${
            compact ? 'h-[52px] text-base' : 'h-[60px] text-lg'
          } font-extrabold rounded-xl flex items-center justify-center gap-2 touch-manipulation select-none bg-[#1D5BFF] hover:bg-[#1950E0] text-white border-b-4 border-[#1342BA] shadow-sm active:scale-[0.96] active:translate-y-[1px] transition-transform duration-75 cursor-pointer`}
        >
          <CornerDownLeft className="w-6 h-6 stroke-[2.75]" />
          <span>ENTER</span>
        </button>
      </div>
    </div>
  );

  const renderArrows = (compact = false) => (
    <div
      className={`grid grid-cols-3 ${compact ? 'gap-1.5' : 'gap-2'} touch-manipulation select-none`}
      onPointerDown={preventFocusLoss}
    >
      <div />
      <button
        type="button"
        tabIndex={-1}
        onPointerDown={(e) => fireInstant(e, () => onNavigate(-1, 0))}
        aria-label="Move up"
        className={`${
          compact ? 'h-11' : 'h-12'
        } rounded-xl bg-[#181C24] dark:bg-[#272E3B] text-white flex items-center justify-center hover:bg-[#272D3A] dark:hover:bg-[#353E4F] active:scale-[0.94] transition-transform duration-75 touch-manipulation cursor-pointer`}
      >
        <ArrowUp className="w-5 h-5" />
      </button>
      <div />
      <button
        type="button"
        tabIndex={-1}
        onPointerDown={(e) => fireInstant(e, () => onNavigate(0, -1))}
        aria-label="Move left"
        className={`${
          compact ? 'h-11' : 'h-12'
        } rounded-xl bg-[#181C24] dark:bg-[#272E3B] text-white flex items-center justify-center hover:bg-[#272D3A] dark:hover:bg-[#353E4F] active:scale-[0.94] transition-transform duration-75 touch-manipulation cursor-pointer`}
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        tabIndex={-1}
        onPointerDown={(e) => fireInstant(e, () => onNavigate(1, 0))}
        aria-label="Move down"
        className={`${
          compact ? 'h-11' : 'h-12'
        } rounded-xl bg-[#181C24] dark:bg-[#272E3B] text-white flex items-center justify-center hover:bg-[#272D3A] dark:hover:bg-[#353E4F] active:scale-[0.94] transition-transform duration-75 touch-manipulation cursor-pointer`}
      >
        <ArrowDown className="w-5 h-5" />
      </button>
      <button
        type="button"
        tabIndex={-1}
        onPointerDown={(e) => fireInstant(e, () => onNavigate(0, 1))}
        aria-label="Move right"
        className={`${
          compact ? 'h-11' : 'h-12'
        } rounded-xl bg-[#181C24] dark:bg-[#272E3B] text-white flex items-center justify-center hover:bg-[#272D3A] dark:hover:bg-[#353E4F] active:scale-[0.94] transition-transform duration-75 touch-manipulation cursor-pointer`}
      >
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );

  const renderQuickSizes = () => (
    <div
      className="rounded-xl bg-[#EEF2FF] dark:bg-[#1A2236] border border-[#C7D7FE] dark:border-[#2C3B5E] p-2.5 touch-manipulation select-none"
      onPointerDown={preventFocusLoss}
    >
      <div className="flex items-center justify-between mb-2 gap-2">
        <span className="text-xs font-semibold text-[#1E3A8A] dark:text-[#93C5FD]">
          Size (Tap or press 1–0 / letter)
        </span>
        {activeSizeValue && (
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => fireInstant(e, () => onQuickSize(''))}
            className="text-xs font-medium text-[#1D5BFF] dark:text-[#93C5FD] underline cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {sizes.map((sz, idx) => {
          const selected = activeSizeValue === sz;
          const keyHint = idx < 9 ? String(idx + 1) : idx === 9 ? '0' : null;
          return (
            <button
              key={sz}
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => fireInstant(e, () => onQuickSize(sz))}
              className={`relative h-11 rounded-lg text-xs font-bold transition-transform duration-75 active:scale-[0.94] touch-manipulation cursor-pointer truncate px-1 flex flex-col items-center justify-center leading-tight ${
                selected
                  ? 'bg-[#1D5BFF] text-white'
                  : 'bg-white dark:bg-[#111622] text-[#111827] dark:text-[#F3F4F6] border border-[#D8DCE3] dark:border-[#2D3648] hover:border-[#1D5BFF]'
              }`}
            >
              {keyHint && (
                <span
                  className={`font-num text-[9px] leading-none mb-0.5 ${
                    selected ? 'text-white/80' : 'text-[#6B7280] dark:text-[#9CA3AF]'
                  }`}
                >
                  {keyHint}
                </span>
              )}
              <span className="truncate max-w-full">{sz}</span>
            </button>
          );
        })}
        <button
          type="button"
          tabIndex={-1}
          onPointerDown={(e) => fireInstant(e, onOpenAddSize)}
          aria-label="Add new size"
          className="h-11 rounded-lg text-xs font-bold bg-[#1D5BFF]/10 dark:bg-[#1D5BFF]/25 text-[#1D5BFF] dark:text-[#93C5FD] border border-dashed border-[#1D5BFF] flex items-center justify-center gap-0.5 hover:bg-[#1D5BFF]/20 active:scale-[0.94] transition-transform duration-75 touch-manipulation cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Landscape Tablet & Desktop Right-Hand Dock (>= 1024px) */}
      <aside
        aria-label="Slip actions and numeric keypad"
        onMouseDown={preventFocusLoss}
        className="no-print hidden lg:flex flex-col gap-3 w-[280px] xl:w-[300px] shrink-0 border-l border-[#D8DCE3] dark:border-[#262C36] bg-white dark:bg-[#161B22] p-3.5 overflow-y-auto"
      >
        <button
          type="button"
          tabIndex={-1}
          onMouseDown={preventFocusLoss}
          onClick={onSave}
          className="w-full min-h-[56px] rounded-2xl bg-[#1D5BFF] hover:bg-[#184ED9] active:scale-[0.98] text-white font-bold text-lg flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer whitespace-nowrap"
        >
          <Save className="w-5 h-5" />
          <span>SAVE SLIP</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={preventFocusLoss}
            onClick={onPrint}
            className="min-h-[48px] rounded-xl border border-[#D8DCE3] dark:border-[#2D333D] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={preventFocusLoss}
            onClick={onExportPDF}
            className="min-h-[48px] rounded-xl border border-[#D8DCE3] dark:border-[#2D333D] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            <span>PDF</span>
          </button>
        </div>

        <div className="text-xs font-medium text-[#525A66] dark:text-[#9CA3AF] flex items-center justify-between px-1 pt-0.5">
          <span>Active cell</span>
          <span className="font-semibold text-[#111827] dark:text-[#F3F4F6] truncate max-w-[170px]">
            {activeFieldLabel}
          </span>
        </div>

        {isSizeActive && renderQuickSizes()}

        {renderKeypadGrid(false)}

        {renderArrows(false)}
      </aside>

      {/* Portrait Tablet & Mobile Docked Bottom Tray (< 1024px) */}
      <div
        onMouseDown={preventFocusLoss}
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#161B22]/95 backdrop-blur-md border-t border-[#D8DCE3] dark:border-[#262C36] shadow-[0_-6px_24px_rgba(0,0,0,0.08)] pb-safe"
      >
        {/* Compact Action Bar (Delete button intentionally hidden here; delete is in History only) */}
        <div className="flex items-center gap-2 px-3 py-2">
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={preventFocusLoss}
            onClick={onSave}
            className="flex-1 min-h-[48px] rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] active:scale-[0.98] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>SAVE</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={preventFocusLoss}
            onClick={onPrint}
            aria-label="Print slip"
            className="min-h-[48px] px-3.5 rounded-xl border border-[#D8DCE3] dark:border-[#2D333D] bg-[#F8F9FA] dark:bg-[#1E242E] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={preventFocusLoss}
            onClick={onExportPDF}
            aria-label="Download PDF"
            className="min-h-[48px] px-3.5 rounded-xl border border-[#D8DCE3] dark:border-[#2D333D] bg-[#F8F9FA] dark:bg-[#1E242E] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            <span className="hidden sm:inline">PDF</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={preventFocusLoss}
            onClick={onToggleMobileKeypad}
            aria-label={isMobileKeypadOpen ? 'Hide keypad' : 'Show keypad'}
            className="min-h-[48px] px-3 rounded-xl bg-[#181C24] dark:bg-[#272E3B] text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>Keypad</span>
            {isMobileKeypadOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Collapsible Portrait Keypad Deck */}
        {isMobileKeypadOpen && (
          <div className="px-3 pb-3 pt-1 border-t border-[#E5E7EB] dark:border-[#262C36] space-y-2">
            {isSizeActive && renderQuickSizes()}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_170px] gap-2.5 items-center">
              {renderKeypadGrid(true)}
              <div className="flex flex-col gap-2">
                <div className="text-xs font-medium text-[#525A66] dark:text-[#9CA3AF] text-center truncate">
                  {activeFieldLabel}
                </div>
                {renderArrows(true)}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
