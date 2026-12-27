import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, ChevronRight, CreditCard, HelpCircle, BookOpen, ArrowLeft, Lock, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import Typewriter from "@/components/Typewriter";
// The in-page help assistant was removed with the legacy platform. The AI
// Coach is the supported assistant, and the articles below cover the common
// questions, so no assistant entry point is rendered here.
import ReactMarkdown from 'react-markdown';
import { isMobileApp, MOBILE_PURCHASES_UNAVAILABLE_MESSAGE } from '@/utils/mobileApp';

const SECTIONS = [
  {
    id: 'billing',
    icon: CreditCard,
    color: '#C0573B',
    title: 'Billing & Payments',
    questions: [
      { q: 'What access options are available?', a: 'Personality Prism has a one-time **test access** option and a recurring **All-Access** membership that adds the AI Coach and AI Action Studio. Purchases are not offered inside the Google Play app.' },
      { q: 'What payment methods are accepted?', a: 'The Personality Prism website checkout shows the payment methods available for your browser and region. Payment details are handled by the payment processor, not stored by Personality Prism.' },
      { q: 'Can I get a refund?', a: 'Refund requests may be submitted within **7 days of a website purchase** by emailing support@vibhavgpt.com from your account address. Eligibility may depend on transaction status and applicable law.' },
      { q: 'Is test access a subscription?', a: 'No. Test access is a **one-time purchase**. All-Access is a separate recurring membership for AI features and can be canceled from Billing in Settings.' },
      { q: 'What is included with test access?', a: 'Current assessments, detailed results, unlimited retakes, and saved result history. AI Coach and AI Action Studio require an active All-Access membership.' },
    ],
  },
  {
    id: 'tests',
    icon: BookOpen,
    color: '#7F8B6A',
    title: 'Personality Tests',
    questions: [
      { q: 'How many tests are there?', a: 'There are **8 Personality Prism assessments**: Trait Mosaic, Decision Lens, Emotional Navigation, Goal Momentum, Motive Engine, Social Signature, Adaptive Mindset, and Values Compass. Each is a research-beta framework for self-reflection.' },
      { q: 'Can I retake tests?', a: 'Yes — you can retake any test **unlimited times** after unlocking. Your most recent results are always saved.' },
      { q: 'How long do the tests take?', a: 'Most assessments take **7–9 minutes**, depending on reading speed and the number of questions.' },
      { q: 'Are the Personality Prism tests scientifically validated?', a: 'Personality Prism draws on established personality concepts, but its specific questions, scoring, and reports have **not yet been independently psychometrically validated**. Use results for self-reflection—not diagnosis, treatment, hiring, or other high-stakes decisions.' },
      { q: 'Which test should I start with?', a: 'Start with **Trait Mosaic** if you prefer broad trait scores, **Motive Engine** if you want to reflect on what sustains your motivation, or **Values Compass** if you want to clarify your priorities.' },
      { q: 'Can I try before getting access?', a: 'You can browse the framework overviews on the Frameworks page without an account to see what each assessment covers. Taking a test itself requires unlocking access.' },
      { q: 'What happens to retired tests?', a: 'Earlier assessments have been retired. Their old links show a simple **“This test has been retired”** page with a link to the current tests. Saved records from retired assessments still appear in **Test History** as **“Retired assessment”** with the date only, and you can still export or delete your data in Settings.' },
    ],
  },
  {
    id: 'account',
    icon: HelpCircle,
    color: '#C9A24B',
    title: 'Account & App Help',
    questions: [
      { q: 'Do I need an account?', a: 'You need an account to take a test, save results, and use account-linked features. You can browse the framework overviews on the Frameworks page without one.' },
      { q: 'How do I view my past results?', a: 'Open **Profile** and then **Test History** to see your saved results. Records from retired assessments show as **“Retired assessment”** with the date only.' },
      { q: 'I paid but the tests are still locked — what do I do?', a: 'Do not pay again. Make sure you are signed into the same account, return to the payment callback page if it is still in your history, and use Retry verification. If access is still missing, email support@vibhavgpt.com from the account address with the provider receipt so the transaction can be investigated.' },
      { q: 'Where can I find my personality type details?', a: 'After taking a test, your results page shows your pattern type details. You can also browse every framework and its types on the [Frameworks](/AllTypes) page.' },
      { q: 'What is the AI Coach?', a: 'The **AI Coach** is an All-Access self-reflection feature that can use your saved results as context. It may be inaccurate and is not a therapist or professional adviser. You can report any concerning response in the chat.' },
      { q: 'How do I contact support?', a: 'Email **support@vibhavgpt.com** from the address linked to your account. Response time varies with request volume.' },
    ],
  },
];

const NATIVE_ACCESS_QUESTIONS = [
  {
    q: 'How does access work in this app?',
    a: MOBILE_PURCHASES_UNAVAILABLE_MESSAGE,
  },
  {
    q: 'What is included with linked test access?',
    a: 'Current assessments, detailed results, unlimited retakes, and saved result history are available when that access is already linked to the signed-in account.',
  },
  {
    q: 'What is included with linked All-Access?',
    a: 'All-Access includes the assessments plus the AI Coach and AI Action Studio while the membership remains active.',
  },
  {
    q: 'How do I manage an existing recurring membership?',
    a: 'Open Billing in Settings to review its status or stop future renewals.',
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left gap-4 group"
      >
        <span className="text-sm font-medium text-espresso/80 group-hover:text-terracotta transition-colors">{q}</span>
        <ChevronDown className={`w-4 h-4 text-espresso/40 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pb-4 pr-8">
              <div className="text-sm text-espresso/70 leading-relaxed prose prose-sm max-w-none [&_strong]:text-espresso">
                <ReactMarkdown>{a}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HelpCenter() {
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState(null);
  const mobileApp = isMobileApp();

  React.useEffect(() => { document.title = 'Help Center | Personality Prism'; }, []);

  const sections = mobileApp
    ? SECTIONS.map((section) => {
        if (section.id === 'billing') {
          return {
            ...section,
            icon: Lock,
            title: 'Access on this device',
            questions: NATIVE_ACCESS_QUESTIONS,
          };
        }

        if (section.id === 'account') {
          return {
            ...section,
            questions: section.questions.map((item) =>
              item.q.startsWith('I paid')
                ? {
                    q: 'My existing access is not showing — what do I do?',
                    a: 'Make sure you are signed in to the same account that holds the access, then refresh. If it is still missing, email support@vibhavgpt.com from that account address.',
                  }
                : item
            ),
          };
        }

        return section;
      })
    : SECTIONS;

  const filtered = search.trim()
    ? sections.map(s => ({
        ...s,
        questions: s.questions.filter(q =>
          q.q.toLowerCase().includes(search.toLowerCase()) ||
          q.a.toLowerCase().includes(search.toLowerCase())
        ),
      })).filter(s => s.questions.length > 0)
    : sections;

  return (
    <div className="min-h-screen bg-cream">
      {/* Hero */}
      <div className="bg-card border-b border-border py-12 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <Link to="/" className="mb-6 inline-flex min-h-11 items-center gap-2 text-base text-espresso/70 transition-colors hover:text-terracotta md:min-h-0 md:gap-1.5 md:text-sm md:text-espresso/50">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <div className="w-12 h-12 rounded-2xl bg-terracotta/10 flex items-center justify-center mx-auto mb-4">
            <HelpCircle className="w-6 h-6 text-terracotta" />
          </div>
          <h1 className="font-heading text-3xl font-semibold text-espresso mb-2"><Typewriter text="Help Center" speed={60} /></h1>
          <p className="text-espresso/60 mb-6">Find answers to common questions or contact our support team.</p>

          {/* Search */}
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-espresso/40" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search for help…"
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-border bg-cream text-sm focus:outline-none focus:border-terracotta/50 shadow-sm transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* FAQ sections */}
        <div className="lg:col-span-2 space-y-6">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-espresso/40 text-sm">No results found for "{search}"</div>
          )}
          {filtered.map((section, si) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: si * 0.07 }}
                className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
                  className="w-full flex items-center gap-3 p-5 text-left hover:bg-terracotta/5 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: section.color + '15' }}>
                    <Icon className="w-4.5 h-4.5" style={{ color: section.color }} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-espresso text-sm">{section.title}</p>
                    <p className="text-xs text-espresso/40">{section.questions.length} questions</p>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-espresso/40 transition-transform duration-200 ${activeSection === section.id || search ? 'rotate-90' : ''}`} />
                </button>

                <AnimatePresence initial={false}>
                  {(activeSection === section.id || search) && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 border-t border-border">
                        {section.questions.map((item, i) => (
                          <FAQItem key={i} q={item.q} a={item.a} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Contact options */}
        <div className="lg:col-span-1">
          <div className="sticky top-[88px] space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28 }}
              className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden"
            >
              <div className="p-4 border-b border-border flex items-center gap-3 bg-sage/10">
                <div className="w-8 h-8 rounded-xl bg-sage flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-cream" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-espresso">Email Support</p>
                  <p className="text-xs text-sage">Response time varies with request volume</p>
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-espresso/65 mb-4">
                  For account or billing issues the assistant can't resolve, email our support team from the address on your account.
                </p>
                <a
                  href="mailto:support@vibhavgpt.com"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-terracotta/30 bg-cream px-4 py-2.5 text-sm font-semibold text-terracotta transition-colors hover:bg-terracotta/5 focus:outline-none focus:ring-2 focus:ring-terracotta focus:ring-offset-2"
                >
                  support@vibhavgpt.com
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
