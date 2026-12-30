import { useLocation } from "react-router-dom";
import { useShop } from "./store";

// True when the open page belongs to the wine bridal section.
export default function useWineRoute() {
  const { pathname } = useLocation();
  const { products } = useShop();

  if (pathname === "/bridal") return true;

  if (pathname.startsWith("/product/")) {
    const id = decodeURIComponent(pathname.slice("/product/".length));
    const product = products.find((p) => p.id === id);
    return product?.category === "Bridal";
  }

  return false;
}
