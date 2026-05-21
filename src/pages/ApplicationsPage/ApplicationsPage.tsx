import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  fetchApplications,
  updateApplication,
} from "../../api/applications";
import { fetchProducts } from "../../api/products";
import { getErrorMessage } from "../../api/client";
import type { Applicant, Application, Product } from "../../types/api";
import { isApplicationComplete } from "../../lib/mortgage";
import { ContactForm } from "../../components/ContactForm/ContactForm";
import { ProductCard } from "../../components/ProductCard/ProductCard";
import { Toast } from "../../components/Toast/Toast";
import "./ApplicationsPage.css";

type ContactNavState = { applicationId?: string };

export function ApplicationsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const appliedContactNav = useRef(false);
  const [items, setItems] = useState<Application[] | null>(null);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const dismissToast = useCallback(() => setToast(null), []);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchApplications();
      setItems(data);
      setLoadError(null);
      return data;
    } catch (e) {
      setLoadError(getErrorMessage(e));
      return null;
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchProducts();
        if (!cancelled) setProducts(data);
      } catch {
        if (!cancelled) setProducts([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const complete = useMemo(
    () => (items ?? []).filter(isApplicationComplete),
    [items],
  );

  const selected = useMemo(
    () => complete.find((a) => a.id === selectedId) ?? null,
    [complete, selectedId],
  );

  const selectedProduct = useMemo(() => {
    if (!selected?.productId || !products?.length) return null;
    return products.find((p) => p.id === selected.productId) ?? null;
  }, [selected, products]);

  useEffect(() => {
    if (!complete.length) {
      setSelectedId(null);
      return;
    }
    const fromContact = (location.state as ContactNavState | null)
      ?.applicationId;
    if (
      !appliedContactNav.current &&
      fromContact &&
      complete.some((a) => a.id === fromContact)
    ) {
      appliedContactNav.current = true;
      setSelectedId(fromContact);
      setToast("Application saved");
      navigate(location.pathname, { replace: true, state: null });
      return;
    }
    if (!selectedId || !complete.some((a) => a.id === selectedId)) {
      setSelectedId(complete[0].id);
    }
  }, [complete, selectedId, location.pathname, location.state, navigate]);

  function selectApplication(id: string) {
    setSelectedId(id);
    setServerError(null);
  }

  async function handleSave(data: Applicant) {
    if (!selected) return;
    setBusy(true);
    setServerError(null);
    try {
      const merged: Applicant = {
        ...selected.applicants[0],
        ...data,
      };
      await updateApplication(selected.id, { applicants: [merged] });
      await refresh();
      setToast("Application updated");
    } catch (e) {
      setServerError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (loadError && !items) {
    return (
      <div className="applications-page">
        <p className="applications-error" role="alert">
          {loadError}
        </p>
        <button type="button" className="applications-retry" onClick={refresh}>
          Try again
        </button>
      </div>
    );
  }

  if (!items) {
    return (
      <p className="applications-loading" aria-live="polite">
        Loading applications…
      </p>
    );
  }

  return (
    <div className="applications-page">
      <Toast message={toast} onDismiss={dismissToast} />
      <header className="applications-header">
        <h1 className="applications-title">My applications</h1>
        <p className="applications-lead">
          Completed applications only — select one to review or update.
        </p>
      </header>
      {loadError ? (
        <p className="applications-inline-error" role="alert">
          {loadError}
        </p>
      ) : null}
      {complete.length === 0 ? (
        <div className="applications-empty">
          <p>No completed applications yet.</p>
          <p className="applications-empty-hint">
            <Link to="/" className="applications-start-link">
              Pick a rate and save your contact info
            </Link>{" "}
            to see it here.
          </p>
        </div>
      ) : (
        <div className="applications-split">
          <aside className="applications-list-wrap" aria-label="Applications">
            <ul className="applications-list">
              {complete.map((app) => {
                const a = app.applicants[0];
                const label = `${a.firstName} ${a.lastName}`;
                const active = app.id === selectedId;
                return (
                  <li key={app.id}>
                    <button
                      type="button"
                      className={
                        active
                          ? "applications-list-item applications-list-item-active"
                          : "applications-list-item"
                      }
                      onClick={() => selectApplication(app.id)}
                    >
                      <span className="applications-list-name">{label}</span>
                      <span className="applications-list-sub mono">
                        {app.id}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
          <div className="applications-detail">
            {selected ? (
              <>
                <div className="applications-detail-panel">
                  <div className="applications-detail-head">
                    <h2 className="applications-detail-title">
                      {selected.applicants[0].firstName}{" "}
                      {selected.applicants[0].lastName}
                    </h2>
                    <dl className="applications-meta">
                      <div>
                        <dt>Application ID</dt>
                        <dd className="mono">{selected.id}</dd>
                      </div>
                      <div>
                        <dt>Type</dt>
                        <dd>{selected.type}</dd>
                      </div>
                      <div>
                        <dt>Email</dt>
                        <dd>{selected.applicants[0].email}</dd>
                      </div>
                      <div>
                        <dt>Phone</dt>
                        <dd>{selected.applicants[0].phone}</dd>
                      </div>
                      <div>
                        <dt>Started</dt>
                        <dd>
                          {new Date(selected.createdAt).toLocaleString()}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <aside
                    className="applications-product"
                    aria-label="Selected product"
                  >
                    {selectedProduct ? (
                      <ProductCard product={selectedProduct} />
                    ) : selected.productId != null ? (
                      <p className="applications-product-missing">
                        Product #{selected.productId} is no longer available.
                      </p>
                    ) : (
                      <p className="applications-product-missing">
                        No product linked to this application.
                      </p>
                    )}
                  </aside>
                </div>
                <ContactForm
                  key={selected.id}
                  initial={selected.applicants[0]}
                  submitLabel="Update application"
                  busy={busy}
                  serverError={serverError}
                  onSubmit={handleSave}
                />
              </>
            ) : (
              <p className="applications-none-selected">
                Select an application.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
