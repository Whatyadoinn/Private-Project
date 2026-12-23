import { Link } from "react-router-dom";
import { useShop } from "../store";
import { formatINR } from "../data/products";
import { Heart, Star } from "./icons";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const wished = wishlist.includes(product.id);
  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : null;
  const defaultSize = sizes ? sizes[Math.floor(sizes.length / 2)] : "Default";
  const badgeText = product.badge || (product.isNew ? "New" : "");
  const off = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  const soldOut = Number(product.stock) <= 0;

  return (
    <article className="p-card">
      <div className="p-media">
        <Link to={`/product/${product.id}`} aria-label={product.name}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        <div className="p-media-shade" />
        {off > 0 && <span className="p-badge sale">Save {off}%</span>}
        {badgeText && (
          <span className={`p-badge top ${badgeText.toLowerCase() === "new" ? "new" : ""}`}>{badgeText}</span>
        )}
        {product.readyToShip && <span className="p-ready">Ready to ship</span>}
        <button
          type="button"
          className={`p-wish ${wished ? "on" : ""}`}
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wished}
        >
          <Heart filled={wished} />
        </button>
        <div className="p-quick">
          <button type="button" disabled={soldOut} onClick={() => addToCart(product.id, defaultSize, 1)}>
            {soldOut ? "Sold Out" : `Add to bag — ${formatINR(product.price)}`}
          </button>
        </div>
      </div>
      <div className="p-info">
        <span className="p-cat">{product.category}</span>
        <Link to={`/product/${product.id}`} className="p-name">
          {product.name}
        </Link>
        <p className="p-note">{product.note}</p>
        <div className="p-foot">
          <span className="p-price">
            <span className="p-sale-label">Sale price</span>
            {formatINR(product.price)}
            {product.compareAt && <span className="p-compare">{formatINR(product.compareAt)}</span>}
          </span>
          <span className="p-stars">
            <Star filled style={{ width: 12, height: 12 }} /> {Number(product.rating || 0).toFixed(1)}
            <span>({product.reviews || 0})</span>
          </span>
        </div>
      </div>
    </article>
  );
}
