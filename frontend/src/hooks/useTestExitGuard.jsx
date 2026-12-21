import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Intercepts browser back button while a test is active.
 * Returns { ConfirmDialog } — render it anywhere in your component tree.
 *
 * Leaving always navigates to `fallbackRoute` (replacing the current entry)
 * rather than popping a fixed number of history states. A fixed `navigate(-2)`
 * assumed exactly one dummy state had been pushed, but a native Android
 * wrapper's hardware back button can deliver more than one popstate per
 * press (or the user can press back repeatedly while the dialog is open),
 * pushing additional dummy states in handlePopState below — a fixed pop
 * count then lands short, leaving the guard's dummy entries still ahead of
 * the real previous page (back looks "stuck"). It also protects a test
 * opened as the very first page (deep link/push notification with no real
 * history underneath the dummy entries), where any negative-offset pop has
 * nothing real to land on.
 */
export default function useTestExitGuard(isActive, progressSaved = false, fallbackRoute = '/Test') {
  const navigate = useNavigate();
  const [pendingNav, setPendingNav] = useState(null);
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    // Push a dummy entry so the back button hits us first
    window.history.pushState(null, '', window.location.href);

    const handlePopState = () => {
      // Push state again to "re-block" the back button
      window.history.pushState(null, '', window.location.href);
      setShowDialog(true);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isActive]);

  const handleConfirm = useCallback(() => {
    setShowDialog(false);
    // Leave for real. Navigate directly to a known safe route instead of
    // popping a fixed number of history states — see the note above.
    navigate(fallbackRoute, { replace: true });
  }, [navigate, fallbackRoute]);

  const handleCancel = useCallback(() => {
    setShowDialog(false);
  }, []);

  function ConfirmDialog() {
    if (!showDialog) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">Leave the test?</h2>
          <p className="text-gray-500 text-sm mb-6 leading-relaxed">
            {progressSaved
              ? "Your progress is saved, so you can resume later. You'll exit the test now."
              : "Your answers on this test are not saved until you finish. Leaving now will lose this attempt."}
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm"
            >
              Keep Going
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors text-sm"
            >
              Leave Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  return { ConfirmDialog };
}
