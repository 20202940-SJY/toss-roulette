import { useCallback, useEffect, useRef, useState } from "react";
import {restoreSession,observeDocument} from "../sessionStorage";
import { DURATION_MS } from "../roulette";
import {
  advanceSession,
  createSession,
  updateSession,
  type SessionAction,
  type SessionState,
} from "../session";

const STORAGE_KEY = "roulette-education-session-v6-groq";

function readState(): SessionState | null {
  try {
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    // A new visit starts at the introduction. Reloading can resume the current visit.
    if (navigation?.type !== "reload" && navigation?.type !== "back_forward") return null;
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      return restoreSession(stored,Date.now(),!document.hidden);
    }
  } catch {
    // Run in memory when session storage is unavailable.
  }
  return null;
}

function save(state: SessionState | null) {
  try {
    if (state) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* In-memory session is still usable. */
  }
}

export function useSessionManager({ active = true, persistent = true } = {}) {
  const [state, setState] = useState(() => persistent ? readState() : null);
  const latest = useRef(state);
  const dispatch = useCallback((action: SessionAction) => {
    const current = latest.current;
    if (!current) return;
    const next = updateSession(current, action, Date.now());
    if (current === next) return;
    latest.current = next;
    if (persistent) save(next);
    setState(next);
  }, [persistent]);

  useEffect(() => {
    if (active && persistent) save(latest.current);
  }, [active, persistent]);
  useEffect(() => {
    if (!active || !state || state.ended) return;
    const eventAt = Math.min(
      state.startedAt + DURATION_MS,
      state.pending?.revealAt ?? Infinity,
      state.noticeUntil ?? Infinity,
    );
    const tick = () => dispatch({ type: "tick" });
    const visibility = () => dispatch({type:"visibility",visible:!document.hidden});
    const timer = window.setTimeout(tick, Math.max(0, eventAt - Date.now()));
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [active, state?.startedAt, state?.pending, state?.noticeUntil, state?.ended, dispatch]);

  useEffect(() => {
    const current=latest.current;
    if (!active || !current || current.ended) return;
    const next=observeDocument(current,Date.now(),!document.hidden);
    if(next!==current){latest.current=next;if(persistent)save(next);setState(next);}
  }, [active, persistent, state?.noticeUntil, state?.visible]);

  const start = useCallback((aiConsent = false) => {
    if (latest.current && !latest.current.ended) return;
    const next = createSession(Date.now(), aiConsent);
    latest.current = next;
    if (persistent) save(next);
    setState(next);
  }, [persistent]);

  const reset = useCallback(() => {
    latest.current=null;
    if(persistent)save(null);
    setState(null);
  },[persistent]);

  return { state, dispatch, start, reset };
}
