import { useSyncExternalStore } from 'react';

// A deliberately tiny history router. Two kinds of route exist:
//   /                 home
//   /work/<slug>      a case study
// Every case-study path is pre-rendered to its own index.html at build time,
// so deep links return 200 on GitHub Pages.

export type Route = { name: 'home'; hash: string } | { name: 'work'; slug: string };

export function parse(path: string, hash = ''): Route {
  const m = path.match(/^\/work\/([a-z0-9-]+)\/?$/);
  return m ? { name: 'work', slug: m[1] } : { name: 'home', hash };
}

const listeners = new Set<() => void>();
let current = typeof window !== 'undefined' ? window.location.pathname + window.location.hash : '/';

function emit() {
  current = window.location.pathname + window.location.hash;
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') window.addEventListener('popstate', emit);

export function useLocation() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => current,
  );
}

export function useRoute(): Route {
  const loc = useLocation();
  const [path, hash = ''] = loc.split('#');
  return parse(path, hash);
}

type NavigateHook = (to: string, label?: string) => Promise<void>;
let hook: NavigateHook | null = null;

/** The page-transition curtain registers here; it covers, commits, then reveals. */
export function setNavigateHook(fn: NavigateHook | null) {
  hook = fn;
}

/** Push a new URL and notify subscribers (no transition). */
export function commitNavigation(to: string) {
  window.history.pushState({}, '', to);
  emit();
}

export function navigate(to: string, label?: string) {
  if (to === window.location.pathname + window.location.hash) return;
  if (hook) void hook(to, label);
  else commitNavigation(to);
}
