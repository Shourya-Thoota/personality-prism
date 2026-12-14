import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CalendarDays, Check, CirclePause, Loader2, Pencil, Plus, Save, Target, Trash2 } from 'lucide-react';
import { api } from '@/lib/apiClient';
import { mapGoal, goalPayload } from '@/lib/apiMappers';
import FeaturePageHeader from '@/components/insights/FeaturePageHeader';
import EditGoalDialog from '@/components/goals/EditGoalDialog';
import DeleteGoalConfirmDialog from '@/components/goals/DeleteGoalConfirmDialog';
import { createPageUrl } from '@/utils';
import { calculateGoalCompletion } from '@/utils/featureData';
import { createGoalWriteQueue } from '@/utils/goalWriteQueue';

// Goals live behind /api/goals. Rows are mapped back to the snake_case shape
// this page already renders.
async function listDevelopmentGoals(limit = 50) {
  const data = await api.get('/goals');
  return (data?.goals ?? []).map(mapGoal).slice(0, limit);
}

// A blank date input must clear the date, not send an invalid empty string.
function goalBody(payload = {}) {
  const targetDate = payload.targetDate ?? payload.target_date;
  return goalPayload({ ...payload, targetDate: targetDate || null, target_date: targetDate || null });
}

async function createDevelopmentGoal(_userId, payload = {}) {
  const data = await api.post('/goals', goalBody(payload));
  return mapGoal(data?.goal);
}

async function updateDevelopmentGoal(id, payload = {}) {
  await api.patch(`/goals/${id}`, goalBody(payload));
  return true;
}

const EMPTY_GOAL = { title: '', category: 'communication', next_step: '', target_date: '', progress: 0, status: 'active', last_reflection: '' };
const CATEGORIES = ['communication', 'career', 'relationships', 'wellbeing', 'leadership', 'other'];
const goalWriteQueue = createGoalWriteQueue({
  update: (id, payload) => updateDevelopmentGoal(id, payload),
});

export default function DevelopmentGoals() {
  const [goals, setGoals] = useState([]);
  const [draft, setDraft] = useState(EMPTY_GOAL);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [pendingDeleteGoal, setPendingDeleteGoal] = useState(null);
  const [editingGoal, setEditingGoal] = useState(null);
  const [syncState, setSyncState] = useState({});
  const creatingRef = useRef(false);
  const goalsHeadingRef = useRef(null);
  const queue = goalWriteQueue;
  useEffect(() => queue.subscribe((id, status) => {
    setSyncState((prev) => {
      if (status === undefined) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: status };
    });
  }), [queue]);

  const load = useCallback(async () => {
    try { setGoals(await listDevelopmentGoals(50)); setError(''); }
    catch { setError('Your goals could not be loaded. Please refresh and try again.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { document.title = 'Development Goals | Personality Prism'; load(); }, [load]);

  const completion = useMemo(() => calculateGoalCompletion(goals), [goals]);

  const createGoal = async (event) => {
    event.preventDefault();
    if (creatingRef.current) return;
    if (!draft.title.trim() || !draft.next_step.trim()) { setError('Add a clear goal and one next step.'); return; }
    creatingRef.current = true;
    setSaving(true);
    try {
      const created = await createDevelopmentGoal(undefined, { ...draft, title: draft.title.trim(), next_step: draft.next_step.trim() });
      setGoals((current) => [created, ...current]);
      setDraft(EMPTY_GOAL);
      setError('');
    } catch { setError('The goal was not saved. Please try again.'); }
    finally { setSaving(false); creatingRef.current = false; }
  };

  // Optimistic local update + serialized, retry-aware persistence for live
  // edits (progress, reflection, complete/pause). The queue guarantees the
  // newest desired value is never discarded by an older failed request, retries
  // with capped backoff, and surfaces a manual Retry once retries are exhausted.
  const updateGoal = (goal, changes) => {
    setGoals((current) => current.map((item) => item.id === goal.id ? { ...item, ...changes, updated_at: new Date().toISOString() } : item));
    queue.enqueue(goal.id, changes);
  };

  // Explicit edit-save is an observable action: it awaits persistence and only
  // resolves on success, so the dialog can stay open with an error on failure.
  const saveEdit = async (goal, changes) => {
    await queue.enqueueAndWait(goal.id, changes);
    setGoals((current) => current.map((item) => item.id === goal.id ? { ...item, ...changes, updated_at: new Date().toISOString() } : item));
    return true;
  };

  const handleGoalDeleted = (goalId) => {
    queue.discard(goalId);
    setGoals((current) => current.filter((item) => item.id !== goalId));
    setPendingDeleteGoal(null);
    setError('');
  };

  if (loading) return <div className="flex min-h-[70vh] items-center justify-center bg-cream"><Loader2 className="h-8 w-8 animate-spin text-terracotta" /><span className="sr-only">Loading goals</span></div>;

  return (
    <div className="min-h-screen bg-cream px-4 py-6 md:py-14"><main className="mx-auto max-w-6xl">
      <Link to={createPageUrl('AIHub')} className="mb-7 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-espresso/55 hover:text-terracotta"><ArrowLeft className="h-4 w-4" /> Back to AI Hub</Link>
      <FeaturePageHeader
        icon={Target}
        eyebrow="Development plan"
        title="Turn insight into visible progress."
        description="Choose a behavior, define the next action, and check in without turning personality into a fixed identity."
        aside={<div className="rounded-2xl border border-border bg-cream/70 px-5 py-4"><p className="text-xs font-bold uppercase tracking-[0.14em] text-espresso/45">Overall progress</p><p className="mt-1 text-3xl font-bold text-terracotta">{completion}%</p></div>}
      />

      {error && <p role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">{error}</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(300px,.75fr)_minmax(0,1.35fr)]">
        <form onSubmit={createGoal} className="h-fit min-w-0 rounded-3xl border border-border bg-card p-6 shadow-sm lg:sticky lg:top-24"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-terracotta/10 text-terracotta"><Plus className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-terracotta">New focus</p><h2 className="font-heading text-xl font-semibold text-espresso">Create a practical goal</h2></div></div><div className="mt-5 space-y-4"><label className="block"><span className="text-xs font-bold text-espresso/65">What do you want to practice?</span><input aria-label="What you want to practice" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} maxLength={120} placeholder="Speak up earlier in meetings" className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-cream px-3 text-sm text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15" /></label><label className="block"><span className="text-xs font-bold text-espresso/65">Category</span><select aria-label="Goal category" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-cream px-3 text-sm capitalize text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15">{CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></label><label className="block"><span className="text-xs font-bold text-espresso/65">Next observable step</span><textarea value={draft.next_step} onChange={(event) => setDraft({ ...draft, next_step: event.target.value })} maxLength={300} rows={3} placeholder="Share one prepared point in Monday’s team meeting" className="mt-1.5 w-full resize-none rounded-xl border border-border bg-cream p-3 text-sm text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15" /></label><label className="block"><span className="text-xs font-bold text-espresso/65">Target date (optional)</span><input type="date" aria-label="Target date (optional)" value={draft.target_date} onChange={(event) => setDraft({ ...draft, target_date: event.target.value })} className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-cream px-3 text-sm text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15" /></label></div><button type="submit" disabled={saving} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-terracotta px-5 text-sm font-bold text-cream disabled:opacity-50">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add goal</button></form>

        <section ref={goalsHeadingRef} tabIndex={-1} className="min-w-0 focus:outline-none"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-espresso/70 md:text-sage">Your plan</p><h2 className="mt-1 font-heading text-2xl font-semibold text-espresso">{goals.length ? `${goals.length} saved goal${goals.length === 1 ? '' : 's'}` : 'Start with one behavior'}</h2></div></div>{!goals.length ? <div className="rounded-3xl border border-dashed border-espresso/20 bg-card/60 p-10 text-center"><Target className="mx-auto h-10 w-10 text-espresso/25" /><p className="mt-4 text-base font-semibold text-espresso md:text-sm">No goals yet</p><p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-espresso/70 md:text-xs md:text-espresso/50">A small, observable action is more useful than a broad promise to “be better.”</p></div> : <div className="space-y-4">{goals.map((goal, index) => <motion.article key={goal.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className={`rounded-3xl border bg-card p-5 shadow-sm sm:p-6 ${goal.status === 'completed' ? 'border-sage/30' : 'border-border'}`}><div className="flex items-start justify-between gap-4"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-cream px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-espresso/70 md:text-[10px] md:text-espresso/50">{goal.category}</span>{goal.target_date && <span className="inline-flex items-center gap-1 text-sm text-espresso/70 md:text-xs md:text-espresso/45"><CalendarDays className="h-3.5 w-3.5" /> {new Date(`${goal.target_date}T00:00:00`).toLocaleDateString()}</span>}</div><h3 className="mt-3 font-heading text-xl font-semibold text-espresso">{goal.title}</h3><p className="mt-2 text-base leading-relaxed text-espresso/75 md:text-sm md:text-espresso/60"><strong>Next:</strong> {goal.next_step}</p></div><button type="button" onClick={() => setEditingGoal(goal)} aria-label={`Edit ${goal.title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-espresso/70 hover:bg-terracotta/10 hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta md:h-10 md:w-10 md:text-espresso/40"><Pencil className="h-4 w-4" /></button>
<button type="button" onClick={() => setPendingDeleteGoal(goal)} aria-label={`Delete ${goal.title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-espresso/70 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta md:h-10 md:w-10 md:text-espresso/30"><Trash2 className="h-4 w-4" /></button></div><div className="mt-5"><div className="mb-2 flex items-center justify-between"><label htmlFor={`progress-${goal.id}`} className="text-sm font-bold text-espresso/70 md:text-xs md:text-espresso/55">Progress</label><span className="text-sm font-bold text-espresso/75 md:text-terracotta">{goal.progress || 0}%</span></div><input id={`progress-${goal.id}`} type="range" min="0" max="100" step="10" value={goal.progress || 0} onChange={(event) => updateGoal(goal, { progress: Number(event.target.value), status: Number(event.target.value) === 100 ? 'completed' : goal.status === 'completed' ? 'active' : goal.status })} className="w-full accent-terracotta" />{syncState[goal.id] === 'saving' && <p aria-live="polite" className="mt-1 text-xs text-espresso/55">Saving…</p>}{syncState[goal.id] === 'retrying' && <p aria-live="polite" className="mt-1 text-xs text-espresso/55">Retrying…</p>}{syncState[goal.id] === 'saved' && <p aria-live="polite" className="mt-1 text-xs text-sage">Saved</p>}{syncState[goal.id] === 'error' && <p aria-live="polite" className="mt-1 flex items-center gap-2 text-xs text-red-600">Not synced. <button type="button" onClick={() => queue.retry(goal.id)} className="font-bold underline">Retry</button></p>}</div><label className="mt-4 block"><span className="text-sm font-bold text-espresso/70 md:text-xs md:text-espresso/55">Latest reflection</span><textarea key={`reflection-${goal.id}-${goal.last_reflection || ''}`} defaultValue={goal.last_reflection || ''} onBlur={(event) => { if (event.target.value !== (goal.last_reflection || '')) updateGoal(goal, { last_reflection: event.target.value.slice(0, 500) }); }} maxLength={500} rows={2} placeholder="What worked? What will you adjust?" className="mt-1.5 w-full resize-none rounded-xl border border-border bg-cream/70 p-3 text-base text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15 md:text-sm" /></label><div className="mt-4 flex flex-wrap items-center gap-2"><button type="button" onClick={() => updateGoal(goal, { status: goal.status === 'completed' ? 'active' : 'completed', progress: goal.status === 'completed' ? Math.min(goal.progress || 0, 90) : 100 })} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold md:min-h-10 md:text-xs ${goal.status === 'completed' ? 'bg-sage/15 text-espresso/75 md:text-sage' : 'bg-espresso text-cream'}`}>{goal.status === 'completed' ? <><Check className="h-4 w-4" /> Completed</> : <><Save className="h-4 w-4" /> Mark complete</>}</button><button type="button" onClick={() => updateGoal(goal, { status: goal.status === 'paused' ? 'active' : 'paused' })} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-bold text-espresso/70 md:min-h-10 md:text-xs md:text-espresso/55"><CirclePause className="h-4 w-4" /> {goal.status === 'paused' ? 'Resume' : 'Pause'}</button></div></motion.article>)}</div>}</section>
      </div>
      <EditGoalDialog goal={editingGoal} open={!!editingGoal} onOpenChange={(n) => { if (!n) setEditingGoal(null); }} onSave={saveEdit} />
      <DeleteGoalConfirmDialog
        goal={pendingDeleteGoal}
        open={!!pendingDeleteGoal}
        onOpenChange={(nextOpen) => { if (!nextOpen) setPendingDeleteGoal(null); }}
        onDeleted={handleGoalDeleted}
        returnFocusRef={goalsHeadingRef}
      />
    </main></div>
  );
}
