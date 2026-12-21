import React, { useState, useEffect, useRef } from 'react';
import { updateUser, signOut } from "@/lib/authClient";
import { api, apiErrorMessage } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Eye, Camera, X } from "lucide-react";
import { maskEmail } from "@/utils/maskEmail";
import { clearUserStorage } from "@/utils/userStorage";
import { useToast } from "@/components/ui/use-toast";
import UserAvatar from "@/components/UserAvatar";
import { fileToAvatarDataUrl, isAcceptedAvatarFile } from "@/utils/avatarImage";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import TwoFactorSection from "@/components/settings/TwoFactorSection";

function EmailField({ email }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <input
        type="email"
        value={revealed ? email : maskEmail(email)}
        disabled
        className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-cream/60 text-espresso/40 text-sm cursor-not-allowed"
      />
      <button
        onClick={() => setRevealed(r => !r)}
        className="flex items-center gap-1 text-xs text-terracotta hover:text-terracotta/80 px-2 py-1 rounded-lg hover:bg-terracotta/10 transition-colors"
        type="button"
      >
        <Eye className="w-3.5 h-3.5" />
        {revealed ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

export default function AccountSection({ user, onUserUpdate }) {
  const [form, setForm] = useState({ full_name: '', email: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deleteEmail, setDeleteEmail] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const deleteRef = useRef(false);
  const [error, setError] = useState('');
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const avatarInputRef = useRef(null);
  const { toast } = useToast();

  useEffect(() => {
    if (user) setForm({ full_name: user.display_name || user.full_name || '', email: user.email || '' });
  }, [user]);

  const hasAvatar = Boolean(user?.photo_url || user?.image);

  const handleAvatarFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setAvatarError('');
    if (!isAcceptedAvatarFile(file)) {
      setAvatarError('Please choose a PNG, JPEG, or WebP image.');
      return;
    }
    setAvatarSaving(true);
    try {
      const avatar = await fileToAvatarDataUrl(file);
      await api.post('/profile/avatar', { avatar });
      await onUserUpdate?.();
    } catch (e) {
      console.error('Avatar upload failed', e);
      setAvatarError(apiErrorMessage(e, 'That photo could not be saved. Please try a different image.'));
    }
    setAvatarSaving(false);
  };

  const handleRemoveAvatar = async () => {
    if (!hasAvatar || avatarSaving) return;
    setAvatarSaving(true);
    setAvatarError('');
    try {
      await api.delete('/profile/avatar');
      await onUserUpdate?.();
    } catch (e) {
      console.error('Avatar removal failed', e);
      setAvatarError(apiErrorMessage(e, 'The photo could not be removed. Please try again.'));
    }
    setAvatarSaving(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const { error: updateError } = await updateUser({ name: form.full_name.trim() });
      if (updateError) throw updateError;
      onUserUpdate?.();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error('Account profile update failed', e);
      setError('Your display name could not be saved. Please try again.');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (
      deleting ||
      deleteRef.current ||
      deleteConfirmation !== 'DELETE' ||
      deleteEmail.trim().toLowerCase() !== String(user?.email || '').trim().toLowerCase()
    ) return;
    deleteRef.current = true;
    setDeleting(true);
    setError('');
    try {
      setDeleteError('');
      await api.delete('/account', { confirmation: deleteConfirmation });
      clearUserStorage(user?.id);
      localStorage.removeItem('app_appearance_settings');
      toast({ title: 'Account deleted', description: 'Your login and associated Personality Prism data were removed.' });
      // The server clears the session cookies during deletion; signing out
      // here only clears any leftover client state before the redirect.
      try { await signOut(); } catch (_) {}
      window.location.replace('/?account_deleted=1');
    } catch (e) {
      console.error('Account delete failed', e);
      const details = e?.details || {};
      const message = details.error || e?.message || 'Account deletion was not completed. Please contact support@vibhavgpt.com.';
      setDeleteError(message);
      toast({
        variant: 'destructive',
        title: details.partial ? 'Deletion needs attention' : 'Account not deleted',
        description: details.partial
          ? 'Some cleanup may have completed. Your login remains active; retry or contact support.'
          : 'Deletion did not finish. Your login remains active.',
      });
      setDeleting(false);
      deleteRef.current = false;
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6 space-y-6">
      <div>
        <h2 className="font-heading text-lg font-semibold text-espresso">Account Details</h2>
        <p className="text-sm text-espresso/60 mt-0.5">Update your personal information.</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0">
          <div className="h-20 w-20 overflow-hidden rounded-full bg-terracotta flex items-center justify-center text-2xl font-bold text-cream">
            <UserAvatar user={user} initial={(user?.display_name || user?.full_name)?.charAt(0)?.toUpperCase() || 'U'} />
          </div>
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            disabled={avatarSaving}
            aria-label="Change photo"
            className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-terracotta text-cream shadow-sm transition-colors hover:bg-terracotta/90 disabled:opacity-60"
          >
            {avatarSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleAvatarFile}
            className="sr-only"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarSaving}
              className="text-sm font-semibold text-terracotta hover:text-terracotta/80 disabled:opacity-60"
            >
              Change photo
            </button>
            {hasAvatar && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={avatarSaving}
                className="flex items-center gap-1 text-sm font-semibold text-espresso/60 hover:text-red-600 disabled:opacity-60"
              >
                <X className="h-3.5 w-3.5" /> Remove photo
              </button>
            )}
          </div>
          <p className="text-xs text-espresso/40">PNG, JPEG, or WebP. Cropped to a square automatically.</p>
          {avatarError && <p className="text-sm text-red-600" role="alert" aria-live="polite">{avatarError}</p>}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-espresso/80 mb-1.5">Display Name</label>
          <input
            type="text"
            value={form.full_name}
            onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-xl border border-border text-espresso text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/40 focus:border-terracotta/60 transition"
            placeholder="Your name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-espresso/80 mb-1.5">Email Address</label>
          <EmailField email={form.email} />
          <p className="text-xs text-espresso/40 mt-1">Email cannot be changed.</p>
        </div>
      </div>

      {error && <p className="text-sm text-red-600" role="alert" aria-live="polite">{error}</p>}

      <div className="flex items-center gap-3">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-terracotta hover:bg-terracotta/90 text-cream px-6"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : saved ? <Check className="w-4 h-4 mr-2" /> : null}
          {saved ? 'Saved!' : 'Save Changes'}
        </Button>
      </div>

      <TwoFactorSection />

      <div className="border-t border-border pt-6 mt-2">
        <h3 className="text-sm font-semibold text-red-600 mb-1">Danger Zone</h3>
        <p className="mb-3 text-base text-espresso/70 md:text-xs md:text-espresso/50">Permanently deletes your login and associated results, journal entries, AI sessions, reports, and community content. Active web subscriptions are canceled first.</p>
        <AlertDialog open={deleteOpen} onOpenChange={(next) => {
          if (deleting && !next) return;
          setDeleteOpen(next);
          if (!next) {
            setDeleteConfirmation('');
            setDeleteEmail('');
            setDeleteError('');
          }
        }}>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl border border-red-300 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account permanently?</AlertDialogTitle>
              <AlertDialogDescription>
                You are deleting <strong>{user?.email || 'your account'}</strong>. This permanently removes your login, assessment results, journal entries, AI Coach sessions, saved AI insights, development goals, profile, and preferences. Any active web subscription is canceled first. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-3 py-1">
              <div>
                <label htmlFor="settings-delete-confirmation" className="mb-1.5 block text-sm font-semibold text-espresso">Type DELETE</label>
                <input
                  id="settings-delete-confirmation"
                  value={deleteConfirmation}
                  onChange={(event) => setDeleteConfirmation(event.target.value)}
                  autoComplete="off"
                  disabled={deleting}
                  className="w-full min-h-11 rounded-xl border border-border bg-white px-3 text-sm text-espresso focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
              </div>
              <div>
                <label htmlFor="settings-delete-email" className="mb-1.5 block text-sm font-semibold text-espresso">Confirm account email</label>
                <input
                  id="settings-delete-email"
                  type="email"
                  value={deleteEmail}
                  onChange={(event) => setDeleteEmail(event.target.value)}
                  autoComplete="email"
                  disabled={deleting}
                  placeholder={user?.email || ''}
                  className="w-full min-h-11 rounded-xl border border-border bg-white px-3 text-sm text-espresso focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
              </div>
              {deleteError && <p className="text-sm text-red-600" role="alert">{deleteError}</p>}
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
              <button
                type="button"
                onClick={handleDelete}
                disabled={
                  deleting ||
                  deleteConfirmation !== 'DELETE' ||
                  deleteEmail.trim().toLowerCase() !== String(user?.email || '').trim().toLowerCase()
                }
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {deleting ? 'Deleting…' : 'Delete permanently'}
              </button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
