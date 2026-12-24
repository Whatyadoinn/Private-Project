import { motion, useReducedMotion } from "framer-motion";
import { EASE } from "../motion";

// Scroll reveal powered by Framer Motion. `delay` stays in milliseconds.
export default function Reveal({ children, delay = 0, className = "", y = 28, once = true }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={`reveal ${className}`}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay: delay / 1000 }}
    >
      {children}
    </motion.div>
  );
}
