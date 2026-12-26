import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "../store";
import ProductCard from "../components/ProductCard";
import { EASE } from "../motion";
import { Heart } from "../components/icons";

export default function Wishlist() {
  const { wishlist, products } = useShop();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div className="crumb">
            <Link to="/">Home</Link>
            <i>✦</i>
            <span>Wishlist</span>
          </div>
          <h1>
            Saved <em>with love</em>
          </h1>
          <p>Your favourite pieces, kept here for when the moment is right.</p>
          <div className="rule" />
        </div>

        {saved.length === 0 ? (
          <motion.div
            className="empty"
            style={{ marginBottom: 90 }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <Heart style={{ width: 46, height: 46, color: "rgba(181, 154, 118,.55)", margin: "0 auto 20px" }} />
            <h3>Nothing saved yet</h3>
            <p>Tap the heart on any piece to keep it here. Your wishlist stays with you on this device.</p>
            <Link to="/collections" className="btn btn-gold">
              Explore the Collection
            </Link>
          </motion.div>
        ) : (
          <>
            <div className="results-line" style={{ marginBottom: 26 }}>
              <span>
                {saved.length} {saved.length === 1 ? "piece" : "pieces"} saved
              </span>
              <Link to="/collections" style={{ color: "var(--gold-2)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", borderBottom: "1px solid rgba(181, 154, 118,.4)", paddingBottom: 2 }}>
                Continue shopping
              </Link>
            </div>
            <div className="product-grid" style={{ paddingBottom: 90 }}>
              <AnimatePresence mode="popLayout">
                {saved.map((p, i) => (
                  <motion.div
                    key={p.id}
                    layout
                    className="reveal"
                    initial={{ opacity: 0, y: 18, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.5, ease: EASE, delay: (i % 4) * 0.06 }}
                  >
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
