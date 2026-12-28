import { FormEvent, useState } from 'react';
import { Check, ChevronDown, MessageCircleText, X } from 'lucide-react';
import { submitFeedback } from '../utils/submitFeedback';

interface FeedbackFormProps {
  onClose: () => void;
}

const DEVICE_OPTIONS = ['Phone', 'Laptop', 'Tablet'] as const;
const BROWSER_OPTIONS = ['Safari', 'Chrome', 'Other'] as const;
const ISSUE_OPTIONS = [
  'Camera would not start',
  'Stuck on loading',
  'Too slow',
  'No boxes / missed objects',
  'Something else',
] as const;

function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
}) {
  const index = Math.max(0, options.indexOf(value));

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-xs text-gray-300 mb-1">{label}</legend>
      <div className="relative grid grid-cols-3 rounded-xl border border-white/10 bg-black/35 p-1">
        <span
          aria-hidden
          className="absolute top-1 bottom-1 left-1 rounded-lg bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: 'calc((100% - 0.5rem) / 3)',
            transform: `translateX(${index * 100}%)`,
          }}
        />
        {options.map((option) => {
          const selected = option === value;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={`relative z-10 py-2 rounded-lg text-xs cursor-pointer transition-colors duration-300 ${
                selected ? 'text-black font-semibold' : 'text-gray-300 hover:text-white'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function FeedbackForm({ onClose }: FeedbackFormProps) {
  const [device, setDevice] = useState<(typeof DEVICE_OPTIONS)[number]>('Phone');
  const [browser, setBrowser] = useState<(typeof BROWSER_OPTIONS)[number]>('Chrome');
  const [issue, setIssue] = useState<(typeof ISSUE_OPTIONS)[number]>('Too slow');
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;

    setSending(true);
    setError('');
    try {
      await submitFeedback({ device, browser, issue, details, email });
      setSubmitted(true);
    } catch {
      setError('Could not send. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-end sm:items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div
        id="feedback-modal"
        className="w-full max-w-md glass-panel border border-white/10 rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.95)] flex flex-col max-h-[min(92vh,44rem)] text-off-white overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 md:px-6 pt-5 md:pt-6 pb-3 shrink-0">
          <span className="flex items-center gap-2 font-mono text-xs font-bold tracking-wide text-off-white">
            <MessageCircleText className="w-4 h-4" />
            Send a feedback
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/90 cursor-pointer"
            aria-label="Close feedback form"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2.5} />
          </button>
        </div>

        {submitted ? (
          <div className="feedback-thanks-rise px-5 md:px-6 py-5 text-center overflow-y-auto custom-scrollbar">
            <div className="relative mx-auto mb-4 w-[min(100%,14.5rem)]">
              <img
                src="/feedback-thanks.png"
                alt=""
                className="w-full h-auto select-none pointer-events-none"
              />
              <span className="absolute -bottom-2 right-0 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
                <Check className="w-4 h-4" strokeWidth={2.75} />
              </span>
            </div>
            <p className="text-base font-sans text-off-white mb-2">Thanks for the feedback.</p>
            <p className="text-xs text-gray-400 leading-relaxed mb-5">
              You can close this window now.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-12 rounded-full bg-white text-black font-semibold font-mono text-sm hover:bg-white/90 cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 px-5 md:px-6 py-4 pb-5 md:pb-6 overflow-y-auto custom-scrollbar min-h-0 *:shrink-0"
          >
            <p className="text-xs text-gray-400 leading-relaxed">
              Tell me what happened.
            </p>

            <SegmentedControl
              label="Device"
              options={DEVICE_OPTIONS}
              value={device}
              onChange={setDevice}
            />

            <SegmentedControl
              label="Browser"
              options={BROWSER_OPTIONS}
              value={browser}
              onChange={setBrowser}
            />

            <label className="flex flex-col gap-2">
              <span className="text-xs text-gray-300">What went wrong?</span>
              <div className="relative mx-0.5">
                <select
                  value={issue}
                  onChange={(e) => setIssue(e.target.value as (typeof ISSUE_OPTIONS)[number])}
                  className="feedback-select w-full appearance-none rounded-xl bg-black/40 border border-white/10 pl-4 pr-11 py-3 text-sm text-off-white outline-none focus:border-white/30"
                >
                  {ISSUE_OPTIONS.map((option) => (
                    <option key={option} value={option} className="bg-oil-black text-off-white">
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-xs text-gray-300">Details</span>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                required
                placeholder="Phone model, what you were scanning, what you saw..."
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-off-white placeholder:text-gray-500 outline-none focus:border-white/30 resize-none"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-xs text-gray-300">Email (optional)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="If you want a reply"
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-off-white placeholder:text-gray-500 outline-none focus:border-white/30"
              />
            </label>

            {error ? (
              <p className="text-xs text-red-300 leading-relaxed" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={sending}
              className="mt-1 w-full h-12 rounded-full bg-white text-black font-semibold font-mono text-sm hover:bg-white/90 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              {sending ? 'Sending...' : 'Send feedback'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
