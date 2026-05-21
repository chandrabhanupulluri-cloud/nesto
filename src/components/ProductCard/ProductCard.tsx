import type { Product } from "../../types/api";
import { formatTerm } from "../../lib/mortgage";
import "./ProductCard.css";

type Props = {
  product: Product;
  busy?: boolean;
  onSelect?: (product: Product) => void;
};

export function ProductCard({ product, busy, onSelect }: Props) {
  return (
    <article className="product-card">
      <div className="product-card-head">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-lender">{product.lenderName}</p>
      </div>
      <dl className="product-stats">
        <div>
          <dt className="product-rate-dt">Best rate</dt>
          <dd className="product-rate">{product.rate.toFixed(2)}%</dd>
        </div>
        <div>
          <dt>Term</dt>
          <dd>{formatTerm(product.term)}</dd>
        </div>
        <div>
          <dt>Hold</dt>
          <dd>{product.rateHold.replaceAll("_", " ").toLowerCase()}</dd>
        </div>
      </dl>
      {onSelect ? (
        <button
          type="button"
          className="product-cta"
          disabled={busy}
          aria-busy={busy}
          onClick={() => onSelect(product)}
        >
          {busy ? "Starting…" : "Choose this rate"}
        </button>
      ) : null}
    </article>
  );
}
