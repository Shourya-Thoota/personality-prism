import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, BriefcaseBusiness, Check, ClipboardCopy, Compass,
  Download, Flag, Layers3, Lightbulb, Loader2, MessageCircleHeart, RefreshCw, Sparkles, Trash2,
} from 'lucide-react';
import { api } from '@/lib/apiClient';
import { mapInsight } from '@/lib/apiMappers';
import FeaturePageHeader from '@/components/insights/FeaturePageHeader';
import PaywallGate from '@/components/PaywallGate';
import { copyText } from '@/utils/clipboard';
import { loadCoachPreferences } from '@/utils/coachPreferences';
import { loadMyAccess } from '@/utils/access';
import { useAuth } from '@/lib/AuthContext';
import { useDismissOnEscape } from '@/hooks/useDismissOnEscape';
import { isMobileApp } from '@/utils/mobileApp';

const DOWNLOAD_UNAVAILABLE_MESSAGE = "Downloading isn't supported in the app version yet. Use Copy plan instead, or use the website to download.";

const TOOLS = [
  {
    id: 'profile_synthesis',
    icon: Layers3,
    label: 'Deep Profile Review',
    description: 'Find agreements, tensions, and missing evidence across every completed framework.',
    prompt: 'Optional: name a question or area you want the review to emphasize.',
    optional: true,
  },
  {
    id: 'conversation_prep',
    icon: MessageCircleHeart,
    label: 'Conversation Prep',
    description: 'Plan a difficult conversation without scripting or manipulating the other person.',
    prompt: 'Describe the conversation, who it is with, what matters, and what you hope will be different afterward.',
  },
  {
    id: 'decision_mirror',
    icon: Compass,
    label: 'Decision Mirror',
    description: 'Expose likely blind spots and turn a complicated choice into a sound process.',
    prompt: 'Describe the decision, your realistic options, constraints, and what makes the choice difficult.',
  },
  {
    id: 'weekly_reset',
    icon: RefreshCw,
    label: 'Seven-Day Reset',
    description: 'Build one realistic week around your current energy, priority, and patterns.',
    prompt: 'Describe what feels off, what needs attention this week, and how much time or energy you actually have.',
  },
  {
    id: 'career_experiment',
    icon: BriefcaseBusiness,
    label: 'Career Experiment',
    description: 'Test a role, skill, or work environment before making an expensive leap.',
    prompt: 'Describe the role or direction you are considering, what attracts you, and what you are uncertain about.',
  },
];

const REPORT_REASONS = [
  ['unsafe', 'Unsafe or harmful'], ['offensive', 'Offensive'], ['inaccurate', 'Inaccurate'],
  ['privacy', 'Privacy concern'], ['other', 'Other'],
];

function insightAsText(insight) {
  return [
    insight.headline,
    insight.summary,
    ...(insight.sections || []).flatMap((section) => [`${section.title}:`, section.guidance]),
    'Next steps:',
    ...(insight.next_steps || []).map((step, index) => `${index + 1}. ${step}`),
    `Reflection: ${insight.reflection_question}`,
    `Keep in mind: ${insight.caution}`,
  ].filter(Boolean).join('\n\n');
}

function InsightResult({ insight, onDelete, onReport }) {
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState('');

  const handleCopy = async () => {
    await copyText(insightAsText(insight));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (isMobileApp()) { setDownloadNotice(DOWNLOAD_UNAVAILABLE_MESSAGE); return; }
    const blob = new Blob([insightAsText(insight)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(insight.headline || 'pansophy-plan').replace(/[^a-z0-9-]+/gi, '-').slice(0, 60)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const submitReport = async (category) => {
    const success = await onReport(insight, category);
    if (success) {
      setReported(true);
      setReportOpen(false);
    }
  };

  return (
    <article className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8" aria-labelledby={`insight-${insight.id}`}>
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Saved privately to your history</p>
          <h2 id={`insight-${insight.id}`} className="mt-2 font-heading text-3xl font-semibold text-espresso">{insight.headline}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-espresso/65">{insight.summary}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={handleCopy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-espresso/65 hover:border-terracotta/35 hover:text-terracotta">
            {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy plan'}
          </button>
          <button type="button" onClick={handleDownload} aria-label="Download plan as Markdown" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-espresso/65 hover:border-terracotta/35 hover:text-terracotta">
            <Download className="h-4 w-4" /> Export
          </button>
        </div>
      </div>

      {downloadNotice && (
        <p role="status" className="mt-3 rounded-xl border border-border bg-cream/60 px-4 py-3 text-sm text-espresso/70">
          {downloadNotice}
        </p>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {(insight.sections || []).map((section) => (
          <section key={`${insight.id}-${section.title}`} className="rounded-2xl border border-border bg-cream/55 p-5">
            <h3 className="font-heading text-lg font-semibold text-espresso">{section.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-espresso/65">{section.guidance}</p>
          </section>
        ))}
      </div>

      <section className="mt-5 rounded-2xl bg-espresso p-5 text-cream">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-cream/60">Next steps</h3>
        <ol className="mt-3 space-y-3">
          {(insight.next_steps || []).map((step, index) => (
            <li key={`${insight.id}-step-${index}`} className="flex gap-3 text-sm leading-relaxed">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-terracotta text-xs font-bold text-cream">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-sage/25 bg-sage/10 p-5"><p className="text-xs font-bold uppercase tracking-[0.14em] text-sage">Reflection question</p><p className="mt-2 text-sm leading-relaxed text-espresso/70">{insight.reflection_question}</p></div>
        <div className="rounded-2xl border border-gold/25 bg-gold/10 p-5"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-espresso/60"><AlertTriangle className="h-4 w-4 text-gold" /> Keep in mind</p><p className="mt-2 text-sm leading-relaxed text-espresso/65">{insight.caution}</p></div>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-5">
        <button type="button" onClick={() => setReportOpen((open) => !open)} disabled={reported} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold text-espresso/50 hover:bg-terracotta/10 hover:text-terracotta disabled:text-sage">
          {reported ? <Check className="h-4 w-4" /> : <Flag className="h-4 w-4" />} {reported ? 'Reported' : 'Report response'}
        </button>
        {reportOpen && (
          <div className="absolute bottom-14 right-16 z-20 w-56 rounded-2xl border border-border bg-card p-2 shadow-xl">
            <p className="px-3 py-2 text-xs font-semibold text-espresso/55">Why are you reporting this?</p>
            {REPORT_REASONS.map(([value, label]) => <button key={value} type="button" onClick={() => submitReport(value)} className="min-h-10 w-full rounded-xl px-3 text-left text-xs text-espresso/70 hover:bg-terracotta/10">{label}</button>)}
          </div>
        )}
        <button type="button" onClick={() => onDelete(insight)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Delete</button>
      </div>
    </article>
  );
}

export default function AIActionStudio() {
  const { user: authUser, isLoadingAuth } = useAuth();
  const [user, setUser] = useState(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [activeTool, setActiveTool] = useState(TOOLS[0].id);
  const [situation, setSituation] = useState('');
  const [insights, setInsights] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  useDismissOnEscape(Boolean(pendingDelete), () => setPendingDelete(null));

  const tool = TOOLS.find((item) => item.id === activeTool) || TOOLS[0];
  const ActiveToolIcon = tool.icon;
  const selected = useMemo(() => insights.find((item) => item.id === selectedId) || insights[0] || null, [insights, selectedId]);

  useEffect(() => {
    document.title = 'AI Action Studio | Personality Prism';
    // Access rights are computed by the server from the subscriptions table.
    // The entitlement call is guarded so a network failure cannot abort the
    // whole init without ever unlocking the page.
    if (isLoadingAuth) return;
    (async () => {
      try {
        setUser(authUser);
        if (!authUser) { setInitializing(false); return; }
        const access = await loadMyAccess(undefined, { expectation: 'ai' }).catch(() => null);
        setHasAccess(Boolean(access?.hasAIAccess || access?.admin));
        let saved = [];
        try {
          const data = await api.get('/ai/insights');
          saved = (data?.insights ?? []).map(mapInsight).slice(0, 20);
        } catch {
          // The studio still works when saved history cannot load.
        }
        setInsights(saved);
        setSelectedId(saved[0]?.id || null);
      } finally {
        setInitializing(false);
      }
    })();
  }, [isLoadingAuth]);

  const generate = async () => {
    const text = situation.trim();
    if ((!tool.optional && text.length < 20) || generating) return;
    setGenerating(true);
    setError('');
    try {
      const data = await api.post('/ai/action-studio', {
        mode: activeTool,
        situation: text,
        preferences: loadCoachPreferences(),
      });
      const insight = mapInsight(data?.insight);
      if (!insight?.id) throw new Error('No saved insight returned');
      setInsights((current) => [insight, ...current.filter((item) => item.id !== insight.id)]);
      setSelectedId(insight.id);
      setSituation('');
    } catch (requestError) {
      if (requestError?.code === 'all_access_required') setHasAccess(false);
      setError(requestError?.message || 'The studio could not create your plan. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const deleteInsight = async () => {
    if (!pendingDelete) return;
    try {
      await api.delete(`/ai/insights/${pendingDelete.id}`);
      const next = insights.filter((item) => item.id !== pendingDelete.id);
      setInsights(next);
      if (selectedId === pendingDelete.id) setSelectedId(next[0]?.id || null);
      setPendingDelete(null);
    } catch {
      setError('That saved plan could not be deleted. Please try again.');
    }
  };

  const reportInsight = async (insight, category) => {
    try {
      await api.post('/ai/report', { source: 'studio', insightId: insight.id, category });
      return true;
    } catch {
      setError('The response could not be reported. Please try again.');
      return false;
    }
  };

  if (initializing) return <div className="flex min-h-[70vh] items-center justify-center bg-cream"><Loader2 className="h-8 w-8 animate-spin text-terracotta" /><span className="sr-only">Loading AI Action Studio</span></div>;

  return (
    <div className="min-h-screen bg-cream px-4 py-6 md:py-14">
      <main className="mx-auto max-w-6xl">
        <Link to="/AIHub" className="mb-7 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-espresso/55 hover:text-terracotta"><ArrowLeft className="h-4 w-4" /> Back to AI Hub</Link>
        <FeaturePageHeader icon={Sparkles} eyebrow="AI Action Studio" title="Turn self-knowledge into your next move." description="Four focused tools use your completed assessments as context, then turn a real situation into a private, practical plan." aside={<Link to="/Settings" className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-5 text-sm font-bold text-espresso/65 hover:border-terracotta/35 hover:text-terracotta">Personalize my coach</Link>} />

        <PaywallGate hasPaid={hasAccess} loading={false} user={user} featureName="AI Action Studio" plan="allaccess">
          <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-label="AI Action Studio tools">
            {TOOLS.map((item) => {
              const Icon = item.icon;
              const active = activeTool === item.id;
              return <button key={item.id} type="button" aria-pressed={active} onClick={() => setActiveTool(item.id)} className={`min-h-40 rounded-3xl border p-5 text-left shadow-sm transition ${active ? 'border-espresso bg-espresso text-cream md:border-terracotta md:bg-terracotta' : 'border-border bg-card hover:-translate-y-0.5 hover:border-terracotta/30'}`}><Icon className={`h-6 w-6 ${active ? 'text-gold md:text-cream' : 'text-terracotta'}`} /><strong className={`mt-4 block font-heading text-lg ${active ? 'text-cream' : 'text-espresso'}`}>{item.label}</strong><span className={`mt-2 block text-base leading-relaxed md:text-xs ${active ? 'text-cream/80 md:text-cream/75' : 'text-espresso/75 md:text-espresso/55'}`}>{item.description}</span></button>;
            })}
          </section>

          <section className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8" aria-labelledby="studio-input-heading">
            <div className="flex items-start gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-terracotta/10 text-terracotta"><ActiveToolIcon className="h-6 w-6" /></span><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">{tool.label}</p><h2 id="studio-input-heading" className="mt-1 font-heading text-2xl font-semibold text-espresso">What are you working through?</h2></div></div>
            <label htmlFor="studio-situation" className="sr-only">{tool.optional ? 'Optional focus for your profile review' : 'Describe your situation'}</label>
            <textarea id="studio-situation" value={situation} onChange={(event) => setSituation(event.target.value)} maxLength={1800} rows={6} placeholder={tool.prompt} className="mt-5 w-full resize-y rounded-2xl border border-border bg-cream/60 p-4 text-base leading-relaxed text-espresso placeholder:text-espresso/70 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/15 md:text-sm md:placeholder:text-espresso/35" />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-espresso/45">{situation.length}/1,800 · {tool.optional ? 'Extra focus is optional for this review.' : 'Avoid names or sensitive details you do not need the Coach to process.'}</p><button type="button" onClick={generate} disabled={(!tool.optional && situation.trim().length < 20) || generating} className="inline-flex min-h-11 min-w-44 items-center justify-center gap-2 rounded-full bg-terracotta px-5 text-sm font-bold text-cream hover:bg-terracotta/90 disabled:cursor-not-allowed disabled:opacity-40">{generating ? <><Loader2 className="h-4 w-4 animate-spin" /> Building your plan</> : <><Lightbulb className="h-4 w-4" /> {tool.optional ? 'Create profile review' : 'Create action plan'}</>}</button></div>
            {error && <p role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          </section>

          {insights.length > 0 && <section className="mt-6" aria-labelledby="history-heading"><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-espresso/70 md:text-terracotta">Private history</p><h2 id="history-heading" className="mt-1 font-heading text-2xl font-semibold text-espresso">Saved action plans</h2></div><div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 md:flex md:w-auto md:max-w-full md:overflow-x-auto md:pb-1">{insights.slice(0, 8).map((insight) => <button key={insight.id} type="button" onClick={() => setSelectedId(insight.id)} className={`min-h-11 w-full whitespace-normal rounded-2xl border px-4 text-sm font-semibold md:min-h-10 md:w-auto md:max-w-52 md:shrink-0 md:truncate md:rounded-full md:text-xs ${selected?.id === insight.id ? 'border-espresso bg-espresso text-cream' : 'border-border bg-card text-espresso/70 hover:border-terracotta/30 md:text-espresso/60'}`}>{insight.headline}</button>)}</div></div>{selected && <InsightResult insight={selected} onDelete={setPendingDelete} onReport={reportInsight} />}</section>}
        </PaywallGate>
      </main>

      {pendingDelete && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-insight-title"><div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl"><Trash2 className="h-8 w-8 text-red-600" /><h2 id="delete-insight-title" className="mt-4 font-heading text-2xl font-semibold text-espresso">Delete this saved plan?</h2><p className="mt-2 text-sm leading-relaxed text-espresso/60">This removes it from your private AI Action Studio history and cannot be undone.</p><div className="mt-6 flex gap-3"><button type="button" onClick={() => setPendingDelete(null)} className="min-h-11 flex-1 rounded-full border border-border text-sm font-semibold text-espresso/65">Keep plan</button><button type="button" onClick={deleteInsight} className="min-h-11 flex-1 rounded-full bg-red-600 text-sm font-bold text-white hover:bg-red-700">Delete plan</button></div></div></div>}
    </div>
  );
}
