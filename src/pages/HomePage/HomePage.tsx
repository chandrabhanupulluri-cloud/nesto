import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchProducts } from "../../api/products";
import { createApplication } from "../../api/applications";
import { getErrorMessage } from "../../api/client";
import { productsForType } from "../../lib/mortgage";
import type { Product } from "../../types/api";
import { ProductCard } from "../../components/ProductCard/ProductCard";
import "./HomePage.css";

export function HomePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [startingId, setStartingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchProducts();
        if (!cancelled) {
          setProducts(data);
          setLoadError(null);
        }
      } catch (e) {
        if (!cancelled) setLoadError(getErrorMessage(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fixedProducts = useMemo(
    () => (products ? productsForType(products, "FIXED") : []),
    [products],
  );
  const variableProducts = useMemo(
    () => (products ? productsForType(products, "VARIABLE") : []),
    [products],
  );

  const selectProduct = useCallback(
    async (product: Product) => {
      setStartingId(product.id);
      try {
        const app = await createApplication({ productId: product.id });
        navigate(`/applications/${app.id}/contact`, { replace: false });
      } catch (e) {
        setLoadError(getErrorMessage(e));
      } finally {
        setStartingId(null);
      }
    },
    [navigate],
  );

  if (loadError && !products) {
    return (
      <div className="page-home">
        <header className="page-hero">
          <h1 className="page-title">Nesto Mortgage Rates - Lowest rates, first try</h1>
          <p className="page-lead">
            Compare our best variable and fixed mortgages
          </p>
        </header>
        <p className="page-error" role="alert">
          {loadError}
        </p>
      </div>
    );
  }

  if (!products) {
    return (
      <div className="page-home">
        <p className="page-loading" aria-live="polite">
          Loading rates…
        </p>
      </div>
    );
  }

  return (
    <div className="page-home">
      <header className="page-hero">
        <h1 className="page-title">Nesto Mortgage Rates - Lowest rates!</h1>
      </header>
      {loadError ? (
        <p className="page-inline-error" role="alert">
          {loadError}
        </p>
      ) : null}
      <div className="rate-section-container">
      <section className="rate-section" aria-labelledby="fixed-heading">
        <div className="rate-section-head">
          <h2 id="fixed-heading" className="rate-section-title">
            Best fixed
          </h2>
          <p className="rate-section-desc">
            Lowest advertised rate among fixed products.
          </p>
        </div>
        <div className="product-grid">
          {fixedProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              busy={startingId === p.id}
              onSelect={selectProduct}
            />
          ))}
        </div>
      </section>
      <section className="rate-section" aria-labelledby="variable-heading">
        <div className="rate-section-head">
          <h2 id="variable-heading" className="rate-section-title">
            Best variable
          </h2>
          <p className="rate-section-desc">
            Lowest advertised rate among variable products.
          </p>
        </div>
        <div className="product-grid">
          {variableProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              busy={startingId === p.id}
              onSelect={selectProduct}
            />
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
