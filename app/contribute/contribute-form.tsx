'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Feather, Check } from 'lucide-react';
import WhatsAppLink from '@/components/WhatsAppLink';
import { track } from '@/lib/analytics';
import { whatsappLink } from '@/lib/identity';

type State = 'idle' | 'sent' | 'copy';

/** Longest wa.me URL we rely on. Hindi text grows about 9x when URL-encoded. */
const MAX_LINK_LENGTH = 6000;

export default function ContributeForm() {
  const [state, setState] = useState<State>('idle');
  const [form, setForm] = useState({
    title: '',
    authorName: '',
    authorEmail: '',
    chapter: '',
    excerpt: '',
    content: '',
  });

  const [copied, setCopied] = useState(false);
  const copyStory = async () => {
    try {
      await navigator.clipboard.writeText(form.content);
      setCopied(true);
    } catch {
      // Clipboard blocked: the story stays selectable in the box above.
    }
  };

  const set =
    (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const canSubmit = form.title && form.authorName && form.content;

  const intro = [
    'Hi Pahari Yatri, I would like to contribute a story.',
    '',
    `Title: ${form.title}`,
    `Name: ${form.authorName}`,
    form.authorEmail && `Email: ${form.authorEmail}`,
    form.chapter && `Place / trail: ${form.chapter}`,
    form.excerpt && `Intro: ${form.excerpt}`,
  ]
    .filter((line) => line !== '')
    .join('\n');
  const fullMessage = `${intro}\n\n${form.content}`;
  // A long story does not fit in a link, so it is copied and pasted instead.
  const fitsInLink = whatsappLink('contribute', fullMessage).length <= MAX_LINK_LENGTH;
  const message = fitsInLink ? fullMessage : `${intro}\n\nMy story:\n`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    if (!fitsInLink) {
      setState('copy');
      return;
    }
    track('whatsapp_contact_click', { source: 'contribute', path: '/contribute' });
    window.open(whatsappLink('contribute', message), '_blank', 'noopener,noreferrer');
    setState('sent');
  };

  if (state !== 'idle') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-primary/30 bg-primary/5 p-6 sm:p-10 text-center max-w-xl mx-auto"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Check className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-brandSerif font-medium mb-3">
          One last step: send it on WhatsApp.
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          {state === 'copy'
            ? 'Your story is too long to fill in for you. Copy it, open WhatsApp, and paste it after the message.'
            : 'Your story is ready in the chat. Press send there and it reaches us. If WhatsApp did not open, use the button below.'}
        </p>
        {state === 'copy' && (
          <Textarea
            readOnly
            aria-label="Your story"
            className="mt-6 min-h-[140px] rounded-2xl border-border text-left"
            value={form.content}
            onFocus={(e) => e.currentTarget.select()}
          />
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {state === 'copy' && (
            <Button type="button" variant="outline" size="lg" className="rounded-full" onClick={copyStory}>
              {copied ? 'Copied' : 'Copy story'}
            </Button>
          )}
          <Button asChild size="lg" className="rounded-full">
            <WhatsAppLink source="contribute" message={message}>
              Open WhatsApp
            </WhatsAppLink>
          </Button>
        </div>
        <button
          type="button"
          onClick={() => { setState('idle'); setCopied(false); }}
          className="mt-5 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Edit my story
        </button>
      </motion.div>
    );
  }

  const inputCls = 'h-12 rounded-xl border-border';

  return (
    <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-5">
      <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Feather className="h-5 w-5" strokeWidth={1.5} />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Story title</label>
        <Input
          className={inputCls}
          placeholder="A morning at the roofless shrine"
          value={form.title}
          onChange={set('title')}
          required
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label className="text-sm font-medium">Your name</label>
          <Input
            className={inputCls}
            placeholder="Pahari Yatri"
            value={form.authorName}
            onChange={set('authorName')}
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Email <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <Input
            className={inputCls}
            type="email"
            placeholder="hi@pahariyatri.com"
            value={form.authorEmail}
            onChange={set('authorEmail')}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">
          Place / trail <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <Input
          className={inputCls}
          placeholder="e.g. Parashar, Mandi"
          value={form.chapter}
          onChange={set('chapter')}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">
          One-line intro{' '}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <Input
          className={inputCls}
          placeholder="A short line to draw the reader in."
          value={form.excerpt}
          onChange={set('excerpt')}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Your story</label>
        <Textarea
          className="min-h-[180px] rounded-2xl border-border"
          placeholder="Write freely. A trail, a village, a temple bell you still hear. Tell it the way you remember it."
          value={form.content}
          onChange={set('content')}
          required
        />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={!canSubmit}
        className={cn('w-full rounded-full py-6 text-base', !canSubmit && 'opacity-50')}
      >
        Send your story on WhatsApp
      </Button>
      <p className="text-center text-xs text-muted-foreground/60">
        We read every contribution personally. No account, no noise.
      </p>
    </form>
  );
}
