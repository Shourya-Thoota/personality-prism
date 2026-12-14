import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Loader2, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  buildShareCardModel, canvasToBlob, loadLogoImage, renderShareCard, SHARE_LOGO_PATH, SHARE_SITE_URL,
} from '@/utils/shareResultCard';

async function copyText(text) {
  try {
    if (globalThis.navigator?.clipboard?.writeText) {
      await globalThis.navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Copying is best effort; the download below is the real fallback.
  }
  return false;
}

function triggerDownload(href, fileName) {
  const anchor = globalThis.document.createElement('a');
  anchor.href = href;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  globalThis.document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

/**
 * "Share Result" for the Personality Prism assessment result pages.
 *
 * The card is drawn locally on a 1080x1350 canvas, previewed in a dialog, then
 * shared through the system share sheet when the browser can share files. When
 * it cannot, the share text is copied and the PNG is downloaded instead.
 */
export default function ShareResultButton({
  framework,
  typeName,
  tagline,
  description,
  highlights,
  percentages,
  scaleNames,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const model = useMemo(() => buildShareCardModel({
    framework, typeName, tagline, description, highlights, percentages, scaleNames,
  }), [framework, typeName, tagline, description, highlights, percentages, scaleNames]);

  const buildCanvas = useCallback(async () => {
    const logo = await loadLogoImage(SHARE_LOGO_PATH);
    return renderShareCard(model, { logo });
  }, [model]);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    // Paint immediately so the dialog never sits empty, then repaint once the
    // brand logo is available.
    const paint = (logo) => {
      if (cancelled) return;
      try {
        const canvas = renderShareCard(model, { logo });
        if (canvas) setPreview(canvas.toDataURL('image/png'));
      } catch {
        setPreview('');
      }
    };
    paint(null);
    loadLogoImage(SHARE_LOGO_PATH)
      .then((logo) => { if (logo) paint(logo); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [open, model]);

  const downloadImage = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) {
      setStatus('');
      setError('');
    }
    let canvas = null;
    try {
      canvas = await buildCanvas();
    } catch {
      canvas = null;
    }
    let href = '';
    let objectUrl = '';
    if (canvas) {
      const blob = await canvasToBlob(canvas);
      if (blob && typeof URL?.createObjectURL === 'function') {
        objectUrl = URL.createObjectURL(blob);
        href = objectUrl;
      }
      if (!href && typeof canvas.toDataURL === 'function') {
        href = canvas.toDataURL('image/png');
      }
    }
    if (!href) {
      setError('The image could not be created. Please try again.');
      return false;
    }
    triggerDownload(href, model.fileName);
    if (objectUrl) {
      setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
    }
    if (!quiet) setStatus('Image downloaded.');
    return true;
  }, [buildCanvas, model.fileName]);

  const shareCard = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setStatus('');
    setError('');
    try {
      let file = null;
      try {
        const canvas = await buildCanvas();
        const blob = canvas ? await canvasToBlob(canvas) : null;
        if (blob && typeof globalThis.File === 'function') {
          file = new globalThis.File([blob], model.fileName, { type: 'image/png' });
        }
      } catch {
        file = null;
      }

      const navigatorRef = globalThis.navigator;
      const shareData = { title: model.shareTitle, text: model.shareText, url: SHARE_SITE_URL };
      const canShareFiles = Boolean(
        file
        && navigatorRef
        && typeof navigatorRef.canShare === 'function'
        && typeof navigatorRef.share === 'function'
        && navigatorRef.canShare({ files: [file] }),
      );

      if (canShareFiles) {
        await navigatorRef.share({ ...shareData, files: [file] });
        setStatus('Result card shared.');
        return;
      }
      if (navigatorRef && typeof navigatorRef.share === 'function') {
        await navigatorRef.share(shareData);
        setStatus('Result shared.');
        return;
      }

      const copied = await copyText(model.shareText);
      const saved = await downloadImage({ quiet: true });
      if (copied && saved) setStatus('Share link copied, and the image is downloading.');
      else if (copied) setStatus('Share link copied.');
      else if (saved) setStatus('Sharing is not available here, so the image is downloading.');
      else setStatus('Sharing is not available in this browser.');
    } catch (shareError) {
      if (shareError?.name === 'AbortError') setStatus('Share cancelled.');
      else setError('Could not open the share sheet. Download the image instead.');
    } finally {
      setBusy(false);
    }
  }, [buildCanvas, busy, downloadImage, model.fileName, model.shareText, model.shareTitle]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          setPreview('');
          setStatus('');
          setError('');
          setOpen(true);
        }}
        className={`min-h-12 w-full gap-2 rounded-full border-terracotta/30 bg-card text-base font-semibold text-espresso/75 hover:bg-terracotta/10 hover:text-terracotta sm:w-auto sm:px-6 md:min-h-0 md:rounded-2xl md:text-sm ${className}`}
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        Share Result
      </Button>

      <Dialog open={open} onOpenChange={(next) => { if (!busy) setOpen(next); }}>
        <DialogContent className="max-h-[92dvh] max-w-md overflow-y-auto rounded-[1.75rem] p-5">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-espresso">Share your result</DialogTitle>
            <DialogDescription className="text-sm text-espresso/70">
              Your {model.frameworkName} card is created on this device. Nothing is uploaded.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-center rounded-2xl border border-espresso/10 bg-cream p-3">
            {preview ? (
              <img
                src={preview}
                alt={`Preview of your ${model.frameworkName} result card`}
                className="h-auto w-full max-w-[280px] rounded-xl border border-espresso/10"
              />
            ) : (
              <div className="flex h-56 w-full max-w-[280px] items-center justify-center rounded-xl border border-dashed border-espresso/20 text-espresso/50" role="status">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                <span className="text-sm">Creating your card…</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              onClick={() => downloadImage()}
              className="min-h-11 gap-2 rounded-full bg-espresso text-sm text-cream hover:bg-espresso/90"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Image
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={shareCard}
              disabled={busy}
              className="min-h-11 gap-2 rounded-full border-terracotta/30 text-sm text-espresso/80 hover:bg-terracotta/10"
            >
              {busy
                ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                : <Share2 className="h-4 w-4" aria-hidden="true" />}
              Share
            </Button>
          </div>

          {status && <p className="text-sm text-espresso/70" role="status">{status}</p>}
          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
          <p className="text-xs text-espresso/50">
            A shareable card image with your pattern name and strongest dimensions. For self-reflection, not a diagnosis.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
