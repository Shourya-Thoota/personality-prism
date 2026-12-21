import React, { useId, useState } from 'react';

export const DEFAULT_ANSWER_OPTIONS = [
  { value: -3, label: 'Strongly Disagree' },
  { value: -2, label: 'Disagree' },
  { value: -1, label: 'Slightly Disagree' },
  { value: 0, label: 'Neutral' },
  { value: 1, label: 'Slightly Agree' },
  { value: 2, label: 'Agree' },
  { value: 3, label: 'Strongly Agree' },
];

/**
 * Accessible, thumb-friendly Likert scale shared by every assessment.
 * Native radio inputs preserve keyboard and screen-reader behavior while the
 * visible controls remain large enough for mobile touch targets.
 */
export default function AnswerScale({
  value,
  onChange,
  options = DEFAULT_ANSWER_OPTIONS,
  labelledBy,
  name,
}) {
  const generatedId = useId();
  const [hoveredValue, setHoveredValue] = useState(null);
  const groupName = name || `answer-scale-${generatedId}`;
  const helperId = `answer-scale-help-${generatedId}`;
  const displayedValue = hoveredValue ?? value;
  const displayedLabel = options.find((option) => option.value === displayedValue)?.label;

  return (
    <fieldset
      aria-labelledby={labelledBy}
      aria-describedby={helperId}
      className="w-full min-w-0"
    >
      <legend className="sr-only">Choose how much you agree or disagree</legend>

      <div
        id={helperId}
        className="mb-4 hidden items-center justify-between gap-3 px-1 text-xs font-medium text-espresso/55 md:flex md:text-sm"
      >
        <span>Disagree</span>
        <span>Neutral</span>
        <span>Agree</span>
      </div>
      <p className="mb-4 text-center text-sm font-medium text-espresso/60 md:hidden">
        Choose one response
      </p>

      <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 md:grid-cols-7 md:gap-3">
        {options.map((option) => {
          const isSelected = value === option.value;

          return (
            <label
              key={option.value}
              title={option.label}
              onMouseEnter={() => setHoveredValue(option.value)}
              onMouseLeave={() => setHoveredValue(null)}
              className="group min-w-0 cursor-pointer"
            >
              <input
                className="peer sr-only"
                type="radio"
                name={groupName}
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                aria-label={option.label}
              />
              <span
                className={`flex min-h-14 w-full items-center justify-between rounded-2xl border px-4 text-left text-sm font-semibold leading-tight transition-colors md:mx-auto md:h-12 md:min-h-12 md:w-12 md:justify-center md:rounded-full md:p-0 md:text-center md:text-xs ${
                  isSelected
                    ? 'border-espresso bg-espresso text-cream shadow-sm md:border-terracotta md:bg-terracotta'
                    : 'border-border bg-card text-espresso/75 hover:border-terracotta/50 hover:bg-terracotta/5'
                } peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-cream`}
              >
                <span className="md:sr-only">{option.label}</span>
                <span
                  aria-hidden="true"
                  className={`block shrink-0 rounded-full ${
                    isSelected
                      ? 'h-3 w-3 bg-cream md:h-2.5 md:w-2.5'
                      : 'h-3 w-3 border border-espresso/25 bg-transparent group-hover:border-terracotta/50 md:h-2 md:w-2 md:border-0 md:bg-espresso/20 md:group-hover:bg-terracotta/50'
                  }`}
                />
              </span>
            </label>
          );
        })}
      </div>

      <p className="mt-4 hidden min-h-5 text-center text-sm font-medium text-espresso/65 md:block" aria-live="polite">
        {displayedLabel || 'Select one response'}
      </p>
    </fieldset>
  );
}
