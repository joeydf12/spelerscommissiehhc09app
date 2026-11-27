'use client';
import { useEffect } from 'react';

/*
 * Toegankelijkheid:
 * - useDialog: Escape sluit, focus gaat naar binnen, Tab blijft in de pop-up en de focus keert terug.
 * - useAutoLabel: geeft velden zonder label automatisch een toegankelijke naam (uit het label erboven,
 *   de plaatshouder, de titel of de kop van de kaart). Een veld dat al een eigen label heeft, blijft ongemoeid.
 */

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]):not([hidden]):not([type=file]):not([type=hidden]), textarea:not([disabled]), select:not([disabled]), a[href]';

export function useDialog(ref, onClose) {
  useEffect(() => {
    const prev = document.activeElement;
    const el = ref.current;
    if (el && !el.contains(document.activeElement)) {
      const first = el.querySelector(FOCUSABLE);
      if (first) first.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !el) return;
      const items = [...el.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (prev && prev.focus && document.contains(prev)) prev.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function autoLabel(root) {
  root.querySelectorAll('input:not([type=file]):not([type=checkbox]):not([type=hidden]),textarea,select').forEach((el) => {
    if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label')) return;
    if (el.id && root.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return;
    let t = el.title || '';
    if (!t) {
      const p = el.previousElementSibling;
      if (p && p.tagName === 'LABEL') t = p.textContent;
    }
    if (!t) t = el.getAttribute('placeholder') || '';
    if (!t && el.tagName === 'SELECT') t = el.options[0]?.text || '';
    if (!t) {
      const h = el.closest('.card')?.querySelector('h3');
      t = h ? h.textContent : '';
    }
    if (t) el.setAttribute('aria-label', t.trim());
  });
}

export function useAutoLabel() {
  useEffect(() => {
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => autoLabel(document.body));
    };
    run();
    const mo = new MutationObserver(run);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); cancelAnimationFrame(raf); };
  }, []);
}
