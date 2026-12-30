import { lazy, Suspense, useEffect } from "react";
import { HashRouter, Link, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ShopProvider, useShop } from "./store";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import CookieBanner from "./components/CookieBanner";
import Home from "./pages/Home";

const Collections = lazy(() => import("./pages/Collections"));
const Bridal = lazy(() => import("./pages/Bridal"));
const Product = lazy(() => import("./pages/Product"));
const About = lazy(() => import("./pages/About"));
const Legal = lazy(() => import("./pages/Legal"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Auth = lazy(() => import("./pages/Auth"));
const Admin = lazy(() => import("./pages/Admin"));
import { Check } from "./components/icons";
import { EASE } from "./motion";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function RecoveryRedirect() {
  const { recoveryMode } = useShop();
  const navigate = useNavigate();
  useEffect(() => {
    if (recoveryMode) navigate("/account");
  }, [recoveryMode, navigate]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE }}
    >
      <Suspense fallback={<div className="page" aria-busy="true" />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/bridal" element={<Bridal />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/about" element={<About />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/privacy" element={<Legal />} />
          <Route path="/terms" element={<Legal />} />
          <Route path="/refund" element={<Legal />} />
          <Route path="/cookies" element={<Legal />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/account" element={<Auth />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </motion.div>
  );
}

function Toasts() {
  const { toasts } = useShop();
  return (
    <div className="toasts" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            className="toast"
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <Check />
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function ChatNow() {
  return (
    <motion.a
      className="chat-now"
      href="https://wa.me/911832345678?text=Hello%20ZARMAH%C3%89%20team%2C%20I%20would%20like%20to%20enquire%20now"
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, y: 24, scale: 0.9 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: "spring", stiffness: 260, damping: 22, delay: 0.6 },
      }}
      whileHover={{ scale: 1.05, transition: { type: "spring", stiffness: 420, damping: 20 } }}
      whileTap={{ scale: 0.96 }}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.4c.1-.2.2-.3.2-.5s0-.4-.1-.5c-.1-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.5 4 .6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1 0-.1-.2-.2-.4-.3Z" />
      </svg>
      <span>Chat Now</span>
    </motion.a>
  );
}

function NotFound() {
  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div className="eyebrow">404</div>
          <h1>
            This page has <em>wandered off</em>
          </h1>
          <p>The page you are looking for does not exist, but the collection is right this way.</p>
          <div style={{ marginTop: 30 }}>
            <Link to="/" className="btn btn-gold">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <ScrollToTop />
          <RecoveryRedirect />
          <a className="skip-link" href="#main-content">Skip to content</a>
          <Navbar />
          <main id="main-content">
            <AnimatedRoutes />
          </main>
          <Footer />
          <CartDrawer />
          <CookieBanner />
          <ChatNow />
          <Toasts />
        </HashRouter>
      </MotionConfig>
    </ShopProvider>
  );
}
