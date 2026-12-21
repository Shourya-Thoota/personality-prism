import React from 'react';
import { Shield } from 'lucide-react';
import LegalLayout from '@/components/LegalLayout';
import { isMobileApp } from '@/utils/mobileApp';

const Link2 = ({ href, children }) => (
  <a href={href} className="text-terracotta hover:opacity-80 font-medium transition-opacity">{children}</a>
);
const Strong = ({ children }) => <strong className="text-espresso font-semibold">{children}</strong>;

export default function Privacy() {
  React.useEffect(() => { document.title = 'Privacy Policy | Personality Prism'; }, []);
  const mobileApp = isMobileApp();

  const sections = [
    {
      id: 'collect', label: 'Information We Collect',
      body: (
        <div className="space-y-3">
          <p><Strong>Account information:</Strong> Your name and email address when you create an account.</p>
          <p><Strong>Test responses & results:</Strong> Your answers across type preference, motivation, trait, workplace, behavioral-style, and wellbeing assessments; the resulting profiles and scores; and any mood you share while taking a test.</p>
          <p><Strong>Journal entries:</Strong> Any reflections you voluntarily save in the journal feature.</p>
          <p><Strong>AI Coach conversations:</Strong> The messages you send to the AI Coach and the responses it generates, which may reference your saved results to personalize insights.</p>
          <p><Strong>AI Action Studio plans:</Strong> The generated plans you request are saved privately to your account so you can revisit or delete them.</p>
          <p><Strong>AI response reports:</Strong> If you flag an AI response, we store the reason, a limited response excerpt, and account identifiers so an administrator can review it.</p>
          <p><Strong>AI usage events:</Strong> We store limited account, feature, and timestamp records to enforce abuse and cost limits. These logs do not contain your prompt text.</p>
          <p><Strong>Access information:</Strong> {mobileApp ? 'This app reads the access status linked to your Personality Prism account. It does not offer purchases.' : 'Website payments are handled by our payment processors. We never see or store your full card number — only a provider reference and your access status.'}</p>
          <p><Strong>Technical data:</Strong> Personality Prism's hosting and infrastructure providers may process device, browser, network, authentication, and diagnostic data needed to operate and secure the service.</p>
        </div>
      ),
    },
    {
      id: 'use', label: 'How We Use Your Information',
      body: (
        <div className="space-y-3">
          <p>We use your data to:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Generate, store, and display your personality reports and results.</li>
            <li>Power the AI Coach by providing relevant context to our AI provider.</li>
            <li>Send an email only when you explicitly request an available email feature.</li>
            <li>Review AI responses that users report as unsafe, offensive, inaccurate, or privacy-invasive.</li>
            <li>Process one-time and subscription payments and manage access to paid features.</li>
            <li>Maintain and secure your account.</li>
            <li>Improve and personalize the service.</li>
          </ul>
          <p>We do <Strong>not</Strong> sell your personal data to third parties, and we do not use it for advertising.</p>
        </div>
      ),
    },
    {
      id: 'ai', label: 'AI & Third-Party Processing',
      body: (
        <div className="space-y-3">
          <p>Personality Prism runs the application, authentication, database, and server functions on its own Railway service. When you use an AI feature, the minimum relevant assessment context and your prompt are processed through a protected server function and the configured AI provider. Underlying model providers may change as reliability and safety requirements evolve; we do not send payment-card details to AI providers.</p>
          <p>AI-generated content is for self-reflection and personal growth only — it is not clinical, medical, or professional advice.</p>
        </div>
      ),
    },
    {
      id: 'payment', label: 'Payment Processing',
      body: (
        <p>{mobileApp
          ? 'Purchases are not offered in this app. Existing access is recognized through the signed-in Personality Prism account.'
          : 'Website purchases for one-time test access and the All-Access subscription are processed through Stripe. The payment provider handles payment details directly. Personality Prism receives transaction status and a provider reference, not your complete card number.'}</p>
      ),
    },
    {
      id: 'cookies', label: 'Cookies & Consent',
      body: (
        <p>We use essential cookies required for authentication and local storage for app preferences, unfinished assessment progress, and your Terms and Privacy acknowledgement. We do not use advertising or cross-site tracking cookies. You can clear locally stored preferences and reset the acknowledgement from Settings → Privacy &amp; Data.</p>
      ),
    },
    {
      id: 'security', label: 'Data Storage & Security',
      body: (
        <p>Your data is protected by account access controls. Test results are tied to your account; authorized service providers and limited safety or support personnel may process data only for the purposes described in this policy. We apply reasonable technical and organizational safeguards, but no system is perfectly secure.</p>
      ),
    },
    {
      id: 'retention', label: 'Data Retention & Deletion',
      body: (
        <div className="space-y-3"><p>We retain account data while your account is active and as needed to provide the service. You can delete your login and associated app data from Settings or the public <Link2 href="/DeleteAccount">account-deletion page</Link2>. The deletion flow cancels an active web subscription before removing the account and reports an error instead of claiming success if a cleanup step fails.</p><p>Payment processors may retain transaction records when required for fraud prevention, accounting, tax, dispute, or other legal obligations. If you cannot sign in, email <Link2 href="mailto:support@vibhavgpt.com">support@vibhavgpt.com</Link2> from the account address.</p></div>
      ),
    },
    {
      id: 'rights', label: 'Your Rights',
      body: (
        <p>Depending on your jurisdiction (e.g., GDPR/CCPA), you may have the right to access, correct, export, or delete your personal data, and to withdraw consent. You can download a self-service JSON export from Settings → Privacy &amp; Data, or contact us at the email below.</p>
      ),
    },
    {
      id: 'children', label: "Children's Privacy",
      body: (
        <p>Personality Prism is intended only for adults age 18 and older. We do not knowingly collect account data from children. If you believe a child has created an account, contact us and we will investigate and delete the account where appropriate.</p>
      ),
    },
    {
      id: 'changes', label: 'Changes to This Policy',
      body: (
        <p>We may update this Privacy Policy from time to time. Material changes will be reflected by an updated “Last updated” date above. Continued use of Personality Prism after changes take effect constitutes acceptance of the revised policy.</p>
      ),
    },
    {
      id: 'contact', label: 'Contact',
      body: (
        <p>Questions about this policy or your data? Email us at <Link2 href="mailto:support@vibhavgpt.com">support@vibhavgpt.com</Link2>.</p>
      ),
    },
  ];

  return (
    <LegalLayout
      icon={Shield}
      title="Privacy Policy"
      updated="Last updated: August 7, 2026"
      subtitle="This policy explains what information we collect through the Personality web app, how we use it, and the choices you have."
      sections={sections}
    />
  );
}
