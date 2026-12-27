'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from './LanguageProvider';

const repo = 'harshitgupta31415/backend-fieldguide';
const ttl = 5 * 60 * 1000;

export default function GitHubStar() {
  const { language } = useLanguage();
  const [count, setCount] = useState(null);
  useEffect(() => {
    let next = 0;
    let request;
    async function refresh() {
      if (document.hidden || Date.now() < next) return;
      next = Date.now() + ttl;
      request = new AbortController();
      const timeout = setTimeout(() => request.abort(), 8000);
      try {
        const response = await fetch('https://api.github.com/repos/' + repo, {
          credentials: 'omit', referrerPolicy: 'no-referrer', signal: request.signal,
        });
        if (!response.ok) return;
        const { stargazers_count: value } = await response.json();
        if (Number.isSafeInteger(value) && value >= 0 && !request.signal.aborted) setCount(value);
      } catch { /* The link works independently of the counter. */ }
      finally { clearTimeout(timeout); }
    }
    refresh();
    const interval = setInterval(refresh, ttl);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(interval);
      request?.abort();
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return (
    <a className="fieldguide-star" href={'https://github.com/' + repo} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 18l-6.2 3.1L7 14.2 2 9.3l6.9-1Z"/></svg>
      {language === 'hinglish' ? 'GitHub pe star karein' : 'Star on GitHub'}
      {count !== null && <span>{count.toLocaleString('en')}</span>}
    </a>
  );
}
