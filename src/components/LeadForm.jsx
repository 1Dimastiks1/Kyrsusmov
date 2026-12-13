import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLeadForm } from "../lib/useLeadForm.js";
import LeadFields from "./LeadFields.jsx";

export default function LeadForm({ className, motionProps, okClass, ok, onSuccess, interest, fields, children }) {
  const [sent, setSent] = useState(false);
  const form = useLeadForm({ interest }, (data, el) => {
    setSent(true);
    onSuccess?.(el);
  });
  return (
    <motion.div {...motionProps} className={className}>
      <form ref={form.ref} onSubmit={form.onSubmit} noValidate>
        {children}
        <LeadFields form={form} {...fields} />
      </form>
      <div role="status">
        <AnimatePresence>
          {sent && (
            <motion.p
              className={okClass}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 14 }}
            >
              {ok}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
