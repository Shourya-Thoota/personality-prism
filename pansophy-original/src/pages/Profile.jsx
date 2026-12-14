import React, { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Star, BarChart2, Plus, Trash2, ArrowRight, BookOpen, ClipboardList, BarChart3, Notebook } from "lucide-react";
import BigFiveProfileSection from "@/components/profile/BigFiveProfileSection";
import { Button } from "@/components/ui/button";
import { readSavedTypesFirebase, saveTypesFirebase } from "@/lib/profileTypes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const systemMeta = {
  mbti: {
    label: "Four Preferences",
    icon: Brain,
    color: "terracotta",
    gradient: "from-terracotta to-terracotta/80",
    bg: "from-terracotta/10 to-terracotta/10",
    border: "border-terracotta/20",
    detailPage: "TypeDetail",
    paramKey: "type",
    placeholder: "e.g. INTJ, ENFP",
    options: ["INTJ","INTP","ENTJ","ENTP","INFJ","INFP","ENFJ","ENFP","ISTJ","ISFJ","ESTJ","ESFJ","ISTP","ISFP","ESTP","ESFP"],
  },
  enneagram: {
    label: "Nine Patterns",
    icon: Star,
    color: "gold",
    gradient: "from-gold to-gold/80",
    bg: "from-gold/10 to-gold/10",
    border: "border-gold/30",
    detailPage: "EnneagramTypeDetail",
    paramKey: "type",
    placeholder: "e.g. 1, 2, 3",
    options: ["1","2","3","4","5","6","7","8","9"],
  },
  bigfive: {
    label: "Big Five",
    icon: BarChart2,
    color: "sage",
    gradient: "from-sage to-sage/80",
    bg: "from-sage/10 to-sage/10",
    border: "border-sage/30",
    detailPage: "BigFiveTraitDetail",
    paramKey: "trait",
    placeholder: "e.g. O, C, E, A, N",
    options: ["O","C","E","A","N"],
  },
};

const enneagramNames = {
  "1": "The Reformer", "2": "The Helper", "3": "The Achiever",
  "4": "The Individualist", "5": "The Investigator", "6": "The Loyalist",
  "7": "The Enthusiast", "8": "The Challenger", "9": "The Peacemaker",
};

const bigFiveNames = {
  O: "Openness", C: "Conscientiousness", E: "Extraversion", A: "Agreeableness", N: "Neuroticism",
};

function getTypeLabel(system, value) {
  if (system === 'enneagram') return `Type ${value} – ${enneagramNames[value] || ''}`;
  if (system === 'bigfive') return `${bigFiveNames[value] || value}`;
  return value;
}

function AddTypeModal({ system, onAdd, onClose }) {
  const meta = systemMeta[system];
  const [selected, setSelected] = useState('');

  const handleAdd = () => {
    if (selected) { onAdd(system, selected); onClose(); }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-sm rounded-2xl border-border bg-card p-6 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-semibold text-espresso">Save {meta.label} Type</DialogTitle>
          <DialogDescription className="text-sm text-espresso/60">Select your identified type to add to your profile.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2 py-2">
          {meta.options.map(opt => (
            <button
              key={opt}
              type="button"
              onClick={() => setSelected(opt)}
              aria-pressed={selected === opt}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                selected === opt
                  ? `bg-gradient-to-r ${meta.gradient} text-cream border-transparent shadow-md`
                  : 'border-border text-espresso/70 hover:border-terracotta/40'
              }`}
            >
              {system === 'enneagram' ? `Type ${opt}` : opt}
            </button>
          ))}
        </div>
        <DialogFooter className="grid grid-cols-2 gap-3 sm:space-x-0">
          <Button variant="outline" className="flex-1 border-border text-espresso/70" onClick={onClose}>Cancel</Button>
          <Button className={`flex-1 bg-gradient-to-r ${meta.gradient} text-cream border-0`} onClick={handleAdd} disabled={!selected}>
            Save Type
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SystemSection({ system, saved, onAdd, onRemove }) {
  const meta = systemMeta[system];
  const Icon = meta.icon;
  const savedForSystem = saved.filter(s => s.system === system);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-3xl bg-gradient-to-br ${meta.bg} border ${meta.border} p-6`}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center shadow-md`}>
            <Icon className="w-5 h-5 text-cream" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-espresso">{meta.label}</h2>
            <p className="text-xs text-espresso/50">{savedForSystem.length} saved</p>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="gap-1 text-xs border-border text-espresso/70 hover:bg-terracotta/10 hover:text-terracotta"
          onClick={() => onAdd(system)}
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </Button>
      </div>

      {savedForSystem.length === 0 ? (
        <div className="text-center py-6 text-espresso/40 text-sm">
          No types saved yet. Add your identified type!
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {savedForSystem.map(entry => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="group flex items-center justify-between gap-2 rounded-xl bg-card/70 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`font-bold text-lg bg-gradient-to-r ${meta.gradient} bg-clip-text text-transparent`}>
                    {entry.value}
                  </span>
                  <span className="min-w-0 truncate text-sm text-espresso/70">{getTypeLabel(system, entry.value)}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2 opacity-100 transition-opacity md:gap-1 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                  <Button asChild size="icon" variant="ghost" className="h-11 w-11 md:h-7 md:w-7">
                    <Link
                      to={createPageUrl(`${meta.detailPage}?${meta.paramKey}=${entry.value}`)}
                      aria-label={`Open ${getTypeLabel(system, entry.value)}`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-espresso/50" />
                    </Link>
                  </Button>
                  <Button size="icon" variant="ghost" aria-label={`Remove ${getTypeLabel(system, entry.value)}`} className="h-11 w-11 md:h-7 md:w-7" onClick={() => onRemove(entry.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-border/40">
        <Link
          to={createPageUrl(system === 'mbti' ? 'Types' : system === 'enneagram' ? 'EnneagramTypes' : 'BigFiveTypes')}
          className={`inline-flex min-h-11 items-center gap-1 bg-gradient-to-r text-sm font-semibold text-transparent bg-clip-text md:min-h-0 md:text-xs ${meta.gradient}`}
        >
          Explore all {meta.label} types <ArrowRight className="w-3 h-3" style={{ color: system === 'mbti' ? '#C0573B' : system === 'enneagram' ? '#C9A24B' : '#7F8B6A' }} />
        </Link>
      </div>
    </motion.div>
  );
}

export default function Profile() {
  const [saved, setSaved] = useState([]);
  const [addingFor, setAddingFor] = useState(null);
  const [saveError, setSaveError] = useState('');

  useEffect(() => { document.title = 'My Profile | Personality Prism'; }, []);

  useEffect(() => {
    // Reads go straight to Firestore (userProfiles/{uid}) — the security
    // rules and the onCreate trigger that seeds this doc are already
    // deployed, so this succeeds today even though the write path below
    // doesn't yet (see src/lib/profileTypes.js).
    const load = async () => {
      try {
        setSaved(await readSavedTypesFirebase());
      } catch (e) {
        setSaveError('Your saved profile types could not be loaded. Please refresh and try again.');
      }
    };
    load();
  }, []);

  const persist = async (data) => {
    const previous = saved;
    setSaved(data);
    setSaveError('');
    try {
      // PUT /api/profile/types sanitizes the list on the server. If the save
      // fails, roll the optimistic update back and show a message.
      const response = await saveTypesFirebase({ saved_types: data });
      setSaved(response?.saved_types || data);
    } catch (e) {
      setSaved(previous);
      setSaveError('That profile change was not saved. Please try again.');
    }
  };

  const handleAdd = (system, value) => {
    const already = saved.some(s => s.system === system && s.value === value);
    if (!already) {
      persist([...saved, { id: Date.now(), system, value }]);
    }
  };

  const handleRemove = (id) => {
    persist(saved.filter(s => s.id !== id));
  };

  const hasAnySaved = saved.length > 0;

  return (
    <div className="min-h-screen bg-cream py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso mb-2">My Profile</h1>
          <p className="text-espresso/60">Save your identified personality types for quick reference across all systems.</p>
        </motion.div>

        {saveError && <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{saveError}</p>}

        {!hasAnySaved && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-2xl p-8 text-center border border-border"
            style={{ background: '#F5EFE3', borderRadius: 16 }}
          >
            <div className="text-4xl mb-4">🧠</div>
            <h3 className="font-heading text-lg font-semibold text-espresso mb-2">Your personality profile is empty</h3>
            <p className="text-sm text-espresso/60 mb-5">Take your first test to start building your profile. It takes about 10 minutes.</p>
            <Link to={createPageUrl('Test')}>
              <Button className="bg-terracotta hover:bg-terracotta/90 text-cream rounded-full px-6">
                Take the Four Preferences Test <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </motion.div>
        )}

        <div className="grid gap-6">
          {['mbti', 'enneagram'].map((system, i) => (
            <motion.div key={system} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <SystemSection
                system={system}
                saved={saved}
                onAdd={setAddingFor}
                onRemove={handleRemove}
              />
            </motion.div>
          ))}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
            <BigFiveProfileSection />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8"
        >
          <Link
            to={createPageUrl('MyTypes')}
            data-card-link
            className="group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 rounded-3xl border border-terracotta/20 bg-gradient-to-br from-card to-terracotta/5 p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-terracotta/35 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-terracotta text-cream flex items-center justify-center shadow-md flex-shrink-0">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <p className="font-heading text-xl font-semibold text-espresso">See your types from the other tests</p>
                <p className="mt-1 text-sm leading-relaxed text-espresso/55">Open one fresh view of your latest results across your Personality Prism assessments.</p>
              </div>
            </div>
            <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-terracotta px-5 text-sm font-semibold text-cream transition-colors group-hover:bg-terracotta/90">
              View all my profiles <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.22 }}
          className="mt-8 mb-4"
        >
          <Link to="/CompareScores" data-card-link>
            <div className="flex items-center justify-between bg-card border border-border rounded-2xl px-5 py-4 shadow-sm hover:shadow-md transition-all group cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sage to-sage/80 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-cream" />
                </div>
                <div>
                  <p className="font-semibold text-espresso">Score Comparison</p>
                  <p className="text-xs text-espresso/40">See all your assessment scores side by side</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-espresso/40 group-hover:text-sage transition" />
            </div>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-4 mb-4"
        >
          <Link to={createPageUrl("TestHistory")} data-card-link>
            <div className="flex items-center justify-between bg-card border border-border rounded-2xl px-5 py-4 shadow-sm hover:shadow-md transition-all group cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-terracotta to-terracotta/80 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-cream" />
                </div>
                <div>
                  <p className="font-semibold text-espresso">Test History</p>
                  <p className="text-xs text-espresso/40">View all your past results</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-espresso/40 group-hover:text-terracotta transition" />
            </div>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.27 }}
          className="mt-4 mb-4"
        >
          <Link to="/Journal" data-card-link>
            <div className="flex items-center justify-between bg-card border border-border rounded-2xl px-5 py-4 shadow-sm hover:shadow-md transition-all group cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sage to-sage/80 flex items-center justify-center">
                  <Notebook className="w-5 h-5 text-cream" />
                </div>
                <div>
                  <p className="font-semibold text-espresso">Journal</p>
                  <p className="text-xs text-espresso/40">Reflect, grow, and track your journey</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-espresso/40 group-hover:text-sage transition" />
            </div>
          </Link>
        </motion.div>

      <AnimatePresence>
        {addingFor && (
          <AddTypeModal system={addingFor} onAdd={handleAdd} onClose={() => setAddingFor(null)} />
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
