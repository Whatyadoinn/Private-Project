import { useEffect } from "react";
import { HashRouter, Link, Routes, Route, useLocation } from "react-router-dom";
import { ShopProvider, useShop } from "./store";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import Home from "./pages/Home";
import Collections from "./pages/Collections";
import Product from "./pages/Product";
import About from "./pages/About";
import Wishlist from "./pages/Wishlist";
import Account from "./pages/Account";
import Admin from "./pages/Admin";
import { Check } from "./components/icons";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function Toasts() {
  const { toasts } = useShop();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <Check />
          {t.message}
        </div>
      ))}
    </div>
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
      <HashRouter>
        <ScrollToTop />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/about" element={<About />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <CartDrawer />
        <Toasts />
      </HashRouter>
    </ShopProvider>
  );
}
