import React from 'react';
import { motion } from 'framer-motion';
import { Shield, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-xl font-bold text-gray-900 mb-3">{title}</h2>
    <div className="text-gray-600 leading-relaxed space-y-2">{children}</div>
  </div>
);

export default function PrivacyPolicy() {
  React.useEffect(() => { document.title = 'Privacy Policy | Personality Prism'; }, []);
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
            <div className="w-12 h-12 rounded-2xl bg-violet-100 flex items-center justify-center">
              <Shield className="w-6 h-6 text-violet-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
              <p className="text-sm text-gray-400 mt-0.5">Last updated: March 2026</p>
            </div>
          </div>

          <Section title="Overview">
            <p>Personality ("we", "us", or "our") is committed to protecting your privacy. This policy explains what information we collect, how we use it, and your rights regarding your data.</p>
          </Section>

          <Section title="Information We Collect">
            <p><strong>Account data:</strong> If you sign in, we store your name and email address.</p>
            <p><strong>Test results:</strong> Your personality assessment answers and results are stored to allow you to view your history. If you do not sign in, results are stored locally in your browser only.</p>
            <p><strong>Usage data:</strong> We may collect anonymised analytics about how the app is used (e.g. pages visited) to improve the service.</p>
          </Section>

          <Section title="How We Use Your Data">
            <p>We use your data solely to provide and improve the Personality service:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Displaying your saved test history and profile</li>
              <li>Powering the AI Coach feature (your personality context is sent to AI providers)</li>
              <li>Sending account-related emails if you opt in</li>
            </ul>
            <p className="mt-2">We do <strong>not</strong> sell, rent, or share your personal data with third parties for marketing purposes.</p>
          </Section>

          <Section title="Data Storage & Security">
            <p>Data is stored securely on Personality Prism's Railway-hosted database. Test progress that is not linked to an account stays in your browser's local storage.</p>
          </Section>

          <Section title="AI Coach & Third-Party AI">
            <p>When you use an AI feature, the minimum relevant personality context and the information you submit are processed through protected server functions and the configured AI provider. Payment-card details are not sent to the AI service.</p>
          </Section>

          <Section title="Cookies">
            <p>We use minimal cookies and local storage to remember your preferences (such as theme settings and consent status). We do not use tracking cookies for advertising.</p>
          </Section>

          <Section title="Your Rights">
            <p>You may request deletion of your account and associated data at any time by contacting us or using the delete option in your profile settings. Local browser data can be cleared at any time through your browser settings.</p>
          </Section>

          <Section title="Contact">
            <p>If you have any questions about this policy, please reach out through the app's feedback or support channel.</p>
          </Section>
        </motion.div>
      </div>
    </div>
  );
}