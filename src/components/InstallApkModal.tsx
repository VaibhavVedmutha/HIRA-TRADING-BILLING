import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  HardDriveDownload,
  HardDriveUpload,
  Package,
  ShieldCheck,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { StoreState } from '../types';

interface InstallApkModalProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isOfflineReady: boolean;
  isStoragePersisted: boolean;
  slipCount: number;
  itemCount: number;
  customerCount: number;
  onInstallPWA: () => Promise<boolean>;
  onDownloadOfflineHtml: () => void;
  onExportBackup: () => void;
  onImportBackup: (data: StoreState) => void;
  onClose: () => void;
}

export const InstallApkModal: React.FC<InstallApkModalProps> = ({
  isInstallable,
  isInstalled,
  isIOS,
  isOfflineReady,
  isStoragePersisted,
  slipCount,
  itemCount,
  customerCount,
  onInstallPWA,
  onDownloadOfflineHtml,
  onExportBackup,
  onImportBackup,
  onClose,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const capacitorCmd =
    'npm install @capacitor/core @capacitor/cli @capacitor/android && npm run build && npx cap add android && npx cap sync android && cd android && ./gradlew assembleDebug';

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StoreState;
        if (!Array.isArray(parsed.slips) || !Array.isArray(parsed.items)) {
          setImportError('Invalid Slip Maker backup file.');
          return;
        }
        onImportBackup(parsed);
        onClose();
      } catch {
        setImportError('Could not read JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#161B22] border border-[#D8DCE3] dark:border-[#262C36] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] dark:border-[#262C36]">
          <div className="flex items-center gap-2.5">
            <Tablet className="w-5 h-5 text-[#1D5BFF]" />
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
              Keep &amp; Use Offline on Tablet
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offline dialog"
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#F3F4F6] dark:hover:bg-[#1E242E] text-[#4B5563] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 space-y-6 pb-safe">
          {/* Device Offline Storage Summary */}
          <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#0E1116] border border-[#E5E7EB] dark:border-[#262C36] px-4 py-3 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80] shrink-0 mt-0.5" />
            <div className="text-xs text-[#374151] dark:text-[#D1D5DB] space-y-1">
              <div className="font-bold text-sm text-[#111827] dark:text-[#F3F4F6]">
                {isOfflineReady
                  ? 'Offline App Ready on This Device'
                  : 'Local On-Device Storage Active'}
              </div>
              <div className="text-[#6B7280] dark:text-[#9CA3AF]">
                {slipCount} {slipCount === 1 ? 'slip' : 'slips'} · {itemCount} items ·{' '}
                {customerCount} customers stored locally
                {isStoragePersisted ? ' · Persistent storage granted' : ''}
              </div>
            </div>
          </div>

          {/* Section 1: Download Offline APK Bundle & Single-File Offline Copy */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F3F4F6]">
              1. Download Offline Files to Make APK (100% Self-Contained)
            </h3>
            <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
              Download the complete offline APK bundle (<strong className="text-[#111827] dark:text-[#F3F4F6]">index.html</strong>,{' '}
              <strong className="text-[#111827] dark:text-[#F3F4F6]">manifest.json</strong>, app icons,{' '}
              <strong className="text-[#111827] dark:text-[#F3F4F6]">capacitor.config.json</strong>, and build steps) ready for Website 2 APK, WebIntoApp, or Capacitor—or save the single-file offline HTML directly.
            </p>
            <a
              href="/Slip-Maker-Offline-APK-Bundle.zip"
              download="Slip-Maker-Offline-APK-Bundle.zip"
              className="w-full min-h-[54px] rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] active:scale-[0.99] text-white font-bold text-base flex items-center justify-center gap-2.5 transition-all"
            >
              <Package className="w-5 h-5" />
              <span>Download Offline APK Files (.zip)</span>
            </a>
            <button
              type="button"
              onClick={onDownloadOfflineHtml}
              className="w-full min-h-[50px] rounded-xl bg-[#15803D] hover:bg-[#166534] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer"
            >
              <FileCode2 className="w-5 h-5" />
              <span>Download Single Offline File (.html with your data)</span>
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href="/Slip-Maker-Tablet-Offline.html"
                download="Slip-Maker-Tablet-Offline.html"
                className="min-h-[46px] px-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Direct .html Download</span>
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/Slip-Maker-Tablet-Offline.html');
                    const text = await res.text();
                    await copyText(text, setCopiedHtml);
                  } catch {
                    // Fallback ignored
                  }
                }}
                className="min-h-[46px] px-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedHtml ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedHtml ? 'Copied HTML!' : 'Copy Full HTML Code'}</span>
              </button>
            </div>
          </section>

          {/* Section 2: Install to Tablet Home Screen (Full-Screen Offline PWA) */}
          <section className="pt-4 border-t border-[#E5E7EB] dark:border-[#262C36] space-y-2.5">
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F3F4F6]">
              2. Install as Full-Screen Tablet App (Offline PWA)
            </h3>
            <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
              Adds a Slip Maker icon to your tablet home screen, caches all app files offline via
              Service Worker, and launches full-screen without browser bars.
            </p>

            {isInstalled ? (
              <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#122B20] border border-[#A7F3D0] dark:border-[#1E4D38] px-4 py-3 text-sm font-semibold text-[#065F46] dark:text-[#6EE7B7]">
                Already installed and running in standalone offline app mode.
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={async () => {
                  const accepted = await onInstallPWA();
                  if (accepted) onClose();
                }}
                className="w-full min-h-[52px] rounded-xl bg-[#1D5BFF] hover:bg-[#184ED9] text-white font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-5 h-5" />
                <span>Install Slip Maker on This Tablet</span>
              </button>
            ) : isIOS ? (
              <div className="rounded-xl bg-[#F4F5F7] dark:bg-[#1E242E] p-3.5 text-sm text-[#374151] dark:text-[#D1D5DB] space-y-1">
                <p>
                  <strong>On iPad / iPhone Safari:</strong>
                </p>
                <p>1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.</p>
                <p>2. Tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</p>
              </div>
            ) : (
              <div className="rounded-xl bg-[#F4F5F7] dark:bg-[#1E242E] p-3.5 text-sm text-[#374151] dark:text-[#D1D5DB] space-y-1">
                <p>
                  <strong>On Android Tablet Chrome:</strong>
                </p>
                <p>
                  Open this app&apos;s URL directly in Chrome, tap the <strong>⋮ menu</strong>, and
                  tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>).
                </p>
              </div>
            )}
          </section>

          {/* Section 3: Package as Standalone Android APK */}
          <section className="pt-4 border-t border-[#E5E7EB] dark:border-[#262C36] space-y-3">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#1D5BFF]" />
              <h3 className="text-sm font-bold text-[#111827] dark:text-[#F3F4F6]">
                3. Package as an Android .APK File
              </h3>
            </div>

            <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#0E1116] border border-[#E5E7EB] dark:border-[#262C36] p-4 space-y-2.5">
              <div className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6]">
                Option A — Instant APK via PWABuilder (No PC Needed)
              </div>
              <ol className="text-sm text-[#4B5563] dark:text-[#9CA3AF] space-y-1 list-decimal list-inside">
                <li>Copy this app&apos;s URL below and open <strong>pwabuilder.com</strong>.</li>
                <li>
                  Choose <strong>Package for Stores → Android → Download Package</strong> to get an
                  installable <span className="font-num text-xs">.apk</span>.
                </li>
              </ol>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  readOnly
                  value={currentUrl}
                  aria-label="Live app URL"
                  className="font-num flex-1 min-w-0 min-h-[44px] px-3 rounded-lg border border-[#CBD2DC] dark:border-[#2E3542] bg-white dark:bg-[#161B22] text-xs text-[#111827] dark:text-[#F3F4F6]"
                />
                <button
                  type="button"
                  onClick={() => copyText(currentUrl, setCopiedUrl)}
                  className="min-h-[44px] px-3.5 rounded-lg bg-[#181C24] dark:bg-[#272E3B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#0E1116] border border-[#E5E7EB] dark:border-[#262C36] p-4 space-y-2">
              <div className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6]">
                Option B — 100% Bundled Offline APK via Capacitor
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                This project includes <span className="font-num">capacitor.config.json</span>{' '}
                (<span className="font-num">com.slipmaker.tablet</span>). After exporting to your
                computer, build a completely self-contained offline APK:
              </p>
              <pre className="font-num text-[11px] leading-relaxed p-3 rounded-lg bg-[#111827] text-[#E5E7EB] overflow-x-auto">
                {capacitorCmd}
              </pre>
              <button
                type="button"
                onClick={() => copyText(capacitorCmd, setCopiedCmd)}
                className="min-h-[40px] px-3 rounded-lg border border-[#CBD2DC] dark:border-[#2E3542] bg-white dark:bg-[#161B22] text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCmd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCmd ? 'Copied commands' : 'Copy Capacitor build command'}</span>
              </button>
            </div>
          </section>

          {/* Section 4: Backup & Restore */}
          <section className="pt-4 border-t border-[#E5E7EB] dark:border-[#262C36] space-y-2.5">
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F3F4F6]">
              4. Backup &amp; Transfer Tablet Data
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportBackup}
                className="min-h-[48px] px-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <HardDriveDownload className="w-4 h-4" />
                <span>Export Backup (.json)</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[48px] px-4 rounded-xl border border-[#CBD2DC] dark:border-[#2E3542] bg-[#F8F9FA] dark:bg-[#1E242E] hover:bg-[#EEF1F5] dark:hover:bg-[#272F3B] text-[#111827] dark:text-[#F3F4F6] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <HardDriveUpload className="w-4 h-4" />
                <span>Restore Backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {importError && (
              <p className="text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                {importError}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
