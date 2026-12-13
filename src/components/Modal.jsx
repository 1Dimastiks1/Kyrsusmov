import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { closeModal, lockScroll, modalStore, useModal } from "../lib/store.js";
import { useLeadForm } from "../lib/useLeadForm.js";
import LeadFields from "./LeadFields.jsx";
import { Button } from "@astryxdesign/core/Button";
import { ease } from "../lib/motion.js";

function ModalForm({ interest, btnText, onDone }) {
  const form = useLeadForm({ interest }, onDone);
  return (
    <form ref={form.ref} onSubmit={form.onSubmit} noValidate>
      <LeadFields form={form} submit={btnText} />
    </form>
  );
}

export default function Modal({ eyebrow, defaultInterest = "Консультація", defaultTitle, text, prefix, btnText, doneTitle, doneText, onSuccess }) {
  const { open, title, interest, done } = useModal();
  const boxRef = useRef(null);
  const lastFocus = useRef(null);
  const onDone = (data, el) => {
    onSuccess?.(el);
    modalStore.set({ done: true });
  };

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    lockScroll(true);
    const t = setTimeout(() => boxRef.current?.querySelector("input:not([type=hidden])")?.focus(), 350);
    const onKey = (e) => e.key === "Escape" && closeModal();
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      lockScroll(false);
      lastFocus.current?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className={`modal is-open${done ? " is-done" : ""}`} role="dialog" aria-modal="true" aria-labelledby={`${prefix}-title`}>
          <motion.div className="modal__overlay" onClick={closeModal} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} />
          <motion.div
            ref={boxRef}
            className="modal__box"
            data-lenis-prevent
            initial={{ opacity: 0, y: 40, scale: 0.96, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 24, scale: 0.97, filter: "blur(6px)" }}
            transition={{ duration: 0.6, ease }}
          >
            <button className="modal__close" onClick={closeModal} aria-label="Закрити">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
            {!done && (
              <>
                <p className="modal__eyebrow">{eyebrow}</p>
                <h2 className="modal__title" id={`${prefix}-title`}>{title || defaultTitle}</h2>
                <p className="modal__text">{text}</p>
                <ModalForm interest={interest || defaultInterest} btnText={btnText} onDone={onDone} />
              </>
            )}
            {done && (
              <motion.div className="modal__success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }}>
                <div className="modal__success-icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12l5 5L20 7" /></svg></div>
                <h3 className="modal__done-title">{doneTitle}</h3>
                <p className="modal__text" style={{ display: "block" }}>{doneText}</p>
                <Button label="Чудово" variant="primary" size="lg" onClick={closeModal} />
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
