import { Link } from "react-router-dom";
import { useShop } from "../store";
import { PRODUCTS } from "../data/products";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import { Heart } from "../components/icons";

export default function Wishlist() {
  const { wishlist } = useShop();
  const saved = PRODUCTS.filter((p) => wishlist.includes(p.id));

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
          <div className="empty" style={{ marginBottom: 90 }}>
            <Heart style={{ width: 46, height: 46, color: "rgba(201,162,75,.55)", margin: "0 auto 20px" }} />
            <h3>Nothing saved yet</h3>
            <p>Tap the heart on any piece to keep it here. Your wishlist stays with you on this device.</p>
            <Link to="/collections" className="btn btn-gold">
              Explore the Collection
            </Link>
          </div>
        ) : (
          <>
            <div className="results-line" style={{ marginBottom: 26 }}>
              <span>
                {saved.length} {saved.length === 1 ? "piece" : "pieces"} saved
              </span>
              <Link to="/collections" style={{ color: "var(--gold-2)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", borderBottom: "1px solid rgba(201,162,75,.4)", paddingBottom: 2 }}>
                Continue shopping
              </Link>
            </div>
            <div className="product-grid" style={{ paddingBottom: 90 }}>
              {saved.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 70}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
