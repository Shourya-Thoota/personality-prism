import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
import AuthScene from "@/components/auth/AuthScene";
import PansophyLogo from "@/components/PansophyLogo";
import { Button } from "@/components/ui/button";

// Shared visual language for the auth pages, extracted from Login so every
// auth screen (login / register / forgot / reset) shares one look.
export const authContainer = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

export const authItem = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
};

export const authInputClass =
  "pl-11 h-12 rounded-full bg-cream border-border/70 focus:border-terracotta focus:ring-terracotta/30 transition-colors";
export const authLabelClass = "text-espresso font-semibold text-sm";
export const authFieldIconClass =
  "absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-espresso/40 group-focus-within:text-terracotta transition-colors";
export const authErrorClass =
  "mb-4 p-3 rounded-2xl bg-red-50 text-red-600 text-sm font-medium border border-red-100";
export const authSubmitClass =
  "w-full h-12 rounded-full font-bold bg-terracotta hover:bg-terracotta/90 text-cream shadow-[0_10px_24px_-8px_rgba(192,87,59,0.6)] disabled:opacity-70 text-sm";

export function AuthOAuthButton({ onClick, icon: Icon, label, disabled }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.03, y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className="w-full h-12 rounded-full bg-card border border-border/70 shadow-sm flex items-center justify-center gap-2.5 text-sm font-semibold text-espresso hover:border-terracotta/40 hover:shadow-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      data-oauth
    >
      <Icon className="w-5 h-5" />
      {label}
    </motion.button>
  );
}

export function AuthDivider({ label = "or" }) {
  return (
    <motion.div variants={authItem} className="relative mb-5">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-border/70" />
      </div>
      <div className="relative flex justify-center">
        <span className="bg-card px-3 text-[11px] uppercase tracking-wider text-espresso/45 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-gold" />
          {label}
        </span>
      </div>
    </motion.div>
  );
}

/**
 * @param {{ loading?: boolean; loadingText?: string; children?: React.ReactNode; type?: "button" | "submit" | "reset" } & React.ComponentPropsWithoutRef<"button">} props
 */
export function AuthSubmitButton({ loading = false, loadingText = "Loading...", children, type = "submit", ...rest }) {
  return (
    <Button type={type} className={authSubmitClass} disabled={loading} {...rest}>
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          {loadingText}
        </>
      ) : (
        <motion.span className="inline-flex items-center gap-2" whileHover={{ x: 2 }}>
          {children}
          <ArrowRight className="w-4 h-4" />
        </motion.span>
      )}
    </Button>
  );
}

export default function AuthShell({ title, subtitle, children, footer = null }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden">
      <AuthScene />

      <motion.div
        variants={authContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full max-w-md"
      >
        {/* Card */}
        <motion.div
          variants={authItem}
          className="bg-card/85 backdrop-blur-xl rounded-[2rem] border border-white/60 shadow-[0_18px_60px_-15px_rgba(58,46,39,0.25)] p-7 sm:p-9"
        >
          {/* Logo + title */}
          <div className="flex flex-col items-center text-center mb-7">
            <motion.div
              variants={authItem}
              whileHover={{ scale: 1.1, rotate: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 14 }}
              className="inline-flex items-center justify-center rounded-2xl shadow-md mb-4"
            >
              <PansophyLogo size={48} rounded="xl" />
            </motion.div>

            <motion.div variants={authItem} className="flex items-center justify-center gap-1.5 mb-1">
              <span className="text-[11px] font-normal text-espresso/70">Personality Prism</span>
              <span className="text-[15px] font-bold text-terracotta">Assessments</span>
            </motion.div>

            <motion.h1
              variants={authItem}
              className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-espresso"
            >
              <span className="inline-flex gap-1">
                {title.split(" ").map((w, i) => (
                  <motion.span
                    key={i}
                    className="inline-block"
                    initial={{ opacity: 0, y: 14, rotateX: -40 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ delay: 0.25 + i * 0.12, type: "spring", stiffness: 220, damping: 18 }}
                  >
                    {w}
                  </motion.span>
                ))}
              </span>
            </motion.h1>

            {subtitle && <motion.p variants={authItem} className="text-espresso/60 text-sm mt-2">{subtitle}</motion.p>}
          </div>

          {children}
        </motion.div>

        {footer && <motion.p variants={authItem} className="text-center text-sm text-espresso/60 mt-6">{footer}</motion.p>}
      </motion.div>
    </div>
  );
}