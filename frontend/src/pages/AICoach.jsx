import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Brain, Target, Users, Briefcase, RotateCcw, ChevronDown, Plus, Trash2, Flag, Check, X } from 'lucide-react';
import { api } from '@/lib/apiClient';
import { mapGoal, mapJournalEntry } from '@/lib/apiMappers';
import { callAiCoachReply } from '@/lib/aiCoachReply';
import { fetchProfilesList, fetchCoachContext } from '@/utils/aiCoachContext';
import { listMyConversations, createConversation, updateConversation, deleteConversation } from '@/utils/aiConversations';
import ReactMarkdown from 'react-markdown';
import PaywallGate from '@/components/PaywallGate';
import AppLogo from '@/components/AppLogo';
import AuthScene from '@/components/auth/AuthScene';
import { consumeJustCompletedFramework } from '@/utils/aiCoachActive';
import { FRAMEWORKS, getFramework } from '@/utils/frameworks';
import { loadCoachPreferences } from '@/utils/coachPreferences';
import { loadMyAccess } from '@/utils/access';
import { useAuth } from '@/lib/AuthContext';
import { useDismissOnEscape } from '@/hooks/useDismissOnEscape';
import useMobileViewport from '@/hooks/useMobileViewport';

const CURRENT_FRAMEWORK_IDS = new Set(FRAMEWORKS.map((framework) => framework.id));
const isCurrentFramework = (id) => CURRENT_FRAMEWORK_IDS.has(id);

const SUGGESTIONS = [
  { icon: Brain, text: "How can I use my latest result at work?" },
  { icon: Target, text: "What are my biggest blind spots?" },
  { icon: Users, text: "How do I communicate with opposite types?" },
  { icon: Briefcase, text: "What careers suit my personality?" },
];

const MOBILE_SUGGESTION_STYLES = [
  'bg-terracotta/10',
  'bg-sage/15',
  'bg-gold/15',
  'bg-espresso/10',
];

function getWeekKey() {
  const now = new Date();
  const jan1 = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now.getTime() - jan1.getTime()) / 86400000 + jan1.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

const MAX_STORED_MESSAGES = 60;
const MAX_STORED_MESSAGE_LENGTH = 6000;
const MAX_BACKEND_MESSAGES = 12;
const MAX_BACKEND_MESSAGE_LENGTH = 4000;
const MAX_BACKEND_TOTAL_LENGTH = 16000;

function createSecureId(prefix) {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi?.randomUUID === 'function') {
    return `${prefix}_${cryptoApi.randomUUID()}`;
  }
  if (typeof cryptoApi?.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
    return `${prefix}_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  }
  throw new Error('Secure message IDs are not supported by this browser.');
}

function createMessage(role, content) {
  return {
    id: createSecureId('message'),
    role,
    content: String(content || '').trim().slice(0, MAX_STORED_MESSAGE_LENGTH),
    created_at: new Date().toISOString(),
  };
}

function normalizeStoredMessages(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((message) =>
      (message?.role === 'user' || message?.role === 'assistant') &&
      typeof message?.content === 'string' &&
      message.content.trim()
    )
    .slice(-MAX_STORED_MESSAGES)
    .map((message) => ({
      id: typeof message.id === 'string' && message.id ? message.id : createSecureId('message'),
      role: message.role,
      content: message.content.trim().slice(0, MAX_STORED_MESSAGE_LENGTH),
      created_at: typeof message.created_at === 'string' && message.created_at
        ? message.created_at
        : new Date().toISOString(),
    }));
}

function messagesForBackend(messages) {
  const selected = [];
  let totalLength = 0;

  for (let index = messages.length - 1; index >= 0 && selected.length < MAX_BACKEND_MESSAGES; index -= 1) {
    const message = messages[index];
    if (message?.role !== 'user' && message?.role !== 'assistant') continue;

    const remaining = MAX_BACKEND_TOTAL_LENGTH - totalLength;
    if (remaining <= 0) break;
    const content = String(message.content || '')
      .trim()
      .slice(0, Math.min(MAX_BACKEND_MESSAGE_LENGTH, remaining));
    if (!content) continue;

    selected.push({ role: message.role, content });
    totalLength += content.length;
  }

  return selected.reverse();
}

// Builds the "MEMORY" primer the coach endpoint injects into its prompt. Both
// endpoints only ever return the caller's own rows. Returns the raw memory
// content only (no "MEMORY (use only...)" header) — the server adds that
// header itself so it isn't duplicated.
async function fetchMemoryText() {
  try {
    const [journalData, goalData] = await Promise.all([
      api.get('/journal'),
      api.get('/goals'),
    ]);
    const journals = (journalData?.entries ?? []).slice(0, 3).map(mapJournalEntry);
    const activeGoals = (goalData?.goals ?? [])
      .filter((goal) => goal.status === 'active')
      .slice(0, 5)
      .map(mapGoal);
    const memoryLines = [];
    if (journals?.length) {
      memoryLines.push(
        `Recent journal entries:\n${journals
          .map((j) => `- "${String(j.title || 'Untitled').slice(0, 60)}" — ${j.category || 'reflection'}`)
          .join('\n')}`,
      );
    }
    if (activeGoals?.length) {
      memoryLines.push(
        `Active development goals:\n${activeGoals
          .map((g) => `- ${String(g.title || '').slice(0, 80)} — next step: ${String(g.next_step || '').slice(0, 100)} (${Number(g.progress || 0)}% done)`)
          .join('\n')}`,
      );
    }
    return memoryLines.join('\n\n');
  } catch {
    return '';
  }
}

function TypingIndicator({ mobile = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={mobile
        ? 'mx-auto flex max-w-xl items-end gap-2 px-4'
        : 'flex items-end gap-3 max-w-3xl mx-auto px-4'}
    >
      <div className={mobile
        ? 'h-8 w-8 flex-shrink-0 overflow-hidden rounded-xl bg-card shadow-sm'
        : 'w-9 h-9 rounded-2xl overflow-hidden flex-shrink-0 shadow-md bg-card'}>
        <AppLogo size={mobile ? 32 : 36} rounded={mobile ? 'xl' : '2xl'} />
      </div>
      <div className={mobile
        ? 'rounded-[1.35rem] rounded-bl-md border border-espresso/10 bg-card px-4 py-3 shadow-sm'
        : 'bg-card rounded-3xl rounded-bl-sm px-5 py-3.5 shadow-sm border border-border'}>
        <div className="flex gap-1.5 items-center h-5">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-terracotta"
              animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.18 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

const REPORT_REASONS = [
  { value: 'unsafe', label: 'Unsafe or harmful' },
  { value: 'offensive', label: 'Offensive' },
  { value: 'inaccurate', label: 'Inaccurate' },
  { value: 'privacy', label: 'Privacy concern' },
  { value: 'other', label: 'Other' },
];

function Message({ msg, sessionId, mobile = false }) {
  const isUser = msg.role === 'user';
  const [reportOpen, setReportOpen] = useState(false);
  const [reportState, setReportState] = useState('idle');
  if (!isUser && (!msg.content || !msg.content.trim())) return null;

  const submitReport = async (category) => {
    if (!sessionId || !msg.id || reportState === 'sending') return;
    setReportState('sending');
    try {
      await api.post('/ai/report', {
        source: 'coach',
        sessionId,
        messageId: msg.id,
        category,
      });
      setReportState('sent');
      setReportOpen(false);
    } catch (error) {
      console.error('AI response report failed', error);
      setReportState('error');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`${mobile ? 'mx-auto flex max-w-xl items-end gap-2 px-4' : 'flex items-end gap-3 max-w-3xl mx-auto px-4'} ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {isUser ? (
        <div className={mobile
          ? 'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-terracotta/10'
          : 'w-9 h-9 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-sm bg-espresso'}>
          <span className={mobile ? 'text-[11px] font-bold text-espresso/75' : 'text-white text-xs font-bold'}>You</span>
        </div>
      ) : (
        <div className={mobile
          ? 'h-8 w-8 flex-shrink-0 overflow-hidden rounded-xl bg-card shadow-sm'
          : 'w-9 h-9 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm bg-card'}>
          <AppLogo size={mobile ? 32 : 36} rounded={mobile ? 'xl' : '2xl'} />
        </div>
      )}
      <div className={mobile ? 'max-w-[86%] min-w-0' : 'max-w-[82%] sm:max-w-[78%]'}>
        <div className={`text-sm leading-relaxed ${
          isUser
            ? mobile
              ? 'rounded-[1.45rem] rounded-br-md bg-espresso px-4 py-3 text-cream shadow-sm [overflow-wrap:anywhere]'
              : 'bg-terracotta text-white px-5 py-3.5 rounded-3xl rounded-br-sm shadow-md'
            : mobile
              ? 'rounded-[1.45rem] rounded-bl-md border border-espresso/10 bg-card px-4 py-3 text-espresso/80 shadow-sm [overflow-wrap:anywhere]'
              : 'bg-card text-espresso/80 px-5 py-3.5 rounded-3xl rounded-bl-sm shadow-sm border border-border'
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{msg.content}</p>
          ) : (
            <div className={mobile
              ? 'prose prose-sm max-w-none text-espresso/80 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_a]:text-espresso [&_a]:underline [&_h1]:text-espresso [&_h2]:text-espresso [&_h3]:text-espresso [&_li]:my-0.5 [&_li]:text-espresso/80 [&_p]:mb-2 [&_p]:leading-relaxed [&_p]:text-espresso/80 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-espresso [&_ul]:my-2'
              : 'prose prose-sm prose-slate max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:leading-relaxed [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-terracotta [&_ul]:my-2 [&_li]:my-0.5'}>
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && (
          <div className="mt-1.5 ml-2">
            {reportState === 'sent' ? (
              <span className={mobile
                ? 'inline-flex min-h-11 items-center gap-1 text-xs text-espresso/70'
                : 'inline-flex items-center gap-1 text-xs text-sage'} role="status">
                <Check className="w-3 h-3" /> Report received
              </span>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setReportOpen((open) => !open)}
                  disabled={!msg.id || reportState === 'sending'}
                  aria-expanded={reportOpen}
                  aria-label="Report this AI response"
                  className={mobile
                    ? 'inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-xs text-espresso/70 transition-colors hover:bg-terracotta/5 hover:text-red-700 dark:hover:text-red-300 disabled:opacity-40'
                    : 'inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-espresso/45 hover:text-red-600 hover:bg-terracotta/10 transition-colors disabled:opacity-40'}
                >
                  <Flag className="w-3 h-3" />
                  {reportState === 'sending' ? 'Sending…' : 'Report response'}
                </button>
                {reportOpen && (
                  <div className={mobile
                    ? 'mt-1.5 rounded-2xl border border-espresso/10 bg-card p-2 shadow-lg'
                    : 'mt-1.5 p-2 rounded-xl border border-border bg-card shadow-lg'} role="group" aria-label="Why are you reporting this response?">
                    <p className={mobile
                      ? 'px-2 pb-1 text-xs font-semibold text-espresso/70'
                      : 'px-2 pb-1 text-xs font-semibold text-espresso/60'}>Why are you reporting it?</p>
                    <div className={`flex flex-wrap ${mobile ? 'gap-2' : 'gap-1'}`}>
                      {REPORT_REASONS.map((reason) => (
                        <button
                          key={reason.value}
                          type="button"
                          onClick={() => submitReport(reason.value)}
                          className={mobile
                            ? 'min-h-11 rounded-xl px-3 py-2 text-xs text-espresso/75 transition-colors hover:bg-terracotta/10 hover:text-espresso'
                            : 'px-2.5 py-1.5 rounded-lg text-xs text-espresso/70 hover:bg-terracotta/10 hover:text-terracotta transition-colors'}
                        >
                          {reason.label}
                        </button>
                      ))}
                    </div>
                    {reportState === 'error' && (
                      <p className={mobile
                        ? 'px-2 pt-1 text-xs text-red-700 dark:text-red-300'
                        : 'px-2 pt-1 text-xs text-red-600'} role="alert">Couldn't send the report. Please try again.</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function InputBar({ value, onChange, onKeyDown, onSend, disabled, mobile = false }) {
  const textareaRef = useRef(null);
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [value]);

  return (
    <div className={mobile
      ? `flex items-end gap-2 rounded-[1.5rem] border bg-card p-2.5 shadow-[0_16px_40px_-30px_rgba(58,46,39,0.65)] transition-colors ${value ? 'border-terracotta/35' : 'border-espresso/10'} focus-within:border-terracotta`
      : `flex items-center gap-3 bg-card rounded-3xl shadow-lg border transition-all duration-200 px-4 py-3 ${
          value ? 'border-terracotta/40' : 'border-border'
        } focus-within:border-terracotta focus-within:shadow-terracotta/10`}
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder="Ask your personality coach…"
        aria-label="Message your AI Coach"
        maxLength={MAX_STORED_MESSAGE_LENGTH}
        rows={1}
        disabled={disabled}
        className={mobile
          ? 'max-h-[120px] min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-base text-espresso/85 placeholder-espresso/70 focus:outline-none disabled:opacity-50 [@media(max-height:500px)]:max-h-[72px]'
          : 'flex-1 resize-none bg-transparent text-sm text-espresso/80 placeholder-espresso/45 focus:outline-none disabled:opacity-50'}
        style={{ minHeight: mobile ? '44px' : '24px', lineHeight: '1.5' }}
      />
      <motion.button
        type="button"
        onClick={onSend}
        disabled={!value.trim() || disabled}
        aria-label="Send message"
        whileTap={{ scale: mobile ? 0.97 : 0.9 }}
        whileHover={mobile ? undefined : { scale: 1.05 }}
        className={mobile
          ? 'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-espresso text-cream shadow-sm transition-colors disabled:opacity-30'
          : 'flex-shrink-0 w-11 h-11 rounded-full bg-terracotta text-white flex items-center justify-center disabled:opacity-30 shadow-md transition-all'}
      >
        <Send className="w-4 h-4" />
      </motion.button>
    </div>
  );
}

function MobileAICoach({
  activeProfileLabel,
  conversation,
  firstName,
  formatResultDate,
  formatSessionLabel,
  handleDeleteSession,
  handleKeyDown,
  handleNewConversation,
  handleSwitchProfile,
  hasMessages,
  hasPaid,
  historyOpen,
  input,
  loadConversation,
  loading,
  messagesEndRef,
  pastSessions,
  profileMenuOpen,
  profiles,
  resetting,
  selectedFramework,
  send,
  sendError,
  sessionProfileText,
  setHistoryOpen,
  setInput,
  setProfileMenuOpen,
  user,
  visibleMessages,
}) {
  return (
    <div
      data-ai-coach-variant="mobile"
      className="box-border flex min-h-0 flex-col overflow-hidden bg-cream text-espresso"
      style={{
        height: 'calc(100dvh - var(--mobile-top-bar-height) - var(--mobile-bottom-nav-height) - env(safe-area-inset-top) - env(safe-area-inset-bottom))',
        marginTop: 'env(safe-area-inset-top)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      <header className="relative z-30 flex-shrink-0 border-b border-espresso/10 bg-cream/95 px-4 pb-3 pt-3">
        <div className="mx-auto max-w-xl">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-espresso/70 max-[350px]:hidden [@media(max-height:500px)]:hidden">Reflection space</p>
              <h1 className="font-heading text-2xl font-semibold leading-tight text-espresso">AI Coach</h1>
            </div>
            <div className="flex flex-shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setHistoryOpen((open) => !open);
                }}
                disabled={pastSessions.length === 0 || loading}
                aria-label="Open conversation history"
                aria-expanded={historyOpen}
                aria-controls="mobile-coach-history"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-espresso/10 bg-card px-3 text-xs font-semibold text-espresso/75 shadow-sm transition-colors hover:bg-terracotta/5 disabled:opacity-40 max-[350px]:w-11 max-[350px]:px-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span className="max-[350px]:sr-only">History</span>
              </button>
              <button
                type="button"
                onClick={handleNewConversation}
                disabled={resetting || loading}
                aria-label="Start a new conversation"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-espresso px-3 text-xs font-semibold text-cream shadow-sm transition-colors hover:bg-espresso/90 disabled:opacity-50 max-[350px]:w-11 max-[350px]:px-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="max-[350px]:sr-only">New</span>
              </button>
            </div>
          </div>

          {profiles.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setHistoryOpen(false);
                setProfileMenuOpen((open) => !open);
              }}
              disabled={loading || resetting}
              aria-expanded={profileMenuOpen}
              aria-controls="mobile-coach-profiles"
              className="mt-3 flex min-h-11 w-full min-w-0 items-center gap-3 rounded-2xl border border-espresso/10 bg-card px-3 py-2 text-left shadow-sm transition-colors hover:bg-terracotta/5 disabled:opacity-50 [@media(max-height:500px)]:hidden"
            >
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-terracotta/10">
                <Brain className="h-4 w-4 text-espresso/75" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium text-espresso/70">Reflecting on</span>
                <span className="block truncate text-sm font-semibold text-espresso">{activeProfileLabel || 'Latest result'}</span>
              </span>
              <ChevronDown className={`h-4 w-4 flex-shrink-0 text-espresso/60 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          )}

          {historyOpen && pastSessions.length > 0 && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setHistoryOpen(false)} />
              <div
                id="mobile-coach-history"
                role="region"
                aria-label="Conversation history"
                className="absolute left-2 right-2 top-2 z-50 max-h-[calc(100dvh-var(--mobile-top-bar-height)-var(--mobile-bottom-nav-height)-1rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain rounded-[1.5rem] border border-espresso/10 bg-card p-2 shadow-xl"
              >
                <div className="flex items-start justify-between gap-3 px-2 pb-2 pt-1">
                  <div className="min-w-0">
                    <p className="font-heading text-lg font-semibold text-espresso">Earlier conversations</p>
                    <p className="text-xs text-espresso/70">Return to a thought you were exploring.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(false)}
                    aria-label="Close conversation history"
                    className="flex min-h-11 min-w-11 flex-shrink-0 items-center justify-center rounded-full text-espresso/70 transition-colors hover:bg-terracotta/10"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                {pastSessions.map((session) => {
                  const isCurrent = !!conversation && session.id === conversation.id;
                  return (
                    <div
                      key={session.id}
                      className={`group mb-1 flex items-center gap-2 rounded-2xl border last:mb-0 ${isCurrent ? 'border-terracotta/20 bg-terracotta/10' : 'border-transparent bg-cream/60'}`}
                    >
                      <button
                        type="button"
                        onClick={() => loadConversation(session)}
                        className="flex min-h-11 min-w-0 flex-1 items-start gap-2.5 rounded-xl px-3 py-2.5 text-left focus:outline-none focus:ring-2 focus:ring-terracotta/50"
                      >
                        <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${isCurrent ? 'bg-terracotta' : 'bg-sage'}`} aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-espresso">{sessionProfileText(session)}</span>
                          <span className="mt-0.5 block text-xs text-espresso/70">{formatSessionLabel(session)}</span>
                        </span>
                        {isCurrent && <span className="mt-0.5 flex-shrink-0 text-[11px] font-semibold text-espresso/70">Current</span>}
                      </button>
                      <button
                        type="button"
                        onClick={(event) => handleDeleteSession(session, event)}
                        title="Delete chat"
                        aria-label={`Delete ${sessionProfileText(session)}`}
                        className="flex min-h-11 min-w-11 flex-shrink-0 items-center justify-center rounded-full text-espresso/60 transition-colors hover:bg-red-500/10 hover:text-red-700 dark:hover:text-red-300 focus:outline-none focus:ring-2 focus:ring-red-500/40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {profileMenuOpen && profiles.length > 0 && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setProfileMenuOpen(false)} />
              <div
                id="mobile-coach-profiles"
                role="region"
                aria-label="Choose a personality result"
                className="absolute left-2 right-2 top-2 z-50 max-h-[calc(100dvh-var(--mobile-top-bar-height)-var(--mobile-bottom-nav-height)-1rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain rounded-[1.5rem] border border-espresso/10 bg-card p-2 shadow-xl"
              >
                <div className="flex items-start justify-between gap-3 px-2 pb-2 pt-1">
                  <div className="min-w-0">
                    <p className="font-heading text-lg font-semibold text-espresso">Choose a result</p>
                    <p className="text-xs text-espresso/70">A new conversation will use that result as context.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen(false)}
                    aria-label="Close personality result picker"
                    className="flex min-h-11 min-w-11 flex-shrink-0 items-center justify-center rounded-full text-espresso/70 transition-colors hover:bg-terracotta/10"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                {profiles.map((profile) => {
                  const isActive = profile.framework === selectedFramework;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => handleSwitchProfile(profile.framework)}
                      disabled={loading || resetting}
                      className={`mb-1 flex min-h-11 w-full items-start gap-2.5 rounded-2xl border px-3 py-3 text-left transition-colors last:mb-0 ${isActive ? 'border-terracotta/20 bg-terracotta/10' : 'border-transparent bg-cream/60 hover:bg-terracotta/5'}`}
                    >
                      <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${isActive ? 'bg-terracotta' : 'bg-gold'}`} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-espresso">{profile.label}</span>
                        {formatResultDate(profile.completed_at) && (
                          <span className="mt-0.5 block text-xs font-normal text-espresso/70">{formatResultDate(profile.completed_at)}</span>
                        )}
                      </span>
                      {isActive && <span className="mt-0.5 flex-shrink-0 text-[11px] font-semibold text-espresso/70">Active</span>}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <PaywallGate hasPaid={hasPaid} loading={false} user={user} featureName="AI Coach" plan="allaccess" fillHeight>
          <AnimatePresence mode="wait">
            {!hasMessages ? (
              <motion.div
                key="mobile-welcome"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="mx-auto flex min-h-full w-full max-w-xl flex-col px-4 py-5"
              >
                <section className="relative overflow-hidden rounded-[2rem] border border-espresso/10 bg-card p-5 shadow-[0_22px_52px_-42px_rgba(58,46,39,0.65)]">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full bg-gradient-to-br from-terracotta/25 to-gold/25 blur-3xl" />
                  <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-16 h-36 w-36 rounded-full bg-sage/15 blur-3xl" />
                  <div className="relative">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-cream shadow-sm">
                      <AppLogo size={48} rounded="2xl" />
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-espresso/70">A calm place to reflect</p>
                    <h2 className="mt-2 font-heading text-[1.8rem] font-semibold leading-tight text-espresso">
                      {firstName ? `Hi ${firstName}, what would feel useful today?` : 'What would feel useful today?'}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-espresso/75">
                      {activeProfileLabel
                        ? <>I’m focused on your <strong className="font-semibold text-espresso">{activeProfileLabel}</strong> result. Ask about a pattern, decision, relationship, or next step.</>
                        : 'Ask about your strengths, blind spots, work, relationships, or a choice you are working through.'}
                    </p>
                  </div>
                </section>

                <div className="mt-4">
                  <InputBar
                    mobile
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    onSend={() => send()}
                    disabled={!conversation || loading}
                  />
                  {sendError && (
                    <p className="mt-2 text-center text-xs text-red-700 dark:text-red-300" role="alert">{sendError}</p>
                  )}
                </div>

                <section aria-labelledby="mobile-coach-suggestions-heading" className="mt-5">
                  <div className="mb-3 px-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-espresso/70">If you want a place to begin</p>
                    <h2 id="mobile-coach-suggestions-heading" className="mt-0.5 font-heading text-xl font-semibold text-espresso">Try one of these</h2>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {SUGGESTIONS.map((suggestion, index) => {
                      const Icon = suggestion.icon;
                      return (
                        <button
                          key={suggestion.text}
                          type="button"
                          onClick={() => send(suggestion.text)}
                          className="flex min-h-14 items-center gap-3 rounded-[1.4rem] border border-espresso/10 bg-card p-4 text-left text-sm font-semibold leading-5 text-espresso/80 shadow-sm transition-colors hover:bg-terracotta/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                        >
                          <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl ${MOBILE_SUGGESTION_STYLES[index]}`}>
                            <Icon className="h-4 w-4 text-espresso/75" aria-hidden="true" />
                          </span>
                          <span>{suggestion.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </motion.div>
            ) : (
              <motion.div
                key="mobile-chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mx-auto max-w-xl space-y-4 py-5"
                role="log"
                aria-live="polite"
                aria-relevant="additions"
                aria-label="AI Coach conversation"
              >
                <AnimatePresence initial={false}>
                  {visibleMessages.map((message, index) => (
                    <Message
                      key={message.id || `${message.role}-${index}`}
                      msg={message}
                      sessionId={conversation?.id}
                      mobile
                    />
                  ))}
                </AnimatePresence>
                <AnimatePresence>
                  {loading && <TypingIndicator mobile />}
                </AnimatePresence>
                <p className="px-4 text-center text-xs leading-5 text-espresso/70">
                  AI responses are for personal reflection, not professional advice.
                </p>
                <div ref={messagesEndRef} className="h-4" />
              </motion.div>
            )}
          </AnimatePresence>
        </PaywallGate>
      </div>

      {hasMessages && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-shrink-0 border-t border-espresso/10 bg-cream/95 px-4 pb-3 pt-3 [@media(max-height:500px)]:pb-2 [@media(max-height:500px)]:pt-2"
        >
          <div className="mx-auto max-w-xl">
            <InputBar
              mobile
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              onSend={() => send()}
              disabled={!conversation || loading}
            />
            {sendError && (
              <p className="mt-2 text-center text-xs text-red-700 dark:text-red-300" role="alert">{sendError}</p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

export function DesktopAICoach({
  activeProfileLabel,
  conversation,
  firstName,
  formatResultDate,
  formatSessionLabel,
  handleDeleteSession,
  handleKeyDown,
  handleNewConversation,
  handleSwitchProfile,
  hasMessages,
  hasPaid,
  historyOpen,
  input,
  loadConversation,
  loading,
  messagesEndRef,
  pastSessions,
  profileMenuOpen,
  profiles,
  resetting,
  selectedFramework,
  send,
  sendError,
  sessionProfileText,
  setHistoryOpen,
  setInput,
  setProfileMenuOpen,
  user,
  visibleMessages,
}) {
  return (
    <div data-ai-coach-variant="desktop" className="relative flex flex-col overflow-hidden bg-cream" style={{ height: 'calc(100dvh - 72px)' }}>
      {/* Background scene sits behind the chat: it is an absolutely positioned
          sibling, so the scroll pane and the composer must be lifted above it
          (relative z-10) or they paint underneath its opaque cream layer. */}
      <AuthScene />

      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <PaywallGate hasPaid={hasPaid} loading={false} user={user} featureName="AI Coach" plan="allaccess" fillHeight>

      {/* Unified toolbar — title, actions, and active profile in one clean bar.
          Lives inside the paywall gate now: an unpaid visitor should see the
          "Unlock AI Coach" card immediately, not this chrome (History/New
          conversation buttons that need a conversation they don't have). */}
      <div className="relative flex-shrink-0 flex justify-center px-4 pt-5">
        <div className="w-full max-w-3xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-heading font-semibold text-espresso/80 tracking-tight">AI Coach</span>
            <div className="relative flex items-center gap-2">
              <button
                onClick={() => setHistoryOpen(o => !o)}
                disabled={pastSessions.length === 0 || loading}
                title="History"
                className="flex items-center justify-center w-11 h-11 text-terracotta hover:bg-terracotta/10 rounded-full transition-colors disabled:opacity-40"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              {historyOpen && pastSessions.length > 0 && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setHistoryOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 z-50 bg-card border border-border rounded-2xl shadow-xl py-2 w-72 max-h-80 overflow-y-auto">
                    {pastSessions.map((s) => {
                      const isCurrent = !!conversation && s.id === conversation.id;
                      return (
                        <div
                          key={s.id}
                          className={`group w-full px-2 py-1 hover:bg-terracotta/15 rounded-xl transition-colors flex items-center gap-1 mb-1 last:mb-0 ${isCurrent ? 'text-terracotta' : 'text-espresso/70'}`}
                        >
                          <button
                            type="button"
                            onClick={() => loadConversation(s)}
                            className="flex min-w-0 flex-1 items-start gap-2.5 rounded-lg px-2 py-2 text-left focus:outline-none focus:ring-2 focus:ring-terracotta/50"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5 ${isCurrent ? 'bg-terracotta' : 'bg-terracotta/30'}`} />
                            <span className="flex-1 min-w-0">
                              <span className={`block truncate text-xs ${isCurrent ? 'font-semibold text-terracotta' : 'font-medium text-espresso/80'}`}>
                                {sessionProfileText(s)}
                              </span>
                              <span className="block text-xs text-espresso/45 mt-0.5">{formatSessionLabel(s)}</span>
                            </span>
                            {isCurrent && <span className="text-xs text-terracotta flex-shrink-0 mt-1.5">current</span>}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSession(s, e)}
                            title="Delete chat"
                            aria-label={`Delete ${sessionProfileText(s)}`}
                            className="flex min-h-11 min-w-11 flex-shrink-0 items-center justify-center rounded-full text-espresso/40 opacity-60 transition-opacity hover:bg-red-500/15 hover:text-red-500 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-red-500/40 sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
              <button
                onClick={handleNewConversation}
                disabled={resetting || loading}
                title="New conversation"
                className="flex items-center justify-center w-11 h-11 text-terracotta hover:bg-terracotta/10 rounded-full transition-colors disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          {profiles.length > 0 && (
            <div className="pt-2 flex justify-center">
              <div className="relative">
                <button
                  onClick={() => setProfileMenuOpen(o => !o)}
                  disabled={loading || resetting}
                  className="flex items-center gap-2 text-xs font-medium text-espresso/75 hover:bg-terracotta/10 px-4 py-2 rounded-full transition-colors"
                >
                  <Brain className="w-3.5 h-3.5 text-terracotta" />
                  <span className="hidden sm:inline">Asking about:</span>
                  <span className="font-semibold text-terracotta">{activeProfileLabel || 'Latest result'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-espresso/40" />
                </button>
                {profileMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setProfileMenuOpen(false)} />
                    <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-50 bg-card border border-border rounded-2xl shadow-xl py-2 w-72 max-h-80 overflow-y-auto">
                      {profiles.map(p => (
                        <button
                          key={p.id}
                          onClick={() => handleSwitchProfile(p.framework)}
                          disabled={loading || resetting}
                          className={`w-full text-left px-4 py-3 hover:bg-terracotta/15 rounded-xl transition-colors flex items-start gap-2.5 mb-1 last:mb-0 ${p.framework === selectedFramework ? 'text-terracotta font-semibold' : 'text-espresso/70'}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full bg-terracotta flex-shrink-0 mt-1.5 ${p.framework === selectedFramework ? '' : 'opacity-40'}`} />
                          <span className="flex-1 min-w-0">
                            <span className="block truncate text-xs">{p.label}</span>
                            {formatResultDate(p.completed_at) && (
                              <span className="block text-xs text-espresso/45 font-normal mt-0.5">{formatResultDate(p.completed_at)}</span>
                            )}
                          </span>
                          {p.framework === selectedFramework && <span className="text-xs text-terracotta flex-shrink-0 mt-1.5">active</span>}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

          <AnimatePresence mode="wait">
            {!hasMessages ? (
              /* ── Welcome Screen ── */
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-4 py-8"
              >
                {/* Coach avatar with soft glow */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                  className="relative mb-7"
                >
                  <div className="absolute inset-0 rounded-3xl blur-2xl opacity-50" style={{ background: 'radial-gradient(circle, rgba(192,87,59,0.35) 0%, transparent 70%)', transform: 'scale(1.7)' }} />
                  <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-lg bg-card flex items-center justify-center">
                    <AppLogo size={60} rounded="2xl" />
                  </div>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="font-heading text-4xl sm:text-5xl font-semibold text-espresso leading-[1.15] mb-4"
                >
                  {firstName ? `Hi ${firstName} 👋` : (
                    <>
                      Welcome to your AI{' '}
                      <span className="relative inline-block">
                        Coach
                        <span className="absolute -bottom-0.5 left-0 right-0 h-[6px] bg-terracotta/70 rounded-full" style={{ transform: 'rotate(-1.5deg)' }} />
                      </span>
                      .
                    </>
                  )}
                </motion.h1>
                <p className="text-espresso/60 text-center text-sm mb-8 max-w-md">
                  {activeProfileLabel
                    ? <>
                        I'm your personality coach, focused on your <strong className="text-terracotta">{activeProfileLabel}</strong> result — ask me anything about it. Switch your active profile anytime from the pill above.
                      </>
                    : 'Ask me anything about your personality — strengths, blind spots, careers, and relationships.'}
                </p>

                {/* Input */}
                <div className="w-full mb-6">
                  <InputBar
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onSend={() => send()}
                    disabled={!conversation || loading}
                  />
                  {sendError && (
                    <p className="mt-2 text-center text-xs text-red-700" role="alert">{sendError}</p>
                  )}
                </div>

                {/* Suggestion chips */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SUGGESTIONS.map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.06 }}
                        whileHover={{ scale: 1.02, y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => send(s.text)}
                        className="flex items-center gap-2.5 px-4 py-3 rounded-2xl text-[13px] font-medium text-espresso/80 text-left transition-all border border-border bg-card shadow-sm hover:shadow-md hover:border-terracotta/30"
                      >
                        <Icon className="w-4 h-4 text-terracotta flex-shrink-0" />
                        <span>{s.text}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              /* ── Chat Messages ── */
              <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-6 max-w-3xl mx-auto space-y-5">
                <AnimatePresence initial={false}>
                  {visibleMessages.map((msg, i) => (
                    <Message key={msg.id || `${msg.role}-${i}`} msg={msg} sessionId={conversation?.id} />
                  ))}
                </AnimatePresence>
                <AnimatePresence>
                  {loading && <TypingIndicator />}
                </AnimatePresence>
                <div ref={messagesEndRef} className="h-4" />
              </motion.div>
            )}
          </AnimatePresence>

        </PaywallGate>
      </div>

      {/* Bottom input — only in chat state */}
      {hasMessages && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 flex-shrink-0 px-4 pb-5 pt-2"
        >
          <div className="max-w-3xl mx-auto">
            <InputBar
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onSend={() => send()}
              disabled={!conversation || loading}
            />
            {sendError && (
              <p className="mt-2 text-center text-xs text-red-700" role="alert">{sendError}</p>
            )}
            <p className="text-center text-xs text-espresso/60 mt-2">
              Shift + Enter for a new line · AI responses are for personal reflection, not professional advice.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  
  );
}

export default function AICoach() {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  React.useEffect(() => { document.title = 'AI Coach | Personality Prism'; }, []);
  const { user: authUser, isLoadingAuth } = useAuth();
  const [user, setUser] = useState(null);
  const [hasPaid, setHasPaid] = useState(false);
  const [pastSessions, setPastSessions] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [profiles, setProfiles] = useState([]);
  const [selectedFramework, setSelectedFramework] = useState(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const isMobileViewport = useMobileViewport();
  useDismissOnEscape(historyOpen, () => setHistoryOpen(false));
  useDismissOnEscape(profileMenuOpen, () => setProfileMenuOpen(false));
  const [sendError, setSendError] = useState('');
  const messagesEndRef = useRef(null);

  const conversationIsRetired = Boolean(conversation?.framework && !isCurrentFramework(conversation.framework));
  const selectedProfile = profiles.find(p => p.framework === selectedFramework)
    || (selectedFramework && isCurrentFramework(selectedFramework)
      ? { framework: selectedFramework, label: getFramework(selectedFramework)?.title || null }
      : null)
    || (selectedFramework ? null : profiles[0] || null);
  // Old conversations keep their saved message text, but a retired framework
  // never supplies an active profile label.
  const activeProfileLabel = conversationIsRetired ? null : (selectedProfile?.label || null);

  // Every new chat is stored directly in an owner-scoped ai_conversations row.
  // context_text/memory_text are attached to the returned object as
  // client-only cache fields for the aiCoachReply call in send() — they are
  // never included in a create/update payload (every update call in this
  // file lists its fields explicitly), so there's no risk of them leaking
  // into what's persisted.
  const createFreshConversation = async (framework = null) => {
    let resolvedFramework = framework || null;
    let profileLabel = profiles.find((profile) => profile.framework === framework)?.label || null;
    let contextText = '';
    try {
      const res = await fetchCoachContext(framework, authUser?.full_name);
      resolvedFramework = res?.framework || framework || null;
      profileLabel = res?.label || profileLabel;
      contextText = res?.context || '';
    } catch {
      // A session can still be created without grounding context; the coach
      // will just have less personalization until context can be refreshed.
    }
    const memoryText = await fetchMemoryText();

    const created = await createConversation(authUser.id, {
      conversation_id: createSecureId('conversation'),
      week_key: getWeekKey(),
      framework: resolvedFramework || '',
      profile_label: profileLabel || '',
      title: profileLabel ? `${profileLabel} conversation` : 'AI Coach conversation',
      messages: [],
      last_message_at: new Date().toISOString(),
      storage_version: 2,
    });
    created.context_text = contextText;
    created.memory_text = memoryText;
    setPastSessions((previous) => [created, ...previous.filter((session) => session.id !== created.id)]);
    return created;
  };

  const handleDeleteSession = async (session, e) => {
    e.stopPropagation();
    if (loading) return;
    try {
      await deleteConversation(session.id);
    } catch {
      setSendError('That conversation could not be deleted. Please try again.');
      return;
    }
    setPastSessions((prev) => prev.filter((p) => p.id !== session.id));
    if (conversation?.id === session.id) {
      setConversation(null);
      setMessages([]);
      try {
        const fresh = await createFreshConversation(selectedFramework);
        setConversation(fresh);
      } catch {
        setSendError('A new conversation could not be started. Please try again.');
      }
    }
  };

  const loadConversation = async (session) => {
    if (loading) return;
    setHistoryOpen(false);
    setSendError('');
    const normalized = normalizeStoredMessages(session.messages);
    const needsIdRepair = Array.isArray(session.messages) && session.messages.some((message) => !message?.id);
    const loadedSession = needsIdRepair ? { ...session, messages: normalized } : session;
    setConversation(loadedSession);
    setMessages(normalized);
    if (session.framework && isCurrentFramework(session.framework)) setSelectedFramework(session.framework);

    if (needsIdRepair) {
      try {
        await updateConversation(session.id, { messages: normalized });
        setPastSessions((previous) => previous.map((item) =>
          item.id === session.id ? loadedSession : item));
      } catch {
        setSendError('This older conversation loaded, but could not be upgraded for reporting.');
      }
    }

    // Neither field is persisted on ai_conversations (see createFreshConversation) —
    // a resumed session needs both rehydrated before the next send() can ground a reply.
    let contextText = '';
    if (!session.framework || isCurrentFramework(session.framework)) {
      try {
        const res = await fetchCoachContext(session.framework || null, authUser?.full_name);
        contextText = res?.context || '';
      } catch {
        // send() still works without it; the coach just has less personalization.
      }
    }
    const memoryText = await fetchMemoryText();
    setConversation((current) => (current?.id === loadedSession.id
      ? { ...current, context_text: contextText, memory_text: memoryText }
      : current));
  };

  const visibleMessages = messages.filter(m =>
    (m.role === 'user' || m.role === 'assistant') && m.content && m.content.trim()
  );
  const hasMessages = visibleMessages.length > 0;
  const firstName = (user?.display_name || user?.full_name)?.split(' ')[0] || null;

  useEffect(() => {
    const init = async () => {
      try {
        // Access rights are computed by the server from the subscriptions
        // table; the browser never decides who has paid.
        setUser(authUser);
        if (!authUser) {
          setInitializing(false);
          return;
        }
        const access = await loadMyAccess(undefined, { expectation: 'ai' }).catch(() => null);
        const aiAccess = Boolean(access?.hasAIAccess || access?.admin);
        setHasPaid(aiAccess);
        if (!aiAccess) { setInitializing(false); return; }

        // A just-finished test flags the framework the user now wants to discuss with
        // their coach. It is a one-shot signal, consumed on this open.
        const pendingFramework = consumeJustCompletedFramework();

        // Fetch the user's available personality results for the active-profile selector.
        let preferredFramework = null;
        let profilesList = [];
        try {
          profilesList = await fetchProfilesList();
          setProfiles(profilesList);
          preferredFramework = profilesList[0]?.framework || null;
        } catch {
          // The empty-profile state remains usable.
        }
        // If the just-completed framework has a result, it becomes the default active
        // profile going forward (and we open a fresh conversation for it below).
        const startFreshFramework =
          (pendingFramework && profilesList.some((p) => p.framework === pendingFramework))
            ? pendingFramework
            : null;
        if (startFreshFramework) preferredFramework = startFreshFramework;
        if (preferredFramework) setSelectedFramework(preferredFramework);

        let sessions = [];
        try {
          const rows = await listMyConversations(50);
          sessions = (rows || []).filter((session) => session.storage_version === 2 || Array.isArray(session.messages));
          setPastSessions(sessions);
        } catch {
          sessions = [];
        }
        if (startFreshFramework) {
          // Opening AI Coach right after finishing a test → start a new conversation
          // scoped to that result instead of resuming a previous thread.
          const conv = await createFreshConversation(startFreshFramework);
          setConversation(conv);
          setMessages([]);
        } else if (sessions.length > 0) {
          await loadConversation(sessions[0]);
        } else {
          const conv = await createFreshConversation(preferredFramework);
          setConversation(conv);
          setMessages([]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setInitializing(false);
      }
    };
    // Wait for the session check to finish before deciding whether the
    // visitor is signed in — authUser starts null on a cold load and only
    // resolves asynchronously, so running this on an empty dependency array
    // would treat "still checking" as "signed out" on every page load.
    if (isLoadingAuth) return;
    init();
  }, [isLoadingAuth]);

  const [resetting, setResetting] = useState(false);
  const handleNewConversation = async () => {
    if (resetting || loading) return;
    setResetting(true);
    setSendError('');
    try {
      const conv = await createFreshConversation(selectedFramework);
      setConversation(conv);
      setMessages([]);
    } catch (e) {
      console.error(e);
    } finally {
      setResetting(false);
    }
  };

  // Switching active profile starts a fresh conversation so the coach's context is
  // rebuilt around the newly-selected result only.
  const handleSwitchProfile = async (framework) => {
    setProfileMenuOpen(false);
    if (!framework || framework === selectedFramework || loading) return;
    setSelectedFramework(framework);
    setResetting(true);
    setSendError('');
    try {
      const conv = await createFreshConversation(framework);
      setConversation(conv);
      setMessages([]);
    } catch (e) {
      console.error(e);
    } finally {
      setResetting(false);
    }
  };

  // Per-conversation label for the History list. Sessions tied to a framework
  // that is no longer current show a neutral label and never the old name.
  const sessionProfileText = (s) => {
    if (!s?.framework || !isCurrentFramework(s.framework)) return 'Earlier conversation';
    if (s.profile_label) return s.profile_label;
    const framework = getFramework(s.framework);
    return framework ? `${framework.title} conversation` : 'Earlier conversation';
  };

  const formatSessionLabel = (s) => {
    try {
      const d = new Date(s.created_at);
      const now = new Date();
      const sameDay = d.toDateString() === now.toDateString();
      const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      if (sameDay) return `Today · ${time}`;
      const yest = new Date(now); yest.setDate(now.getDate() - 1);
      if (d.toDateString() === yest.toDateString()) return `Yesterday · ${time}`;
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return 'Conversation';
    }
  };

  const formatResultDate = (iso) => {
    try {
      if (!iso) return '';
      const d = new Date(iso);
      const now = new Date();
      if (d.toDateString() === now.toDateString()) return 'Taken today';
      const yest = new Date(now); yest.setDate(now.getDate() - 1);
      if (d.toDateString() === yest.toDateString()) return 'Taken yesterday';
      return `Taken ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
    } catch {
      return '';
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, isMobileViewport]);

  const send = async (text) => {
    const msg = (text || input).trim().slice(0, MAX_STORED_MESSAGE_LENGTH);
    if (!msg || loading || !conversation) return;
    const activeSession = conversation;
    const userMessage = createMessage('user', msg);
    const withUserMessage = normalizeStoredMessages([...messages, userMessage]);

    setInput('');
    setSendError('');
    setLoading(true);
    setMessages(withUserMessage);

    try {
      await updateConversation(activeSession.id, {
        messages: withUserMessage,
        last_message_at: userMessage.created_at,
      });
      const sessionWithUserMessage = {
        ...activeSession,
        messages: withUserMessage,
        last_message_at: userMessage.created_at,
      };
      setConversation((current) => current?.id === activeSession.id ? sessionWithUserMessage : current);
      setPastSessions((previous) => [
        sessionWithUserMessage,
        ...previous.filter((session) => session.id !== activeSession.id),
      ]);
    } catch {
      setSendError('Your message could not be saved. Please check your connection and try again.');
      setLoading(false);
      return;
    }

    try {
      // Cloud Function deploy pending (Blaze upgrade) — this rejects
      // ('functions/not-found') until aiCoachReply is deployed, caught below
      // exactly like every other failure of this call already was.
      // A resumed conversation from a retired assessment keeps its saved
      // message text, but it must not feed old framework labels back to the
      // model or claim a retired framework as the active one.
      const retiredActiveSession = Boolean(activeSession.framework && !isCurrentFramework(activeSession.framework));
      const backendFramework = activeSession.framework && isCurrentFramework(activeSession.framework)
        ? activeSession.framework
        : (selectedFramework && isCurrentFramework(selectedFramework) ? selectedFramework : null);
      const backendHistory = retiredActiveSession
        ? withUserMessage.filter((message) => message.id === userMessage.id)
        : withUserMessage;
      const response = await callAiCoachReply({
        contextText: activeSession.context_text || '',
        memoryText: activeSession.memory_text || '',
        framework: backendFramework,
        messages: messagesForBackend(backendHistory),
        preferences: loadCoachPreferences(),
      });
      const reply = String(response?.reply || '').trim();
      if (!reply) throw new Error('The AI Coach returned an empty response.');

      const assistantMessage = createMessage('assistant', reply);
      const withAssistantMessage = normalizeStoredMessages([...withUserMessage, assistantMessage]);
      const completedSession = {
        ...activeSession,
        messages: withAssistantMessage,
        last_message_at: assistantMessage.created_at,
      };
      setMessages(withAssistantMessage);
      setConversation((current) => current?.id === activeSession.id ? completedSession : current);
      setPastSessions((previous) => [
        completedSession,
        ...previous.filter((session) => session.id !== activeSession.id),
      ]);

      try {
        await updateConversation(activeSession.id, {
          messages: withAssistantMessage,
          last_message_at: assistantMessage.created_at,
        });
      } catch {
        setSendError('The response is visible, but it could not be saved to your history.');
      }
    } catch (requestError) {
      setSendError(requestError?.code === 'rate_limited'
        ? requestError.message
        : 'The AI Coach could not respond right now. Your message is saved; please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  if (initializing && isMobileViewport) {
    return (
      <div
        data-ai-coach-variant="mobile"
        className="box-border flex min-h-0 flex-col items-center justify-center overflow-hidden bg-cream px-6 text-center text-espresso"
        style={{
          height: 'calc(100dvh - var(--mobile-top-bar-height) - var(--mobile-bottom-nav-height) - env(safe-area-inset-top) - env(safe-area-inset-bottom))',
          marginTop: 'env(safe-area-inset-top)',
          paddingLeft: 'calc(1.5rem + env(safe-area-inset-left))',
          paddingRight: 'calc(1.5rem + env(safe-area-inset-right))',
        }}
      >
        <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-[1.4rem] bg-card shadow-sm">
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-terracotta/15 to-gold/20" />
          <div className="relative"><AppLogo size={56} rounded="2xl" /></div>
        </div>
        <div className="mt-5 h-8 w-8 animate-spin rounded-full border-[3px] border-terracotta/20 border-t-terracotta" />
        <p className="mt-4 font-heading text-lg font-semibold text-espresso">Preparing your reflection space…</p>
        <p className="mt-1 text-sm text-espresso/70">Getting your reflection space ready.</p>
      </div>
    );
  }

  if (initializing) {
    return (
      <div className="relative flex flex-col items-center justify-center gap-4 overflow-hidden bg-cream" style={{ height: 'calc(100dvh - 72px)' }}>
        <AuthScene />
        <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-card shadow-lg">
          <AppLogo size={56} rounded="2xl" />
        </div>
        <div className="relative w-8 h-8 border-[3px] border-terracotta/30 border-t-terracotta rounded-full animate-spin" />
        <p className="relative text-sm text-terracotta font-medium">Preparing your AI Coach…</p>
      </div>
    );
  }

  if (isMobileViewport) {
    return (
      <MobileAICoach
        activeProfileLabel={activeProfileLabel}
        conversation={conversation}
        firstName={firstName}
        formatResultDate={formatResultDate}
        formatSessionLabel={formatSessionLabel}
        handleDeleteSession={handleDeleteSession}
        handleKeyDown={handleKeyDown}
        handleNewConversation={handleNewConversation}
        handleSwitchProfile={handleSwitchProfile}
        hasMessages={hasMessages}
        hasPaid={hasPaid}
        historyOpen={historyOpen}
        input={input}
        loadConversation={loadConversation}
        loading={loading}
        messagesEndRef={messagesEndRef}
        pastSessions={pastSessions}
        profileMenuOpen={profileMenuOpen}
        profiles={profiles}
        resetting={resetting}
        selectedFramework={selectedFramework}
        send={send}
        sendError={sendError}
        sessionProfileText={sessionProfileText}
        setHistoryOpen={setHistoryOpen}
        setInput={setInput}
        setProfileMenuOpen={setProfileMenuOpen}
        user={user}
        visibleMessages={visibleMessages}
      />
    );
  }

  return (
    <DesktopAICoach
      activeProfileLabel={activeProfileLabel}
      conversation={conversation}
      firstName={firstName}
      formatResultDate={formatResultDate}
      formatSessionLabel={formatSessionLabel}
      handleDeleteSession={handleDeleteSession}
      handleKeyDown={handleKeyDown}
      handleNewConversation={handleNewConversation}
      handleSwitchProfile={handleSwitchProfile}
      hasMessages={hasMessages}
      hasPaid={hasPaid}
      historyOpen={historyOpen}
      input={input}
      loadConversation={loadConversation}
      loading={loading}
      messagesEndRef={messagesEndRef}
      pastSessions={pastSessions}
      profileMenuOpen={profileMenuOpen}
      profiles={profiles}
      resetting={resetting}
      selectedFramework={selectedFramework}
      send={send}
      sendError={sendError}
      sessionProfileText={sessionProfileText}
      setHistoryOpen={setHistoryOpen}
      setInput={setInput}
      setProfileMenuOpen={setProfileMenuOpen}
      user={user}
      visibleMessages={visibleMessages}
    />
  );
}
