import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchApplication, updateApplication } from "../../api/applications";
import { fetchProducts } from "../../api/products";
import { getErrorMessage } from "../../api/client";
import type { Applicant, Application, Product } from "../../types/api";
import { ContactForm } from "../../components/ContactForm/ContactForm";
import { ProductCard } from "../../components/ProductCard/ProductCard";
import "./ContactPage.css";

export function ContactPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [application, setApplication] = useState<Application | null>(null);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const app = await fetchApplication(id);
        if (!cancelled) {
          setApplication(app);
          setLoadError(null);
        }
      } catch (e) {
        if (!cancelled) setLoadError(getErrorMessage(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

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

  const selectedProduct = useMemo(() => {
    if (!application?.productId || !products?.length) return null;
    return products.find((p) => p.id === application.productId) ?? null;
  }, [application, products]);

  async function handleSave(data: Applicant) {
    if (!id) return;
    setBusy(true);
    setServerError(null);
    try {
      const merged: Applicant = {
        ...application?.applicants[0],
        ...data,
      };
      await updateApplication(id, {
        applicants: [merged],
      });
      navigate("/applications", { state: { applicationId: id } });
    } catch (e) {
      setServerError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (!id) {
    return (
      <p className="contact-page-error" role="alert">
        Missing application.
      </p>
    );
  }

  if (loadError) {
    return (
      <div className="contact-page">
        <p className="contact-page-error" role="alert">
          {loadError}
        </p>
        <Link to="/" className="contact-back">
          Back to rates
        </Link>
      </div>
    );
  }

  if (!application) {
    return (
      <p className="contact-page-loading" aria-live="polite">
        Loading application…
      </p>
    );
  }

  return (
    <div className="contact-page">
      <header className="contact-header">
        <h1 className="contact-title">Your details</h1>
        <p className="contact-lead">
          Application <span className="mono">{application.id}</span> ID — add how
          we can reach you.
        </p>
      </header>
      <div className="contact-panel">
        <div className="contact-form-wrap">
          <ContactForm
            initial={application.applicants[0]}
            submitLabel="Save application"
            busy={busy}
            serverError={serverError}
            onSubmit={handleSave}
          />
        </div>
        <aside className="contact-product" aria-label="Selected product">
          {selectedProduct ? (
            <ProductCard product={selectedProduct} />
          ) : application.productId != null ? (
            <p className="contact-product-missing">
              Product #{application.productId} is no longer available.
            </p>
          ) : (
            <p className="contact-product-missing">
              No product linked to this application.
            </p>
          )}
        </aside>
      </div>
      <p className="contact-meta">
        <Link to="/applications" className="contact-link">
          View my applications
        </Link>
        {" · "}
        <Link to="/" className="contact-link">
          Choose another product
        </Link>
      </p>
    </div>
  );
}
