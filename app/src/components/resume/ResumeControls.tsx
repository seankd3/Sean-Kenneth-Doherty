'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';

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
 * Opens the <details> named by the URL hash (on load, hashchange, and repeat clicks)
 * and toggles every expandable case study on the page.
 */
export default function ResumeControls({ className }: { className: string }) {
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
      className={`${className} ${ready ? '' : 'invisible'}`}
    >
      {allOpen ? 'Collapse all case studies' : 'Expand all case studies'}
    </button>
  );
}

export function CopyEmailButton({ email, className }: { email: string; className: string }) {
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          } catch {
            window.location.href = `mailto:${email}`;
          }
        }}
        className={`${className} ${ready ? '' : 'invisible'}`}
      >
        {copied ? <Check aria-hidden size={14} /> : <Copy aria-hidden size={14} />}
        {copied ? 'Email copied' : 'Copy email'}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `Copied ${email} to clipboard.` : ''}
      </span>
    </>
  );
}
