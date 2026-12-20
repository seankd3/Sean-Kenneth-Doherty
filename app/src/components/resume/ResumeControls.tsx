'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Warning } from '@/components/Icon';

const allDetails = () => Array.from(document.querySelectorAll<HTMLDetailsElement>('#resume details'));

function openFromHash(hash: string) {
  if (hash.length <= 1) return;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  const details = target instanceof HTMLDetailsElement ? target : target?.querySelector('details');
  if (details instanceof HTMLDetailsElement) details.open = true;
}

/**
 * Every label a button can show, stacked in one grid cell: the button is as
 * wide as its longest label in every state, so changing state moves nothing.
 */
function StableLabel<K extends string>({ labels, shown }: { labels: Record<K, string>; shown: K }) {
  return (
    <span className="grid">
      {(Object.keys(labels) as K[]).map((key) => (
        <span key={key} aria-hidden={key !== shown} className={`col-start-1 row-start-1 ${key === shown ? '' : 'invisible'}`}>
          {labels[key]}
        </span>
      ))}
    </span>
  );
}

/**
 * Opens the <details> named by the URL hash (on load, hashchange, and repeat clicks)
 * and toggles every expandable case study on the page. Hidden (but sized) until
 * JavaScript runs, since it does nothing without it.
 */
export default function ResumeControls() {
  const [ready, setReady] = useState(false);
  const [allOpen, setAllOpen] = useState(false);

  useEffect(() => {
    const sync = () => setAllOpen(allDetails().every((details) => details.open));
    const onHashChange = () => openFromHash(window.location.hash);
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (link && link.pathname === window.location.pathname && link.hash) openFromHash(link.hash);
    };

    onHashChange();
    sync();
    setReady(true);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', onClick);
    document.addEventListener('toggle', sync, true);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', onClick);
      document.removeEventListener('toggle', sync, true);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        const open = !allOpen;
        for (const details of allDetails()) details.open = open;
      }}
      aria-expanded={allOpen}
      className={`button-secondary ${ready ? '' : 'invisible'}`}
    >
      <StableLabel
        labels={{ closed: 'Expand all case studies', open: 'Collapse all case studies' }}
        shown={allOpen ? 'open' : 'closed'}
      />
    </button>
  );
}

type CopyState = 'idle' | 'copied' | 'failed';

export function CopyEmailButton({ email }: { email: string }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (state === 'idle') return;
    const timer = window.setTimeout(() => setState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [state]);

  const Glyph = state === 'copied' ? Check : state === 'failed' ? Warning : Copy;

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setState('copied');
          } catch {
            setState('failed');
          }
        }}
        className={`button-secondary ${ready ? '' : 'invisible'}`}
      >
        <Glyph className={state === 'failed' ? 'text-danger' : undefined} />
        <StableLabel labels={{ idle: 'Copy email', copied: 'Email copied', failed: 'Copy failed' }} shown={state} />
      </button>
      <span className="sr-only" aria-live="polite">
        {state === 'copied' ? `Copied ${email} to clipboard.` : state === 'failed' ? `Could not copy. The address is ${email}.` : ''}
      </span>
    </>
  );
}
