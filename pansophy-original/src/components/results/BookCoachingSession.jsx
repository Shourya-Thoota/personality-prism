import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Video, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isMobileApp } from '@/utils/mobileApp';

// Replace this URL with your actual Google Calendar appointment scheduling link
const BOOKING_URL = 'https://calendar.google.com/calendar/appointments';

function handleBookingNavigation(event) {
  if (!isMobileApp()) return;
  event.preventDefault();
  window.location.href = event.currentTarget.href;
}

export default function BookCoachingSession({ personalityType }) {
  const mobileApp = isMobileApp();

  return (
    <motion.div
      className="rounded-3xl overflow-hidden shadow-xl border border-violet-100"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      style={{ background: 'linear-gradient(135deg, #4f1bb5 0%, #7c3aed 60%, #a855f7 100%)' }}
    >
      <div className="p-6 sm:p-8 text-white">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <Video className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-widest text-violet-200">1-on-1 Coaching</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Book a Personal Coaching Session</h2>
            <p className="text-violet-100 text-sm leading-relaxed mb-6 max-w-lg">
              Want to go deeper? Book a personal session to explore your {personalityType} profile with a certified coach — covering career direction, relationships, and your unique growth path.
            </p>

            <div className="flex flex-wrap gap-4 mb-6">
              {[
                { icon: Calendar, label: '60-minute deep dive' },
                { icon: Video, label: 'Google Meet video call' },
                { icon: Star, label: 'Personalized action plan' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-sm text-violet-100">
                  <Icon className="w-4 h-4 text-violet-300" />
                  {label}
                </div>
              ))}
            </div>

            <a
              href={BOOKING_URL}
              onClick={handleBookingNavigation}
              target={mobileApp ? undefined : '_blank'}
              rel="noopener noreferrer"
            >
              <Button
                size="lg"
                className="bg-white text-violet-700 hover:bg-violet-50 font-bold px-8 rounded-full shadow-lg"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Schedule My Session
              </Button>
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
