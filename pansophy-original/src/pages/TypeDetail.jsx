import React, { useState, useEffect, useRef } from 'react';
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { personalityTypes, groupInfo } from "@/components/test/personalityData";
import { resolveProfileCode, profileDetailUrl, codeToName } from "@/utils/profileLookup";
import MethodologyDisclaimer from "@/components/MethodologyDisclaimer";
import { ArrowLeft, ArrowRight, Check, AlertCircle, Users, ChevronRight, Sparkles } from "lucide-react";

const FRAMEWORK_TITLE = 'Four Preferences Profile';

const SECTIONS = [
  { id: 'introduction',    label: 'Introduction' },
  { id: 'strengths',       label: 'Strengths & Weaknesses' },
  { id: 'relationships',   label: 'Romantic Relationships' },
  { id: 'friendships',     label: 'Friendships' },
  { id: 'careers',         label: 'Career Reflection' },
];

// Rich per-section text generated from personality data — uses the descriptive
// profile name throughout, never the internal four-letter data key.
function getSectionContent(type, group) {
  const n = type.name;
  const lower = (s) => (s || '').toLowerCase();
  return {
    introduction: {
      quote: { text: type.tagline, author: n },
      body: [
        `People with the ${n} profile — ${type.description}`,
        `As ${group.name}, ${n}s share core traits with ${group.description.toLowerCase()} They are guided by a deep internal compass that shapes how they focus their energy, gather information, make decisions, and organize their lives.`,
        `${n}s are one of sixteen self-reflection profiles built from four everyday preference pairs. This educational profile reflects patterns in your answers — not a clinical label.`,
      ],
    },
    strengths: {
      strengths: type.strengths,
      weaknesses: type.weaknesses,
      strengthsIntro: `${n}s bring a distinctive set of qualities to everything they do. These strengths are the engine behind their achievements, relationships, and personal growth.`,
      weaknessesIntro: `Like all profiles, ${n}s have blind spots. Awareness of these tendencies is the first step toward growth and more fulfilling relationships.`,
    },
    relationships: {
      body: [
        `Use the ${n} profile as a prompt to notice whether ${lower(type.strengths[0])} and ${lower(type.strengths[1])} describe how you show up in close relationships.`,
        `Consider how you prefer to show affection, recharge, communicate, and make room for a partner's different preferences.`,
        `The profile lists ${lower(type.weaknesses[0])} as a possible watch-out. Treat that as a question to explore, not a prediction about you or your relationship.`,
      ],
    },
    friendships: {
      body: [
        `Reflect on whether you prefer a few close friendships, a wider social circle, or a mix that changes with context. A profile code cannot determine that for you.`,
        `The ${n} description highlights ${lower(type.strengths[2])}. Think of a recent friendship where that quality did—or did not—feel accurate.`,
        `Use differences between profiles to start a conversation about needs and boundaries, not to decide who should be friends.`,
      ],
    },
    careers: {
      intro: `These role examples are prompts for reflection, not job-fit recommendations. Consider where qualities such as ${type.strengths.slice(0, 3).map(lower).join(', ')} matter to you, then weigh your skills, interests, values, opportunities, and experience.`,
      careers: type.careers,
      workStyle: `Ask which mix of clear goals, autonomy, collaboration, and structure helps you do your best work. Your answers may vary by task and environment.`,
      avoid: `Notice environments that drain you, while avoiding the assumption that a four-preference profile can predict performance or satisfaction.`,
    },
  };
}

export default function TypeDetail() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const typeCode = resolveProfileCode(params);
  const type = personalityTypes[typeCode];
  const [activeSection, setActiveSection] = useState('introduction');
  const sectionRefs = useRef({});

  useEffect(() => {
    if (type) document.title = `${type.name} — ${FRAMEWORK_TITLE} | Personality Prism`;
  }, [type]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    Object.values(sectionRefs.current).forEach(el => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [typeCode]);

  if (!typeCode || !type) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-espresso mb-4">Profile not found</h1>
          <Link to={createPageUrl("Types")} className="inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:font-normal md:text-terracotta">View All Profiles</Link>
        </div>
      </div>
    );
  }

  const group = groupInfo[type.group];
  const allTypes = Object.keys(personalityTypes);
  const currentIndex = allTypes.indexOf(typeCode);
  const prevType = currentIndex > 0 ? allTypes[currentIndex - 1] : null;
  const nextType = currentIndex < allTypes.length - 1 ? allTypes[currentIndex + 1] : null;
  const content = getSectionContent(type, group);

  const scrollToSection = (id) => {
    const el = sectionRefs.current[id];
    if (el) {
      const offset = 100;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: el.id === 'introduction' ? 0 : top, behavior: 'smooth' });
    }
    setActiveSection(id);
  };

  return (
    <div className="min-h-screen bg-cream">

      {/* Top hero banner */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #8a3a28 0%, #C0573B 40%, #6b3328 100%)' }}>
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none" style={{ background: '#C0573B' }} />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: '#C0573B' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Link to={createPageUrl("Types")} className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-cream/80 transition-colors hover:bg-cream/10 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-cream/50 md:hover:bg-transparent md:hover:text-cream/80">
            <ArrowLeft className="w-4 h-4" /> All Profiles
          </Link>
          <div className="flex items-center gap-5">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-cream shadow-lg flex-shrink-0 bg-terracotta"
            >
              <Sparkles className="w-7 h-7" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border border-cream/10 bg-cream/15 text-cream">{group.name}</span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-cream">{type.name}</h1>
              <p className="text-sm text-cream/50 mt-0.5">{FRAMEWORK_TITLE}</p>
            </div>
            <div className="ml-auto flex gap-2">
              {prevType && (
                <Link to={profileDetailUrl(prevType)} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-cream/60 bg-cream/10 hover:bg-cream/20 transition-colors">
                  <ArrowLeft className="w-3 h-3" /> {codeToName(prevType)}
                </Link>
              )}
              {nextType && (
                <Link to={profileDetailUrl(nextType)} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-cream/60 bg-cream/10 hover:bg-cream/20 transition-colors">
                  {codeToName(nextType)} <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3-column layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">

          {/* LEFT sidebar */}
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <div className="sticky top-[88px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">Explore Your Profile</p>
              <nav className="space-y-0.5">
                {SECTIONS.map(s => (
                  <button
                    key={s.id}
                    onClick={() => scrollToSection(s.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all group text-left"
                    style={activeSection === s.id
                      ? { background: '#C0573B' + '12', color: '#C0573B', borderLeft: `3px solid ${'#C0573B'}`, fontWeight: 700 }
                      : { color: '#7a6d62', borderLeft: '3px solid transparent' }
                    }
                  >
                    {s.label}
                    <ChevronRight className={`w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity`} />
                  </button>
                ))}
              </nav>

              <div className="mt-6 rounded-2xl p-4 text-center" style={{ background: `linear-gradient(135deg, ${'#C0573B'}15, ${'#C0573B'}08)`, border: `1px solid ${'#C0573B'}25` }}>
                <p className="text-xs text-espresso/60 mb-2">Not sure of your profile?</p>
                <Link to={createPageUrl('MBTITest')}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-cream transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${'#C0573B'}, ${'#C0573B'}cc)` }}>
                    Take the Test
                  </button>
                </Link>
              </div>
            </div>
          </aside>

          {/* CENTER */}
          <main className="flex-1 min-w-0 space-y-12">

            {/* Introduction */}
            <section id="introduction" ref={el => sectionRefs.current['introduction'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-6">Introduction</h2>

              <div className="border-l-4 pl-5 mb-6" style={{ borderColor: '#C0573B' }}>
                <p className="text-lg font-semibold text-espresso/80 italic leading-relaxed">
                  "{content.introduction.quote.text}"
                </p>
                <p className="text-sm text-espresso/40 mt-2">— {content.introduction.quote.author}</p>
              </div>

              <div className="space-y-4">
                {content.introduction.body.map((para, i) => (
                  <p key={i} className="text-base leading-relaxed text-espresso/70 md:text-[15px]">{para}</p>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 mt-6">
                {type.strengths.slice(0, 4).map(s => (
                  <span key={s} className="px-3 py-1 rounded-full text-xs font-semibold border"
                    style={{ background: '#C0573B' + '10', color: '#C0573B', borderColor: '#C0573B' + '30' }}>
                    {s}
                  </span>
                ))}
              </div>
            </section>

            {/* Strengths & Weaknesses */}
            <section id="strengths" ref={el => sectionRefs.current['strengths'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Strengths & Weaknesses</h2>
              <p className="text-espresso/60 text-sm mb-6">{content.strengths.strengthsIntro}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-terracotta/10 flex items-center justify-center">
                      <Check className="w-4 h-4 text-terracotta" />
                    </div>
                    <h3 className="font-bold text-espresso">Strengths</h3>
                  </div>
                  <ul className="space-y-3">
                    {type.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-terracotta/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-terracotta/100" />
                        </div>
                        <span className="text-sm text-espresso/80">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-espresso/10 flex items-center justify-center">
                      <AlertCircle className="w-4 h-4 text-espresso" />
                    </div>
                    <h3 className="font-bold text-espresso">Growth Areas</h3>
                  </div>
                  <p className="text-xs text-espresso/40 mb-3">{content.strengths.weaknessesIntro}</p>
                  <ul className="space-y-3">
                    {type.weaknesses.map((w, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-espresso/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-espresso/100" />
                        </div>
                        <span className="text-sm text-espresso/80">{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Romantic Relationships */}
            <section id="relationships" ref={el => sectionRefs.current['relationships'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Romantic Relationships</h2>
              <div className="space-y-4">
                {content.relationships.body.map((para, i) => (
                  <p key={i} className="text-base leading-relaxed text-espresso/70 md:text-[15px]">{para}</p>
                ))}
              </div>
            </section>

            {/* Friendships */}
            <section id="friendships" ref={el => sectionRefs.current['friendships'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Friendships</h2>
              <div className="space-y-4">
                {content.friendships.body.map((para, i) => (
                  <p key={i} className="text-base leading-relaxed text-espresso/70 md:text-[15px]">{para}</p>
                ))}
              </div>
            </section>

            {/* Career reflection */}
            <section id="careers" ref={el => sectionRefs.current['careers'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Career Reflection</h2>
              <p className="mb-4 text-base leading-relaxed text-espresso/70 md:text-[15px]">{content.careers.intro}</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                {type.careers.map((career, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-card rounded-xl border border-border hover:border-terracotta/30 transition-colors shadow-sm">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#C0573B' }} />
                    <span className="text-sm font-medium text-espresso/80">{career}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-card rounded-xl border border-border shadow-sm space-y-3">
                <p className="text-sm text-espresso/70"><span className="font-semibold text-espresso">Work style: </span>{content.careers.workStyle}</p>
                <p className="text-sm text-espresso/70"><span className="font-semibold text-espresso">May struggle with: </span>{content.careers.avoid}</p>
              </div>
            </section>

            <MethodologyDisclaimer className="my-6" />

            {/* Bottom nav */}
            <div className="flex flex-col gap-2 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
              {prevType ? (
                <Link to={profileDetailUrl(prevType)} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">
                  <ArrowLeft className="w-4 h-4" /> {codeToName(prevType)}
                </Link>
              ) : <div />}
              {nextType && (
                <Link to={profileDetailUrl(nextType)} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">
                  {codeToName(nextType)} <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </main>

          {/* RIGHT sidebar */}
          <aside className="hidden xl:block w-64 flex-shrink-0">
            <div className="sticky top-[88px]">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-1">Your Profile</p>
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-cream bg-terracotta">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-espresso text-sm">{type.name}</p>
                    <p className="text-xs text-espresso/40">{group.name}</p>
                  </div>
                </div>

                <p className="text-xs text-espresso/60 leading-relaxed mb-4">{type.tagline}</p>

                <div className="mt-4 pt-4 border-t border-border">
                  <Link to={createPageUrl('MBTITest')}>
                    <button className="w-full text-xs font-bold py-2.5 px-3 rounded-xl text-cream transition-all hover:opacity-90 bg-terracotta">
                      Take the Test →
                    </button>
                  </Link>
                </div>
              </div>

              {/* Group info */}
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-2">Group</p>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center bg-terracotta/15">
                    <Users className="w-3.5 h-3.5 text-terracotta" />
                  </div>
                  <span className="text-sm font-bold text-terracotta">{group.name}</span>
                </div>
                <p className="text-xs text-espresso/60 leading-relaxed">{group.description}</p>
                <Link to={createPageUrl('Types')} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-terracotta">
                  All {group.name} profiles <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}
