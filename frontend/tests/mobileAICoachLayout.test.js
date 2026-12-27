import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

const coach = source('src/pages/AICoach.jsx');
const layout = source('src/Layout.jsx');
const globalStyles = source('src/index.css');

test('AI Coach has a distinct warm mobile layout with keyboard-safe structure', () => {
  const mobileStart = coach.indexOf('function MobileAICoach');
  const componentStart = coach.indexOf('export default function AICoach');
  const mobile = coach.slice(mobileStart, componentStart);

  assert.ok(mobileStart >= 0, 'mobile presentation must exist');
  assert.ok(componentStart > mobileStart, 'mobile presentation must be isolated from stateful logic');
  assert.match(coach, /import useMobileViewport from '@\/hooks\/useMobileViewport'/);
  assert.match(coach, /const isMobileViewport = useMobileViewport\(\)/);
  assert.match(coach, /if \(isMobileViewport\) \{[\s\S]*?<MobileAICoach/);
  assert.match(mobile, /data-ai-coach-variant="mobile"/);
  assert.match(mobile, /flex min-h-0 flex-col overflow-hidden bg-cream text-espresso/);
  assert.match(mobile, /height: 'calc\(100dvh - var\(--mobile-top-bar-height\) - var\(--mobile-bottom-nav-height\) - env\(safe-area-inset-top\) - env\(safe-area-inset-bottom\)\)'/);
  for (const inset of ['top', 'right', 'bottom', 'left']) {
    assert.match(mobile, new RegExp(`safe-area-inset-${inset}`));
  }
  assert.match(mobile, /min-h-0 flex-1 overflow-y-auto overscroll-contain/);
  assert.match(mobile, /flex-shrink-0 border-t[^"\n]*bg-cream\/95/);
  assert.doesNotMatch(mobile, /className="[^"]*(?:sticky|fixed)[^"]*"[^>]*>[\s\S]{0,300}<InputBar/);
  assert.match(mobile, /grid grid-cols-1 gap-3 sm:grid-cols-2/);
  assert.match(mobile, /min-h-14[^"\n]*rounded-\[1\.4rem\][^"\n]*bg-card/);
  assert.match(mobile, /from-terracotta\/25 to-gold\/25 blur-3xl/);
  assert.match(mobile, /bg-sage\/15/);
  assert.match(mobile, /role="log"/);
  assert.match(mobile, /aria-live="polite"/);
  assert.match(mobile, /max-h-\[calc\(100dvh-var\(--mobile-top-bar-height\)-var\(--mobile-bottom-nav-height\)-1rem-env\(safe-area-inset-top\)-env\(safe-area-inset-bottom\)\)\]/);
  assert.match(mobile, /role="region"/);
  assert.match(layout, /const isAICoach = currentPageName === 'AICoach'/);
  assert.match(layout, /!isAssessmentRunner && !isAICoach \? 'pb-\[calc\(var\(--mobile-bottom-nav-height\)\+env\(safe-area-inset-bottom\)\)\] md:pb-0'/);
  assert.match(layout, /isAICoach[\s\S]*?'overflow-x-clip pt-\[var\(--mobile-top-bar-height\)\]/);
  assert.match(layout, /<footer className="relative z-10 hidden[^"\n]*md:block"/);
  assert.match(globalStyles, /--mobile-top-bar-height:\s*72px/);
  assert.match(globalStyles, /--mobile-bottom-nav-height:\s*72px/);
});

test('AI Coach mobile controls remain touch friendly and accessible', () => {
  const inputBar = coach.slice(coach.indexOf('function InputBar'), coach.indexOf('function MobileAICoach'));
  const mobile = coach.slice(coach.indexOf('function MobileAICoach'), coach.indexOf('export default function AICoach'));

  assert.match(inputBar, /minHeight: mobile \? '44px' : '24px'/);
  assert.match(inputBar, /max-h-\[120px\]/);
  assert.match(inputBar, /\[@media\(max-height:500px\)\]:max-h-\[72px\]/);
  assert.match(inputBar, /type="button"[\s\S]*?aria-label="Send message"/);
  assert.match(inputBar, /h-11 w-11/);
  assert.match(mobile, /aria-label="Open conversation history"/);
  assert.match(mobile, /aria-label="Start a new conversation"/);
  assert.match(mobile, /aria-expanded=\{historyOpen\}/);
  assert.match(mobile, /aria-expanded=\{profileMenuOpen\}/);
  assert.doesNotMatch(mobile, /aria-haspopup=/);
  assert.match(mobile, /setProfileMenuOpen\(false\);[\s\S]*?setHistoryOpen\(\(open\) => !open\)/);
  assert.match(mobile, /setHistoryOpen\(false\);[\s\S]*?setProfileMenuOpen\(\(open\) => !open\)/);
  assert.match(mobile, /aria-label="Close conversation history"/);
  assert.match(mobile, /aria-label="Close personality result picker"/);
  assert.match(mobile, /inline-flex min-h-11[^"\n]*bg-card/);
  assert.match(mobile, /min-h-11[^"\n]*bg-espresso[^"\n]*text-cream/);
  assert.match(mobile, /min-h-11 w-full min-w-0/);
  assert.match(coach, /inline-flex min-h-11 items-center gap-1 text-xs text-espresso\/70/);
  assert.match(coach, /> Report received/);
  assert.match(coach, /min-h-11 rounded-xl px-3 py-2/);
  assert.match(mobile, /block truncate text-sm font-semibold text-espresso/);
  assert.match(coach, /\[overflow-wrap:anywhere\]/);
  assert.match(coach, /dark:text-red-300/);
  assert.match(mobile, /max-\[350px\]:sr-only/);
});

test('AI Coach keeps chat, storage, paywall, and AI integration logic shared', () => {
  for (const contract of [
    'const MAX_STORED_MESSAGES = 60',
    'const MAX_STORED_MESSAGE_LENGTH = 6000',
    'const MAX_BACKEND_MESSAGES = 12',
    'const MAX_BACKEND_MESSAGE_LENGTH = 4000',
    'const MAX_BACKEND_TOTAL_LENGTH = 16000',
    "const rows = await listMyConversations(50)",
    "consumeJustCompletedFramework()",
    "loadMyAccess(undefined, { expectation: 'ai' })",
    "loadCoachPreferences()",
  ]) {
    assert.ok(coach.includes(contract), `missing shared behavior contract: ${contract}`);
  }

  const sendStart = coach.indexOf('const send = async (text) =>');
  const sendEnd = coach.indexOf('const handleKeyDown =', sendStart);
  const send = coach.slice(sendStart, sendEnd);
  const userSave = send.indexOf('await updateConversation(activeSession.id');
  const replyCall = send.indexOf('await callAiCoachReply(');
  const assistantSave = send.lastIndexOf('await updateConversation(activeSession.id');
  assert.ok(userSave >= 0 && replyCall > userSave && assistantSave > replyCall,
    'user save, AI reply, and assistant save ordering must remain unchanged');
  assert.match(send, /contextText: activeSession\.context_text \|\| ''/);
  assert.match(send, /memoryText: activeSession\.memory_text \|\| ''/);
  assert.match(send, /const retiredActiveSession = Boolean\(activeSession\.framework && !isCurrentFramework\(activeSession\.framework\)\)/);
  assert.match(send, /const backendFramework = activeSession\.framework && isCurrentFramework\(activeSession\.framework\)/);
  assert.match(send, /framework: backendFramework/);
  assert.match(send, /const backendHistory = retiredActiveSession/);
  assert.match(send, /messages: messagesForBackend\(backendHistory\)/);
  assert.match(send, /preferences: loadCoachPreferences\(\)/);
  assert.doesNotMatch(send, /base44\.functions\.invoke\('aiCoach'/, 'reply mode must no longer call the Base44 aiCoach function');
  assert.match(coach, /if \(e\.key === 'Enter' && !e\.shiftKey\) \{ e\.preventDefault\(\); send\(\); \}/);
  assert.match(coach, /<PaywallGate hasPaid=\{hasPaid\} loading=\{false\} user=\{user\} featureName="AI Coach" plan="allaccess" fillHeight>/);
  assert.match(coach, /<ReactMarkdown>\{msg\.content\}<\/ReactMarkdown>/);
  assert.match(coach, /source: 'coach',\s*sessionId,\s*messageId: msg\.id,\s*category,/);
  assert.match(coach, /\}, \[messages, loading, isMobileViewport\]\);/);
});

test('AI Coach retains the original desktop composition and styling', () => {
  const desktopStart = coach.indexOf('data-ai-coach-variant="desktop"');
  const desktop = coach.slice(desktopStart);

  assert.ok(desktopStart >= 0, 'desktop variant marker must exist');
  assert.match(desktop, /height: 'calc\(100dvh - 72px\)'/);
  assert.match(desktop, /<AuthScene \/>/);
  assert.match(desktop, /Unified toolbar/);
  assert.match(desktop, /w-full max-w-3xl space-y-3/);
  assert.match(desktop, /className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2\.5"/);
  assert.match(desktop, /<Message key=\{msg\.id \|\| `\$\{msg\.role\}-\$\{i\}`\} msg=\{msg\} sessionId=\{conversation\?\.id\} \/>/);
  assert.match(desktop, /\{loading && <TypingIndicator \/>\}/);
  assert.match(desktop, /className="relative z-10 flex-shrink-0 px-4 pb-5 pt-2"/);
  assert.match(desktop, /relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain/);
  const desktopComponent = coach.slice(coach.indexOf('function DesktopAICoach'), coach.indexOf('export default function AICoach'));
  assert.doesNotMatch(desktopComponent, /<MobileAICoach/);
});
