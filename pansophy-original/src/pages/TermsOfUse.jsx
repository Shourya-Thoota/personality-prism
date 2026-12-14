import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-bold text-gray-900 mb-3">{title}</h2>
    <div className="text-gray-600 leading-relaxed space-y-2">{children}</div>
  </div>
);

export default function TermsOfUse() {
  React.useEffect(() => { document.title = 'Terms of Use | Personality Prism'; }, []);
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-8 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <motion.div
          className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 sm:p-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Terms of Use</h1>
              <p className="text-sm text-gray-400 mt-0.5">Last updated: March 2026</p>
            </div>
          </div>

          <Section title="Acceptance of Terms">
            <p>By accessing or using Personality ("the Service"), you agree to be bound by these Terms of Use. If you do not agree, please do not use the Service.</p>
          </Section>

          <Section title="Description of Service">
            <p>Personality provides educational self-reflection experiences using familiar personality concepts, along with an AI-powered coaching chat. The Service is provided for educational and self-reflective purposes only.</p>
          </Section>

          <Section title="Not a Medical or Clinical Tool">
            <p>The assessments and AI Coach on Personality are <strong>not</strong> a substitute for professional psychological or psychiatric advice, diagnosis, or treatment. Results are meant for personal exploration and should not be used to make clinical, hiring, or other high-stakes decisions.</p>
          </Section>

          <Section title="User Accounts">
            <p>You may use the Service without an account. If you create an account, you are responsible for maintaining the confidentiality of your credentials and for all activity under your account.</p>
          </Section>

          <Section title="Acceptable Use">
            <p>You agree not to:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Use the Service for any unlawful purpose</li>
              <li>Attempt to reverse-engineer, scrape, or copy the Service</li>
              <li>Use the AI Coach to generate harmful, illegal, or offensive content</li>
              <li>Impersonate other users or misrepresent your identity</li>
            </ul>
          </Section>

          <Section title="Intellectual Property">
            <p>Personality Prism claims rights only in material that it owns or is authorized to use, including applicable site design and platform implementation. Referenced concepts, trademarks, and third-party material remain the property of their respective owners and do not imply affiliation.</p>
          </Section>

          <Section title="Disclaimer of Warranties">
            <p>The Service is provided "as is" without warranties of any kind. We do not guarantee that results are accurate, complete, or suitable for any particular purpose. Personality assessments are self-report instruments with inherent limitations.</p>
          </Section>

          <Section title="Limitation of Liability">
            <p>To the fullest extent permitted by law, Personality shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service.</p>
          </Section>

          <Section title="Changes to Terms">
            <p>We may update these Terms from time to time. Continued use of the Service after changes constitutes acceptance of the updated Terms.</p>
          </Section>

          <Section title="Contact">
            <p>For questions about these Terms, please contact us through the app's support channel.</p>
          </Section>
        </motion.div>
      </div>
    </div>
  );
}
