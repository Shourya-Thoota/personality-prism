import React, { useState } from 'react';
import { Check, Download, Loader2, Shield, Trash2 } from "lucide-react";
import { api } from '@/lib/apiClient';
import { APPEARANCE_KEY, applyAppearance, DEFAULT_APPEARANCE } from './AppearanceSection';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  announceTermsAcknowledgementChanged,
  clearTermsAcknowledgement,
} from '@/utils/consent';
import { isMobileApp } from '@/utils/mobileApp';
import { getStoredCurrentUserId } from '@/utils/userStorage';

export default function PrivacySection() {
  const privacyPoints = [
    "Your personality test results are stored securely and linked to your account.",
    "We do not sell your personality results or use them for advertising.",
    "Service providers process only the data needed to run authentication, storage, payments, and AI features.",
    "You can export your account data or permanently delete your account from Settings.",
  ];

  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const exportData = async () => {
    if (isMobileApp()) {
      setMessage("Downloading your data isn't supported in the app version yet. Please use the website to export it.");
      return;
    }
    setExporting(true);
    setMessage('');
    try {
      // The server export already contains the profile, subscriptions, and every
      // owned row. It never includes password hashes, sessions, or provider ids.
      const payload = await api.get('/account/export');
      if (!payload?.exportedAt) throw new Error('Invalid export');
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `personalityprism-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setMessage('Your private data export has been downloaded.');
    } catch {
      setMessage('Your export could not be prepared. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const clearDeviceData = () => {
    try {
      const currentUserId = getStoredCurrentUserId();
      if (currentUserId) {
        const prefix = `${currentUserId}__`;
        Object.keys(localStorage).filter((key) => key.startsWith(prefix)).forEach((key) => localStorage.removeItem(key));
      }
      localStorage.removeItem(APPEARANCE_KEY);
      clearTermsAcknowledgement();
    } catch (_error) {}
    applyAppearance(DEFAULT_APPEARANCE);
    setConfirmClear(false);
    setMessage('Saved progress, preferences, and the local terms acknowledgement were cleared. Your account data was not deleted.');
    announceTermsAcknowledgementChanged({ cleared: true });
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6 space-y-6">
      <div>
        <h2 className="font-heading text-lg font-semibold text-espresso">Privacy & Data</h2>
        <p className="text-sm text-espresso/60 mt-0.5">Understand how your data is used and managed.</p>
      </div>

      <div className="rounded-xl bg-terracotta/10 border border-terracotta/20 p-4 space-y-3">
        <div className="flex items-center gap-2 text-terracotta font-semibold text-sm">
          <Shield className="w-4 h-4" /> Privacy Policy Summary
        </div>
        <ul className="space-y-2">
          {privacyPoints.map((p, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-espresso/70">
              <Check className="w-4 h-4 text-terracotta mt-0.5 shrink-0" />
              {p}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={exportData} disabled={exporting} className="flex min-h-24 items-start gap-3 rounded-2xl border border-border bg-cream/55 p-4 text-left hover:border-terracotta/35 disabled:opacity-60">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage/15 text-sage">{exporting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}</span>
          <span><strong className="block text-sm text-espresso">Download my data</strong><span className="mt-1 block text-base leading-relaxed text-espresso/70 md:text-xs md:text-espresso/55">Export your profile, results, journal, goals, AI history, and settings as JSON.</span></span>
        </button>
        <button type="button" onClick={() => setConfirmClear(true)} className="flex min-h-24 items-start gap-3 rounded-2xl border border-border bg-cream/55 p-4 text-left hover:border-terracotta/35">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terracotta/10 text-terracotta"><Trash2 className="h-5 w-5" /></span>
          <span><strong className="block text-sm text-espresso">Clear this device</strong><span className="mt-1 block text-base leading-relaxed text-espresso/70 md:text-xs md:text-espresso/55">Remove local test progress, preferences, and terms acknowledgement without deleting your account.</span></span>
        </button>
      </div>

      {message && <p role="status" className="rounded-xl border border-border bg-cream/60 px-4 py-3 text-sm text-espresso/65">{message}</p>}

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent className="rounded-2xl border-terracotta/25">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-espresso">Clear saved data from this device?</AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed text-espresso/60">
              This clears unfinished assessment progress, appearance choices, AI preferences, and the local terms acknowledgement. Results saved to your account remain available, and you will be asked to acknowledge the terms again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={clearDeviceData} className="bg-terracotta text-cream hover:bg-terracotta/90">
              Clear this device
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
