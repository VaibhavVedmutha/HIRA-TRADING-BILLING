import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ClipboardList,
  Download,
  FilePlus2,
  Moon,
  Package,
  ReceiptText,
  Sun,
  Users,
  WifiOff,
} from 'lucide-react';
import {
  AddSizeModal,
  ConfirmModal,
  CustomerPickerModal,
  ItemPickerModal,
  RowMenuModal,
} from './components/AppModals';
import { CustomersView } from './components/CustomersView';
import { InstallApkModal } from './components/InstallApkModal';
import { ItemsView } from './components/ItemsView';
import { KeypadPanel } from './components/KeypadPanel';
import { PreviousSlipsView } from './components/PreviousSlipsView';
import { SlipEditor } from './components/SlipEditor';
import { useOfflineStorage } from './hooks/useOfflineStorage';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import {
  ActiveField,
  CatalogItem,
  createBlankRow,
  createFreshSlip,
  Customer,
  DEFAULT_SIZES,
  isSlipUsed,
  loadStore,
  saveStore,
  Slip,
  SlipRow,
  StoreState,
  ViewMode,
} from './types';
import { downloadOfflineHtml } from './utils/offlineBundle';
import { exportSlipPDF } from './utils/pdf';

interface PendingConfirm {
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

function ensureRowsAhead(rows: SlipRow[], rowIdx: number): SlipRow[] {
  if (rowIdx < rows.length - 2) return rows;
  const needed = rowIdx - (rows.length - 3);
  if (needed <= 0) return rows;
  return [...rows, ...Array.from({ length: needed }, () => createBlankRow())];
}

function carryItemToNextRow(rows: SlipRow[], fromIdx: number): SlipRow[] {
  const source = rows[fromIdx];
  if (!source) return rows;
  const itemText = source.p.trim();
  const expanded = ensureRowsAhead(rows, fromIdx);
  const nextIdx = fromIdx + 1;
  const nextRow = expanded[nextIdx];
  if (!nextRow) return expanded;

  if (itemText) {
    if (!nextRow.p.trim() || nextRow.auto) {
      if (nextRow.p === itemText && nextRow.auto) return expanded;
      return expanded.map((r, idx) =>
        idx === nextIdx ? { ...r, p: itemText, auto: true } : r
      );
    }
    return expanded;
  }

  if (nextRow.auto) {
    return expanded.map((r, idx) =>
      idx === nextIdx ? { ...r, p: '', auto: false } : r
    );
  }
  return expanded;
}

function upsertSlipIntoStore(prev: StoreState, slip: Slip): StoreState {
  const savedSlip: Slip = {
    ...slip,
    saved: true,
    rows: slip.rows.map((r) => ({ ...r })),
  };

  const nextSlips = [...prev.slips];
  const existingIdx = nextSlips.findIndex((s) => s.id === savedSlip.id);
  if (existingIdx >= 0) {
    nextSlips[existingIdx] = savedSlip;
  } else {
    nextSlips.unshift(savedSlip);
  }

  const nextCustomers = [...prev.customers];
  const trimmedName = savedSlip.name.trim();
  if (trimmedName) {
    const custObj: Customer = {
      name: trimmedName,
      place: savedSlip.place.trim(),
      mob: savedSlip.mob.trim(),
      transport: (savedSlip.transport ?? '').trim(),
    };
    const custIdx = nextCustomers.findIndex(
      (c) => c.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (custIdx >= 0) {
      nextCustomers[custIdx] = custObj;
    } else {
      nextCustomers.push(custObj);
    }
  }

  return {
    ...prev,
    slips: nextSlips,
    customers: nextCustomers,
  };
}

export default function App() {
  const [store, setStore] = useState<StoreState>(() => loadStore());
  const [cur, setCur] = useState<Slip>(() => createFreshSlip());
  const [view, setView] = useState<ViewMode>('slip');
  const [activeField, setActiveField] = useState<ActiveField>({ kind: 'cell', row: 0, col: 0 });
  const [isMobileKeypadOpen, setIsMobileKeypadOpen] = useState(true);
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string>('');
  const [toastMsg, setToastMsg] = useState('');
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [itemPickerRow, setItemPickerRow] = useState<number | null>(null);
  const [showCustomerPicker, setShowCustomerPicker] = useState(false);
  const [rowMenuIndex, setRowMenuIndex] = useState<number | null>(null);
  const [showAddSizeModal, setShowAddSizeModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);

  const isFreshRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const cellRefs = useRef<Map<string, HTMLElement>>(new Map());

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { isOfflineReady, isStoragePersisted } = useOfflineStorage();
  const isOnline = useOnlineStatus();

  // Persist store changes to localStorage ('slipmaker1')
  useEffect(() => {
    saveStore(store);
  }, [store]);

  // Always-on Auto-Save: automatically saves the active slip whenever it contains any item/rate/qty
  useEffect(() => {
    if (!isSlipUsed(cur)) return;
    setStore((prev) => upsertSlipIntoStore(prev, cur));
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastAutoSavedAt(timeStr);
  }, [cur]);

  // Apply light/dark mode class cleanly onto <html>
  const effectiveDark =
    store.theme === 'dark' ||
    (store.theme === undefined &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', effectiveDark);
  }, [effectiveDark]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2000);
  }, []);

  const registerCellRef = useCallback(
    (key: string, el: HTMLElement | null) => {
      if (el) {
        cellRefs.current.set(key, el);
      } else {
        cellRefs.current.delete(key);
      }
    },
    []
  );

  // Move active cell highlight & focus (table inputs use inputMode="none" so soft keyboard never auto-opens)
  const focusCell = useCallback((row: number, col: 0 | 1 | 2 | 3) => {
    setActiveField({ kind: 'cell', row, col });
    setCur((prev) => {
      const expanded = ensureRowsAhead(prev.rows, row);
      return expanded === prev.rows ? prev : { ...prev, rows: expanded };
    });
    window.requestAnimationFrame(() => {
      const el = cellRefs.current.get(`${row}:${col}`);
      if (el) {
        el.focus();
      }
    });
  }, []);

  const focusHeader = useCallback((field: 'name' | 'place' | 'transport' | 'mob' | 'date') => {
    setActiveField({ kind: 'header', field });
    window.requestAnimationFrame(() => {
      const el = cellRefs.current.get(`h:${field}`);
      if (el) {
        el.focus();
      }
    });
  }, []);

  const curRef = useRef<Slip>(cur);
  curRef.current = cur;

  const toggleTheme = () => {
    setStore((prev) => ({
      ...prev,
      theme: effectiveDark ? 'light' : 'dark',
    }));
  };

  // Resolve item code in Particulars column
  const resolveCodeValue = useCallback(
    (value: string, finalize: boolean): { resolvedName: string; jumped: boolean } | null => {
      const trimmed = value.trim();
      if (!trimmed) return null;
      const match = store.items.find((item) => item.c && item.c === trimmed);
      if (!match) return null;
      if (
        !finalize &&
        store.items.some((item) => item.c !== trimmed && item.c.startsWith(trimmed))
      ) {
        return null;
      }
      return { resolvedName: match.n, jumped: !finalize };
    },
    [store.items]
  );

  // Header & Cell updates
  const handleHeaderChange = useCallback(
    (field: 'name' | 'place' | 'transport' | 'mob' | 'date', value: string) => {
      setCur((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleCellChange = useCallback(
    (rowIdx: number, field: 'r' | 'p' | 's' | 'q', value: string) => {
      let shouldJumpToSize = false;
      setCur((prev) => {
        let shouldCarry = false;
        const updatedRows = prev.rows.map((r, idx) => {
          if (idx !== rowIdx) return r;
          if (field === 'p') {
            const res = resolveCodeValue(value, false);
            if (res) {
              shouldJumpToSize = res.jumped;
              shouldCarry = true;
              return { ...r, p: res.resolvedName, auto: false };
            }
            // Carry immediately when user types non-numeric item text or clears Particulars
            const trimmed = value.trim();
            if (!trimmed || /[^0-9.]/.test(trimmed)) {
              shouldCarry = true;
            }
            return { ...r, p: value, auto: false };
          }
          // Filling Rate, Size, or Qty promotes an auto-carried row and carries the item to the next line
          const nextRow = { ...r, [field]: value };
          if (value.trim() && nextRow.p.trim()) {
            nextRow.auto = false;
            shouldCarry = true;
          }
          return nextRow;
        });

        const withAhead = ensureRowsAhead(updatedRows, rowIdx);
        return {
          ...prev,
          rows: shouldCarry ? carryItemToNextRow(withAhead, rowIdx) : withAhead,
        };
      });
      if (shouldJumpToSize) {
        focusCell(rowIdx, 2);
      }
    },
    [resolveCodeValue, focusCell]
  );

  const handleParticularsBlur = useCallback(
    (rowIdx: number) => {
      setCur((prev) => {
        const row = prev.rows[rowIdx];
        if (!row) return prev;
        const res = resolveCodeValue(row.p, true);
        let nextRows = prev.rows;
        if (res) {
          nextRows = prev.rows.map((r, idx) =>
            idx === rowIdx ? { ...r, p: res.resolvedName, auto: false } : r
          );
        }
        if (nextRows[rowIdx]?.p.trim() && !nextRows[rowIdx]?.auto) {
          nextRows = carryItemToNextRow(nextRows, rowIdx);
        }
        return nextRows === prev.rows ? prev : { ...prev, rows: nextRows };
      });
    },
    [resolveCodeValue]
  );

  const handleFocusField = useCallback((field: ActiveField, hasExistingValue: boolean) => {
    setActiveField(field);
    const isNumericTarget =
      (field?.kind === 'header' && field.field === 'mob') ||
      (field?.kind === 'cell' && (field.col === 0 || field.col === 1 || field.col === 3));
    isFreshRef.current = isNumericTarget && hasExistingValue;

    if (field?.kind === 'cell') {
      setCur((prev) => {
        const expanded = ensureRowsAhead(prev.rows, field.row);
        return expanded === prev.rows ? prev : { ...prev, rows: expanded };
      });
    }
  }, []);

  // Grid navigation (arrows move 1 cell at a time so Particulars is always reachable)
  const navigateGrid = useCallback(
    (dr: number, dc: number, allowAddRow = false) => {
      if (!activeField || activeField.kind !== 'cell') {
        focusCell(0, 0);
        return;
      }

      let row = activeField.row + dr;
      let col = activeField.col + dc;

      if (col > 3) {
        col = 0;
        row += 1;
      } else if (col < 0) {
        col = 3;
        row -= 1;
      }

      if (row < 0) row = 0;

      if (row >= cur.rows.length) {
        if (allowAddRow) {
          setCur((prev) => ({
            ...prev,
            rows: ensureRowsAhead([...prev.rows, createBlankRow()], row),
          }));
          focusCell(row, col as 0 | 1 | 2 | 3);
          return;
        }
        row = cur.rows.length - 1;
      }

      focusCell(row, col as 0 | 1 | 2 | 3);
    },
    [activeField, cur.rows.length, focusCell]
  );

  // Select an item from inline Particulars autocomplete suggestions
  const handleSelectParticularsSuggestion = useCallback(
    (row: number, itemName: string) => {
      setCur((prev) => {
        const updated = prev.rows.map((r, idx) =>
          idx === row ? { ...r, p: itemName, auto: false } : r
        );
        const withAhead = ensureRowsAhead(updated, row);
        return { ...prev, rows: carryItemToNextRow(withAhead, row) };
      });
      focusCell(row, 2);
    },
    [focusCell]
  );

  const handleQuickSizeSelect = useCallback(
    (row: number, size: string) => {
      handleCellChange(row, 's', size);
      if (size) {
        focusCell(row, 3);
      }
    },
    [handleCellChange, focusCell]
  );

  // Tally-style header keyboard flow: Enter advances Name -> Place -> Transport -> Mobile -> Date -> Row 1 Rate
  const handleHeaderKeyDown = useCallback(
    (
      e: React.KeyboardEvent<HTMLInputElement>,
      field: 'name' | 'place' | 'transport' | 'mob' | 'date'
    ) => {
      const order: Array<'name' | 'place' | 'transport' | 'mob' | 'date'> = [
        'name',
        'place',
        'transport',
        'mob',
        'date',
      ];
      const idx = order.indexOf(field);
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          if (idx > 0) focusHeader(order[idx - 1]);
        } else if (idx < order.length - 1) {
          focusHeader(order[idx + 1]);
        } else {
          focusCell(0, 0);
        }
        return;
      }
      if (e.key === 'Backspace' && e.currentTarget.value === '' && idx > 0) {
        e.preventDefault();
        focusHeader(order[idx - 1]);
      }
    },
    [focusCell, focusHeader]
  );

  // Advance forward via Enter or keypad ↵: ALWAYS lands in Particulars from Rate (stays until Enter, code, or suggestion)
  const advanceFromCell = useCallback(
    (row: number, col: 0 | 1 | 2 | 3) => {
      if (col === 0) {
        focusCell(row, 1);
        return;
      }

      if (col === 1) {
        // Resolve code (if any) and carry item forward to next line before moving to Size
        setCur((prev) => {
          const target = prev.rows[row];
          if (!target) return prev;
          const res = resolveCodeValue(target.p, true);
          const resolvedName = res ? res.resolvedName : target.p;
          const hasText = Boolean(resolvedName.trim());
          const updated = prev.rows.map((r, idx) =>
            idx === row
              ? { ...r, p: resolvedName, auto: hasText ? false : r.auto }
              : r
          );
          return {
            ...prev,
            rows: hasText ? carryItemToNextRow(updated, row) : updated,
          };
        });
        focusCell(row, 2);
        return;
      }

      if (col === 2) {
        focusCell(row, 3);
        return;
      }

      // From Qty (col 3) -> next row Rate (col 0), carrying item to next row if present
      const nextRowIdx = row + 1;
      setCur((prev) => {
        let rows = ensureRowsAhead(prev.rows, nextRowIdx);
        if (rows[row]?.p.trim()) {
          rows = carryItemToNextRow(rows, row);
        }
        return { ...prev, rows };
      });
      focusCell(nextRowIdx, 0);
    },
    [focusCell, resolveCodeValue]
  );

  // External physical keyboard navigation inside table cells (Tally Prime style + Size shortcuts)
  const handleCellKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>, row: number, col: 0 | 1 | 2 | 3) => {
      const isSizeCell = col === 2;

      // External keyboard shortcuts when focused on Size column (col 2)
      if (isSizeCell && !e.ctrlKey && !e.altKey && !e.metaKey) {
        // Number shortcuts 1-9 and 0 directly select 1st..10th size and jump straight to Qty
        if (/^[0-9]$/.test(e.key)) {
          const idx = e.key === '0' ? 9 : Number(e.key) - 1;
          const targetSize = store.sizes[idx];
          if (targetSize) {
            e.preventDefault();
            handleQuickSizeSelect(row, targetSize);
          }
          return;
        }
        // '+' opens Add New Size modal
        if (e.key === '+') {
          e.preventDefault();
          setShowAddSizeModal(true);
          return;
        }
        // Backspace / Delete clears current size, or steps back to Particulars if already empty
        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          const currentSize = curRef.current.rows[row]?.s ?? '';
          if (currentSize) {
            handleCellChange(row, 's', '');
          } else {
            focusCell(row, 1);
          }
          return;
        }
        // Letter shortcut (a-z): cycles sizes starting with that letter (e.g. s -> S, m -> M, l -> L, x -> XL -> XXL, f -> Free)
        if (/^[a-zA-Z]$/.test(e.key)) {
          const letter = e.key.toLowerCase();
          const matches = store.sizes.filter((sz) => sz.toLowerCase().startsWith(letter));
          if (matches.length > 0) {
            e.preventDefault();
            const currentSize = curRef.current.rows[row]?.s ?? '';
            const curMatchIdx = matches.findIndex(
              (m) => m.toLowerCase() === currentSize.toLowerCase()
            );
            const nextSize = matches[(curMatchIdx + 1) % matches.length];
            handleCellChange(row, 's', nextSize);
          }
          return;
        }
      }

      // Tally Prime signature: Backspace on an empty input steps back to previous cell
      if (e.key === 'Backspace' && !isSizeCell && !e.ctrlKey && !e.altKey && !e.metaKey) {
        const input = e.currentTarget as HTMLInputElement;
        if (input.value === '') {
          e.preventDefault();
          if (col === 0) {
            if (row > 0) focusCell(row - 1, 3);
            else focusHeader('date');
          } else {
            focusCell(row, (col - 1) as 0 | 1 | 2 | 3);
          }
          return;
        }
      }

      if (e.key === 'Tab') {
        if (!e.shiftKey) {
          if (col === 0 || col === 1 || col === 3) {
            e.preventDefault();
            setActiveField({ kind: 'cell', row, col });
            advanceFromCell(row, col);
            return;
          }
        } else if (col === 0 && row > 0) {
          e.preventDefault();
          focusCell(row - 1, 3);
          return;
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        setActiveField({ kind: 'cell', row, col });
        if (e.shiftKey) {
          if (col === 0 && row === 0) {
            focusHeader('date');
          } else {
            const prevCol = col === 0 ? 3 : ((col - 1) as 0 | 1 | 2 | 3);
            const prevRow = col === 0 ? Math.max(0, row - 1) : row;
            focusCell(prevRow, prevCol);
          }
        } else {
          advanceFromCell(row, col);
        }
        return;
      }

      if (e.key === 'ArrowUp' && !isSizeCell) {
        e.preventDefault();
        focusCell(Math.max(0, row - 1), col);
        return;
      }

      if (e.key === 'ArrowDown' && !isSizeCell) {
        e.preventDefault();
        const nextRow = row + 1;
        if (nextRow < curRef.current.rows.length) {
          focusCell(nextRow, col);
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (isSizeCell) {
          e.preventDefault();
          focusCell(row, 1);
          return;
        }
        const input = e.currentTarget as HTMLInputElement;
        const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
        const allSelected =
          input.selectionStart === 0 && input.selectionEnd === input.value.length;
        if (atStart || allSelected) {
          e.preventDefault();
          const prevCol = col === 0 ? 3 : ((col - 1) as 0 | 1 | 2 | 3);
          const prevRow = col === 0 ? Math.max(0, row - 1) : row;
          focusCell(prevRow, prevCol);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        if (isSizeCell) {
          e.preventDefault();
          focusCell(row, 3);
          return;
        }
        const input = e.currentTarget as HTMLInputElement;
        const len = input.value.length;
        const atEnd = input.selectionStart === len && input.selectionEnd === len;
        const allSelected = input.selectionStart === 0 && input.selectionEnd === len;
        if (atEnd || allSelected) {
          e.preventDefault();
          const nextCol = col === 3 ? 0 : ((col + 1) as 0 | 1 | 2 | 3);
          const nextRow = col === 3 ? row + 1 : row;
          focusCell(nextRow, nextCol);
        }
      }
    },
    [advanceFromCell, focusCell, focusHeader, handleCellChange, handleQuickSizeSelect, store.sizes]
  );

  // Instant Tactile Keypad handler (reads latest curRef so rapid multi-taps never drop a digit)
  const handleKeypadPress = useCallback(
    (k: string) => {
      if (k === 'E') {
        if (activeField?.kind === 'cell') {
          advanceFromCell(activeField.row, activeField.col);
        } else if (activeField?.kind === 'header') {
          const order: Array<'name' | 'place' | 'transport' | 'mob' | 'date'> = [
            'name',
            'place',
            'transport',
            'mob',
            'date',
          ];
          const idx = order.indexOf(activeField.field);
          if (idx >= 0 && idx < order.length - 1) {
            focusHeader(order[idx + 1]);
          } else {
            focusCell(0, 0);
          }
        } else {
          focusCell(0, 0);
        }
        return;
      }

      if (!activeField) {
        focusCell(0, 0);
        return;
      }

      const applyEdit = (currentValue: string, allowDecimal: boolean): string => {
        if (k === 'C') {
          isFreshRef.current = false;
          return '';
        }
        if (k === 'B') {
          isFreshRef.current = false;
          return currentValue.slice(0, -1);
        }
        let base = isFreshRef.current ? '' : currentValue;
        if (k === '.') {
          if (!allowDecimal) return currentValue;
          if (!base.includes('.')) base = (base || '0') + '.';
        } else {
          base += k;
        }
        isFreshRef.current = false;
        return base;
      };

      if (activeField.kind === 'header') {
        if (activeField.field !== 'mob') return;
        const nextMob = applyEdit(curRef.current.mob, false);
        curRef.current = { ...curRef.current, mob: nextMob };
        setCur((prev) => ({ ...prev, mob: nextMob }));
        return;
      }

      const { row, col } = activeField;
      if (col === 2) return;

      const fieldMap: Record<0 | 1 | 3, 'r' | 'p' | 'q'> = { 0: 'r', 1: 'p', 3: 'q' };
      const fieldKey = fieldMap[col];
      const currentRow = curRef.current.rows[row];
      if (!currentRow) return;

      const updatedValue = applyEdit(currentRow[fieldKey], col !== 1);
      const nextRowsSnapshot = curRef.current.rows.map((r, idx) =>
        idx === row ? { ...r, [fieldKey]: updatedValue } : r
      );
      curRef.current = { ...curRef.current, rows: nextRowsSnapshot };
      handleCellChange(row, fieldKey, updatedValue);
    },
    [activeField, advanceFromCell, focusCell, focusHeader, handleCellChange]
  );

  const handleQuickSize = useCallback(
    (size: string) => {
      if (!activeField || activeField.kind !== 'cell') return;
      handleQuickSizeSelect(activeField.row, size);
    },
    [activeField, handleQuickSizeSelect]
  );

  // Explicit Save (flushes immediately even though auto-save is always on)
  const saveCurrentSlip = useCallback((): Slip | null => {
    if (!isSlipUsed(cur)) {
      showToast('Add at least one item first');
      return null;
    }

    const savedSlip: Slip = {
      ...cur,
      saved: true,
      rows: cur.rows.map((r) => ({ ...r })),
    };

    setCur(savedSlip);
    setStore((prev) => upsertSlipIntoStore(prev, savedSlip));
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastAutoSavedAt(timeStr);
    showToast('Slip saved');
    return savedSlip;
  }, [cur, showToast]);

  const handleStartNewSlip = useCallback((prefillCustomer?: Customer) => {
    const fresh = createFreshSlip();
    if (prefillCustomer) {
      fresh.name = prefillCustomer.name;
      fresh.place = prefillCustomer.place;
      fresh.mob = prefillCustomer.mob;
      fresh.transport = prefillCustomer.transport ?? '';
    }
    setCur(fresh);
    setLastAutoSavedAt('');
    setView('slip');
    setActiveField({ kind: 'cell', row: 0, col: 0 });
  }, []);

  const handlePrintCurrent = useCallback(() => {
    const saved = saveCurrentSlip();
    if (saved) {
      window.setTimeout(() => window.print(), 150);
    }
  }, [saveCurrentSlip]);

  const handleExportCurrentPDF = useCallback(() => {
    const saved = saveCurrentSlip();
    if (saved) {
      exportSlipPDF(saved);
      showToast('PDF downloaded (Page Total)');
    }
  }, [saveCurrentSlip, showToast]);

  // Row Menu operations (per-row)
  const handleInsertRowAt = useCallback(
    (insertIndex: number) => {
      setCur((prev) => {
        const clamped = Math.max(0, Math.min(insertIndex, prev.rows.length));
        const nextRows = [...prev.rows];
        nextRows.splice(clamped, 0, createBlankRow());
        return { ...prev, rows: nextRows };
      });
      showToast('Row added');
    },
    [showToast]
  );

  const handleDeleteRow = useCallback(
    (rowIdx: number) => {
      setCur((prev) => {
        if (prev.rows.length <= 1) {
          return { ...prev, rows: [createBlankRow()] };
        }
        const nextRows = prev.rows.filter((_, idx) => idx !== rowIdx);
        return { ...prev, rows: nextRows };
      });
      setActiveField((prev) => {
        if (prev?.kind === 'cell' && prev.row >= rowIdx) {
          return { ...prev, row: Math.max(0, prev.row - 1) };
        }
        return prev;
      });
      showToast(`Row ${rowIdx + 1} deleted`);
    },
    [showToast]
  );

  // Global Tally Prime-style keyboard shortcuts
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();

      // Escape closes any open modal
      if (e.key === 'Escape') {
        if (confirmState) {
          e.preventDefault();
          setConfirmState(null);
          return;
        }
        if (rowMenuIndex !== null) {
          e.preventDefault();
          setRowMenuIndex(null);
          return;
        }
        if (showAddSizeModal) {
          e.preventDefault();
          setShowAddSizeModal(false);
          return;
        }
        if (itemPickerRow !== null) {
          e.preventDefault();
          setItemPickerRow(null);
          return;
        }
        if (showCustomerPicker) {
          e.preventDefault();
          setShowCustomerPicker(false);
          return;
        }
        if (showInstallModal) {
          e.preventDefault();
          setShowInstallModal(false);
          return;
        }
        return;
      }

      // Skip shortcuts if any modal is open
      if (
        confirmState ||
        rowMenuIndex !== null ||
        showAddSizeModal ||
        itemPickerRow !== null ||
        showCustomerPicker ||
        showInstallModal
      ) {
        return;
      }

      // Ctrl+S / Cmd+S / Alt+S -> Save slip
      if (((e.ctrlKey || e.metaKey || e.altKey) && k === 's') && view === 'slip') {
        e.preventDefault();
        saveCurrentSlip();
        return;
      }
      // Alt+P / Ctrl+P -> Save & Print (with Page Total)
      if (((e.altKey || e.ctrlKey || e.metaKey) && k === 'p') && view === 'slip') {
        e.preventDefault();
        handlePrintCurrent();
        return;
      }
      // Alt+N or F2 -> New Slip
      if ((e.altKey && k === 'n') || e.key === 'F2') {
        e.preventDefault();
        handleStartNewSlip();
        return;
      }
      // Alt+H or F4 -> History
      if ((e.altKey && k === 'h') || e.key === 'F4') {
        e.preventDefault();
        setView('prev');
        return;
      }
      // Alt+G or F5 -> Toggle GST @ 5%
      if (((e.altKey && k === 'g') || e.key === 'F5') && view === 'slip') {
        e.preventDefault();
        setCur((prev) => ({ ...prev, gst: !prev.gst }));
        return;
      }
      // Alt+I or F6 -> Items & Sizes
      if ((e.altKey && k === 'i') || e.key === 'F6') {
        e.preventDefault();
        setView('items');
        return;
      }
      // Alt+C or F7 -> Customers
      if ((e.altKey && k === 'c') || e.key === 'F7') {
        e.preventDefault();
        setView('cust');
        return;
      }
      // Alt+K -> Saved Customers Picker
      if (e.altKey && k === 'k' && view === 'slip') {
        e.preventDefault();
        setShowCustomerPicker(true);
        return;
      }
      // Ctrl+Enter or Alt+Insert -> Insert new row below active row
      if (
        ((e.ctrlKey && e.key === 'Enter') || (e.altKey && e.key === 'Insert')) &&
        view === 'slip' &&
        activeField?.kind === 'cell'
      ) {
        e.preventDefault();
        handleInsertRowAt(activeField.row + 1);
        return;
      }
      // Alt+D -> Delete active row (row-level only; slip deletion is in History)
      if (e.altKey && k === 'd' && view === 'slip' && activeField?.kind === 'cell') {
        e.preventDefault();
        handleDeleteRow(activeField.row);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [
    view,
    activeField,
    confirmState,
    rowMenuIndex,
    showAddSizeModal,
    itemPickerRow,
    showCustomerPicker,
    showInstallModal,
    saveCurrentSlip,
    handlePrintCurrent,
    handleStartNewSlip,
    handleInsertRowAt,
    handleDeleteRow,
  ]);

  // Catalog Items CRUD
  const handleAddItem = (rawName: string, rawCode: string): boolean => {
    const n = rawName.trim();
    const c = rawCode.trim();
    if (!n) {
      showToast('Enter an item name first');
      return false;
    }
    if (c && store.items.some((x) => x.c === c)) {
      showToast('That code is already in use');
      return false;
    }
    setStore((prev) => ({ ...prev, items: [...prev.items, { n, c }] }));
    showToast(`Added ${n}`);
    return true;
  };

  const handleUpdateItemCode = (index: number, code: string) => {
    setStore((prev) => ({
      ...prev,
      items: prev.items.map((item, idx) => (idx === index ? { ...item, c: code.trim() } : item)),
    }));
  };

  const handleDeleteItem = (index: number) => {
    const target = store.items[index];
    setConfirmState({
      message: `Delete "${target?.n ?? 'this item'}" from your catalog?`,
      confirmLabel: 'Delete Item',
      onConfirm: () => {
        setConfirmState(null);
        setStore((prev) => ({
          ...prev,
          items: prev.items.filter((_, idx) => idx !== index),
        }));
        showToast('Item deleted');
      },
    });
  };

  // Custom Sizes CRUD
  const handleAddSize = (rawSize: string): boolean => {
    const sz = rawSize.trim();
    if (!sz) {
      showToast('Enter a size first');
      return false;
    }
    if (store.sizes.some((s) => s.toLowerCase() === sz.toLowerCase())) {
      showToast('That size already exists');
      return false;
    }
    setStore((prev) => ({ ...prev, sizes: [...prev.sizes, sz] }));
    if (view === 'slip' && activeField?.kind === 'cell' && activeField.col === 2) {
      handleCellChange(activeField.row, 's', sz);
      focusCell(activeField.row, 3);
    }
    showToast(`Added size ${sz}`);
    return true;
  };

  const handleDeleteSize = (index: number) => {
    const target = store.sizes[index];
    setConfirmState({
      message: `Remove size "${target ?? ''}" from your size list?`,
      confirmLabel: 'Remove Size',
      onConfirm: () => {
        setConfirmState(null);
        setStore((prev) => ({
          ...prev,
          sizes: prev.sizes.filter((_, idx) => idx !== index),
        }));
        showToast('Size removed');
      },
    });
  };

  // Customers CRUD
  const handleDeleteCustomer = (index: number) => {
    const target = store.customers[index];
    setConfirmState({
      message: `Delete saved customer "${target?.name ?? ''}"?`,
      confirmLabel: 'Delete Customer',
      onConfirm: () => {
        setConfirmState(null);
        setStore((prev) => ({
          ...prev,
          customers: prev.customers.filter((_, idx) => idx !== index),
        }));
        showToast('Customer deleted');
      },
    });
  };

  // Backup / Restore JSON
  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slip-maker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded');
  };

  const handleImportBackup = (imported: StoreState) => {
    const sanitized: StoreState = {
      slips: Array.isArray(imported.slips) ? imported.slips : [],
      customers: Array.isArray(imported.customers) ? imported.customers : [],
      items: Array.isArray(imported.items)
        ? imported.items.map((x) => ({ n: String(x.n ?? ''), c: String(x.c ?? '') }))
        : store.items,
      sizes:
        Array.isArray(imported.sizes) && imported.sizes.length > 0
          ? imported.sizes.map((s) => String(s).trim()).filter(Boolean)
          : store.sizes.length > 0
            ? store.sizes
            : [...DEFAULT_SIZES],
      next: typeof imported.next === 'number' && imported.next >= 1 ? imported.next : store.next,
      theme: imported.theme ?? store.theme,
    };
    setStore(sanitized);
    showToast(`Restored ${sanitized.slips.length} slips`);
  };

  const activeSizeValue =
    activeField?.kind === 'cell' && activeField.col === 2
      ? cur.rows[activeField.row]?.s ?? ''
      : '';

  const autoSaveLabel = lastAutoSavedAt
    ? `Auto-save on · Saved at ${lastAutoSavedAt}`
    : isSlipUsed(cur)
      ? 'Auto-save on · Saved offline'
      : 'Auto-save on · Saves automatically as you enter items';

  const navItems: Array<{
    id: ViewMode | 'new';
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'new',
      label: 'New Slip',
      shortLabel: 'Slip',
      icon: <FilePlus2 className="w-5 h-5" />,
      active: view === 'slip',
      onClick: () => handleStartNewSlip(),
    },
    {
      id: 'prev',
      label: 'Previous Slips',
      shortLabel: 'History',
      icon: <ClipboardList className="w-5 h-5" />,
      active: view === 'prev',
      onClick: () => setView('prev'),
    },
    {
      id: 'items',
      label: 'Items & Sizes',
      shortLabel: 'Items',
      icon: <Package className="w-5 h-5" />,
      active: view === 'items',
      onClick: () => setView('items'),
    },
    {
      id: 'cust',
      label: 'Customers',
      shortLabel: 'Customers',
      icon: <Users className="w-5 h-5" />,
      active: view === 'cust',
      onClick: () => setView('cust'),
    },
  ];

  return (
    <div className="h-full flex flex-col lg:flex-row bg-[#F4F5F7] dark:bg-[#0E1116] text-[#111827] dark:text-[#F3F4F6] pt-safe">
      {/* Landscape Tablet & Desktop Left Navigation Rail / Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="no-print hidden lg:flex flex-col w-[84px] xl:w-[216px] shrink-0 border-r border-[#D8DCE3] dark:border-[#262C36] bg-white dark:bg-[#161B22] p-2.5 xl:p-3.5 gap-2"
      >
        <div className="flex items-center justify-center xl:justify-start gap-2.5 px-1 py-2 mb-1">
          <div className="w-10 h-10 rounded-xl bg-[#1D5BFF] text-white flex items-center justify-center shrink-0">
            <ReceiptText className="w-5 h-5" />
          </div>
          <span className="hidden xl:inline text-lg font-extrabold tracking-tight whitespace-nowrap">
            Slip Maker
          </span>
        </div>

        <nav className="flex flex-col gap-1.5 flex-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              title={item.label}
              className={`min-h-[52px] rounded-xl px-2 xl:px-3.5 flex flex-col xl:flex-row items-center justify-center xl:justify-start gap-1 xl:gap-3 font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                item.active
                  ? 'bg-[#1D5BFF] text-white'
                  : 'text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E]'
              }`}
            >
              {item.icon}
              <span className="text-[11px] xl:text-sm leading-none">{item.shortLabel}</span>
            </button>
          ))}
        </nav>

        <div className="flex flex-col gap-1.5 pt-2 border-t border-[#E5E7EB] dark:border-[#262C36]">
          <button
            type="button"
            onClick={() => setShowInstallModal(true)}
            title="Keep & Use Offline on Tablet"
            className="min-h-[48px] rounded-xl px-2 xl:px-3.5 flex flex-col xl:flex-row items-center justify-center xl:justify-start gap-1 xl:gap-3 font-semibold text-[#15803D] dark:text-[#4ADE80] bg-[#ECFDF5] dark:bg-[#122B20] hover:bg-[#D1FAE5] dark:hover:bg-[#183A2B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-5 h-5 shrink-0" />
            <span className="text-[10px] xl:text-sm leading-none">Offline App</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={effectiveDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[48px] rounded-xl px-2 xl:px-3.5 flex flex-col xl:flex-row items-center justify-center xl:justify-start gap-1 xl:gap-3 font-semibold text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E] transition-colors cursor-pointer whitespace-nowrap"
          >
            {effectiveDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="text-[10px] xl:text-sm leading-none">
              {effectiveDark ? 'Light' : 'Dark'}
            </span>
          </button>
        </div>
      </aside>

      {/* Portrait Tablet & Mobile Compact Top Bar (< 1024px) */}
      <header className="no-print lg:hidden sticky top-0 z-20 bg-white/95 dark:bg-[#161B22]/95 backdrop-blur-md border-b border-[#D8DCE3] dark:border-[#262C36] px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#1D5BFF] text-white flex items-center justify-center">
            <ReceiptText className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-base tracking-tight whitespace-nowrap hidden sm:inline">
            Slip Maker
          </span>
        </div>

        <nav className="flex items-center gap-1 bg-[#F4F5F7] dark:bg-[#0E1116] p-1 rounded-xl overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`min-h-[40px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                item.active
                  ? 'bg-[#1D5BFF] text-white'
                  : 'text-[#4B5563] dark:text-[#D1D5DB] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <span className="hidden sm:inline-flex">{item.icon}</span>
              <span>{item.shortLabel}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowInstallModal(true)}
            aria-label="Save offline app or install on tablet"
            className="min-h-[40px] px-2.5 rounded-xl bg-[#ECFDF5] dark:bg-[#122B20] text-[#15803D] dark:text-[#4ADE80] text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Offline</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={effectiveDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D8DCE3] dark:border-[#2E3542] text-[#374151] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
          >
            {effectiveDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Scrollable Workspace */}
      <main className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-5 print:p-0 print:overflow-visible">
        {view === 'slip' && (
          <SlipEditor
            slip={cur}
            items={store.items}
            sizes={store.sizes}
            activeField={activeField}
            autoSaveLabel={autoSaveLabel}
            isMobileKeypadOpen={isMobileKeypadOpen}
            onHeaderChange={handleHeaderChange}
            onHeaderKeyDown={handleHeaderKeyDown}
            onCellChange={handleCellChange}
            onSelectParticularsSuggestion={handleSelectParticularsSuggestion}
            onQuickSizeSelect={handleQuickSizeSelect}
            onParticularsBlur={handleParticularsBlur}
            onFocusField={handleFocusField}
            onCellKeyDown={handleCellKeyDown}
            onOpenRowMenu={(row) => setRowMenuIndex(row)}
            onToggleGst={() => setCur((prev) => ({ ...prev, gst: !prev.gst }))}
            onOpenCustomerPicker={() => setShowCustomerPicker(true)}
            onOpenItemPicker={(row) => setItemPickerRow(row)}
            onOpenAddSize={() => setShowAddSizeModal(true)}
            registerCellRef={registerCellRef}
          />
        )}

        {view === 'prev' && (
          <PreviousSlipsView
            slips={store.slips}
            onOpenSlip={(slip) => {
              setCur(JSON.parse(JSON.stringify(slip)) as Slip);
              setView('slip');
              setActiveField({ kind: 'cell', row: 0, col: 0 });
            }}
            onPrintSlip={(slip) => {
              setCur(JSON.parse(JSON.stringify(slip)) as Slip);
              setView('slip');
              window.setTimeout(() => window.print(), 250);
            }}
            onExportPDF={(slip) => {
              exportSlipPDF(slip);
              showToast('PDF downloaded (Page Total)');
            }}
            onDeleteSlip={(slipId) => {
              setConfirmState({
                message: 'Delete this saved slip permanently?',
                confirmLabel: 'Delete',
                onConfirm: () => {
                  setConfirmState(null);
                  setStore((prev) => ({
                    ...prev,
                    slips: prev.slips.filter((s) => s.id !== slipId),
                  }));
                  showToast('Slip deleted');
                },
              });
            }}
            onNewSlip={() => handleStartNewSlip()}
          />
        )}

        {view === 'items' && (
          <ItemsView
            items={store.items}
            sizes={store.sizes}
            onAddItem={handleAddItem}
            onUpdateCode={handleUpdateItemCode}
            onDeleteItem={handleDeleteItem}
            onAddSize={handleAddSize}
            onDeleteSize={handleDeleteSize}
          />
        )}

        {view === 'cust' && (
          <CustomersView
            customers={store.customers}
            onStartSlipForCustomer={(customer) => handleStartNewSlip(customer)}
            onDeleteCustomer={handleDeleteCustomer}
          />
        )}
      </main>

      {/* Right / Bottom Tablet Keypad Panel (visible in Slip view; Delete Slip is only in History) */}
      {view === 'slip' && (
        <KeypadPanel
          activeField={activeField}
          activeSizeValue={activeSizeValue}
          sizes={store.sizes}
          isMobileKeypadOpen={isMobileKeypadOpen}
          onToggleMobileKeypad={() => setIsMobileKeypadOpen((v) => !v)}
          onSave={saveCurrentSlip}
          onPrint={handlePrintCurrent}
          onExportPDF={handleExportCurrentPDF}
          onKey={handleKeypadPress}
          onNavigate={(dr, dc) => navigateGrid(dr, dc, false)}
          onQuickSize={handleQuickSize}
          onOpenAddSize={() => setShowAddSizeModal(true)}
        />
      )}

      {/* Offline Banner */}
      {!isOnline && (
        <div className="no-print fixed bottom-4 left-4 z-40 rounded-xl bg-[#B45309] text-white px-3.5 py-2 text-xs font-semibold shadow-lg flex items-center gap-2">
          <WifiOff className="w-4 h-4" />
          <span>Offline Mode · All slips save locally on tablet</span>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed left-1/2 -translate-x-1/2 bottom-20 lg:bottom-6 z-50 rounded-full bg-[#111827] dark:bg-[#F3F4F6] text-white dark:text-[#111827] px-5 py-2.5 text-sm font-semibold shadow-lg pointer-events-none"
        >
          {toastMsg}
        </div>
      )}

      {/* Modals */}
      {confirmState && (
        <ConfirmModal
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          onConfirm={confirmState.onConfirm}
          onCancel={() => setConfirmState(null)}
        />
      )}

      {rowMenuIndex !== null && cur.rows[rowMenuIndex] && (
        <RowMenuModal
          rowIndex={rowMenuIndex}
          row={cur.rows[rowMenuIndex]}
          onAddRowAbove={(idx) => handleInsertRowAt(idx)}
          onAddRowBelow={(idx) => handleInsertRowAt(idx + 1)}
          onDeleteRow={handleDeleteRow}
          onClose={() => setRowMenuIndex(null)}
        />
      )}

      {showAddSizeModal && (
        <AddSizeModal
          onAdd={handleAddSize}
          onClose={() => setShowAddSizeModal(false)}
        />
      )}

      {itemPickerRow !== null && (
        <ItemPickerModal
          items={store.items}
          onSelect={(item: CatalogItem) => {
            const row = itemPickerRow;
            setItemPickerRow(null);
            setCur((prev) => {
              const updated = prev.rows.map((r, idx) =>
                idx === row ? { ...r, p: item.n, auto: false } : r
              );
              return { ...prev, rows: carryItemToNextRow(updated, row) };
            });
            focusCell(row, 2);
          }}
          onSelectCustom={(customName: string) => {
            const row = itemPickerRow;
            setItemPickerRow(null);
            setCur((prev) => {
              const updated = prev.rows.map((r, idx) =>
                idx === row ? { ...r, p: customName, auto: false } : r
              );
              return { ...prev, rows: carryItemToNextRow(updated, row) };
            });
            focusCell(row, 2);
          }}
          onClose={() => setItemPickerRow(null)}
        />
      )}

      {showCustomerPicker && (
        <CustomerPickerModal
          customers={store.customers}
          onSelect={(customer: Customer) => {
            setShowCustomerPicker(false);
            setCur((prev) => ({
              ...prev,
              name: customer.name,
              place: customer.place,
              mob: customer.mob,
              transport: customer.transport ?? prev.transport ?? '',
            }));
          }}
          onClose={() => setShowCustomerPicker(false)}
        />
      )}

      {showInstallModal && (
        <InstallApkModal
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          isOfflineReady={isOfflineReady}
          isStoragePersisted={isStoragePersisted}
          slipCount={store.slips.length}
          itemCount={store.items.length}
          customerCount={store.customers.length}
          onInstallPWA={install}
          onDownloadOfflineHtml={() => {
            downloadOfflineHtml(store);
            showToast('Downloaded Slip-Maker-Tablet-Offline.html');
          }}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onClose={() => setShowInstallModal(false)}
        />
      )}
    </div>
  );
}
