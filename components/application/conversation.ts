/**
 * Lean schema — only what's needed to understand the user and route them.
 * Intent → Region → Identity (name, phone, email), then sent to us on WhatsApp
 */

export type FormData = {
  intent:          string;
  preferredRegion: string;
  fullName:        string;
  phone:           string;
  email:           string;
};

export type Choice = {
  value:        string;
  label:        string;
  description?: string;
};

// ─── Choices ───────────────────────────────────────────────────────────────

export const INTENTS: Choice[] = [
  {
    value: 'stories',
    label: 'Himalayan stories & culture',
    description: 'Folklore, local realities, and slow documentation.',
  },
  {
    value: 'journeys',
    label: 'Mindful trails & journeys',
    description: 'Curated, small-group walks in the high Himalayas.',
  },
  {
    value: 'creator',
    label: 'Contribute or collaborate',
    description: 'As a writer, photographer, or local knowledge keeper.',
  },
  {
    value: 'curious',
    label: 'Still exploring',
    description: 'No rush — I want to understand what Pahari Yatri is.',
  },
];

export const REGIONS: Choice[] = [
  {
    value: 'himachal',
    label: 'Himachal Pradesh',
    description: 'Valleys, high passes, and devta temples.',
  },
  {
    value: 'uttarakhand',
    label: 'Uttarakhand',
    description: 'Sacred rivers, bugyals, and pilgrim routes.',
  },
  {
    value: 'kashmir-ladakh',
    label: 'Kashmir & Ladakh',
    description: 'Cold deserts, monasteries, and alpine silence.',
  },
  {
    value: 'undecided',
    label: 'Not decided yet',
    description: 'Open to wherever the season calls.',
  },
];

// ─── Validation ─────────────────────────────────────────────────────────────

export const validate = {
  name: (v: string): string | null => {
    if (!v || v.trim().length < 2) return 'Enter your name (at least 2 characters).';
    return null;
  },
  email: (v: string): string | null => {
    if (!v) return 'Enter your email address.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
      ? null
      : 'Enter a valid email address.';
  },
  phone: (v: string): string | null => {
    if (!v) return 'Enter your WhatsApp number.';
    const digits = v.replace(/[\s\-().+]/g, '');
    return /^(91)?[6-9]\d{9}$/.test(digits)
      ? null
      : 'Enter a valid 10-digit Indian mobile number.';
  },
};

// ─── Turn definitions ────────────────────────────────────────────────────────

export type TurnKind = 'choice' | 'text' | 'email' | 'tel';

export type Turn = {
  field:       keyof FormData;
  kind:        TurnKind;
  question:    string;
  placeholder?: string;
  choices?:    Choice[];
  optional?:   boolean;
  validate?:   (v: string) => string | null;
};

export const TURNS: Turn[] = [
  // 1 — Intent
  {
    field:    'intent',
    kind:     'choice',
    question: 'What brings you to Pahari Yatri?',
    choices:  INTENTS,
  },
  // 2 — Region
  {
    field:    'preferredRegion',
    kind:     'choice',
    question: 'Which part of the Himalayas calls you most?',
    choices:  REGIONS,
  },
  // 3 — Name
  {
    field:       'fullName',
    kind:        'text',
    question:    'What should the circle call you?',
    placeholder: 'Your full name',
    validate:    validate.name,
  },
  // 4 — WhatsApp
  {
    field:       'phone',
    kind:        'tel',
    question:    'Your WhatsApp number — this is our main way to reach you.',
    placeholder: '+91 98765 43210',
    validate:    validate.phone,
  },
  // 5 — Email
  {
    field:       'email',
    kind:        'email',
    question:    'And your email address?',
    placeholder: 'you@example.com',
    validate:    validate.email,
  },
];

// ─── Step grouping (for progress bar) ────────────────────────────────────────

export const STEP_GROUPS = [
  { label: 'Intent',   turns: [0] },
  { label: 'Region',   turns: [1] },
  { label: 'Details',  turns: [2, 3, 4] },
];

export function getStepIndex(turnIndex: number): number {
  for (let i = 0; i < STEP_GROUPS.length; i++) {
    if (STEP_GROUPS[i].turns.includes(turnIndex)) return i;
  }
  return STEP_GROUPS.length - 1;
}

const labelOf = (choices: Choice[], value: string) =>
  choices.find((c) => c.value === value)?.label ?? value;

/** The answers as a readable WhatsApp message, prefilled for the user to send. */
export function applicationMessage(data: FormData): string {
  return [
    'Hi Pahari Yatri, I would like to join the Yatri Circle.',
    '',
    `Name: ${data.fullName}`,
    `Interest: ${labelOf(INTENTS, data.intent)}`,
    `Region: ${labelOf(REGIONS, data.preferredRegion)}`,
    `WhatsApp: ${data.phone}`,
    `Email: ${data.email}`,
  ].join('\n');
}
