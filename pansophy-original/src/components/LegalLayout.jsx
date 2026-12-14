import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LegalLayout({ icon: Icon, title, subtitle, updated, sections }) {
  const sectionRefs = React.useRef({});
  const [activeId, setActiveId] = React.useState(sections[0]?.id);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActiveId(e.target.id); });
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
    );
    Object.values(sectionRefs.current).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-cream pb-20">
      {/* Hero band */}
      <div className="relative overflow-hidden border-b border-border" style={{ background: 'linear-gradient(135deg, #FBF6ED 0%, #F3E7DE 100%)' }}>
        <div className="max-w-5xl mx-auto px-6 pt-16 pb-12">
          <Link to="/" className="mb-8 inline-flex min-h-11 items-center gap-2 text-base text-espresso/70 transition-colors hover:text-terracotta md:min-h-0 md:text-sm md:text-espresso/50">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(192,87,59,0.12)' }}>
              {Icon && <Icon className="w-7 h-7 text-terracotta" />}
            </div>
            <div>
              <h1 className="font-heading text-4xl font-semibold text-espresso leading-tight">{title}</h1>
              <p className="text-sm text-espresso/50 mt-1">{updated}</p>
            </div>
          </motion.div>
          <p className="max-w-2xl text-espresso/70 leading-relaxed mt-6">{subtitle}</p>
        </div>
      </div>

      {/* Body: TOC + content */}
      <div className="max-w-5xl mx-auto px-6 pt-12 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-12">
        {/* Sticky TOC */}
        <aside className="hidden md:block">
          <div className="sticky top-28">
            <p className="text-xs font-semibold uppercase tracking-wider text-espresso/40 mb-3">On this page</p>
            <nav className="space-y-1.5">
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} onClick={() => setActiveId(s.id)}
                   className={`block text-sm pl-4 -ml-px border-l-2 transition-colors ${activeId === s.id ? 'text-terracotta border-terracotta font-medium' : 'text-espresso/55 hover:text-terracotta border-transparent'}`}>
                  {s.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* Content */}
        <article className="space-y-6">
          {sections.map((s, i) => (
            <motion.section
              key={s.id} id={s.id} ref={(el) => (sectionRefs.current[s.id] = el)}
              initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.35 }}
              className="scroll-mt-28 bg-card rounded-2xl border border-border p-6 sm:p-8"
            >
              <div className="flex items-baseline gap-3 mb-4">
                <span className="font-heading text-sm font-bold text-terracotta/60">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="font-heading text-xl font-semibold text-espresso">{s.label}</h2>
              </div>
              <div className="space-y-3 text-base leading-relaxed text-espresso/70 md:text-[15px]">{s.body}</div>
            </motion.section>
          ))}
        </article>
      </div>
    </div>
  );
}
