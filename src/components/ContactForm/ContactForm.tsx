import { useEffect, useState } from "react";
import type { Applicant } from "../../types/api";
import "./ContactForm.css";

type Props = {
  initial?: Partial<Applicant> | null;
  submitLabel?: string;
  busy?: boolean;
  serverError?: string | null;
  onSubmit: (data: Applicant) => void | Promise<void>;
};

const empty: Applicant = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
};

export function ContactForm({
  initial,
  submitLabel = "Save",
  busy,
  serverError,
  onSubmit,
}: Props) {
  const [values, setValues] = useState<Applicant>(empty);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setValues({
      firstName: initial?.firstName ?? "",
      lastName: initial?.lastName ?? "",
      email: initial?.email ?? "",
      phone: initial?.phone ?? "",
    });
    setTouched(false);
  }, [initial]);

  const errors: Partial<Record<keyof Applicant, string>> = {};
  if (touched) {
    if (!values.firstName.trim()) errors.firstName = "Required";
    if (!values.lastName.trim()) errors.lastName = "Required";
    if (!values.email.trim()) errors.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      errors.email = "Invalid email";
    if (!values.phone.trim()) errors.phone = "Required";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    const next: Applicant = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
    };
    if (
      !next.firstName ||
      !next.lastName ||
      !next.email ||
      !next.phone ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)
    )
      return;
    await onSubmit(next);
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      {serverError ? (
        <p className="form-banner form-banner-error" role="alert">
          {serverError}
        </p>
      ) : null}
      <div className="form-grid">
        <label className="field">
          <span className="field-label">First name</span>
          <input
            className="field-input"
            name="firstName"
            autoComplete="given-name"
            value={values.firstName}
            onChange={(e) =>
              setValues((v) => ({ ...v, firstName: e.target.value }))
            }
            disabled={busy}
          />
          {errors.firstName ? (
            <span className="field-error">{errors.firstName}</span>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Last name</span>
          <input
            className="field-input"
            name="lastName"
            autoComplete="family-name"
            value={values.lastName}
            onChange={(e) =>
              setValues((v) => ({ ...v, lastName: e.target.value }))
            }
            disabled={busy}
          />
          {errors.lastName ? (
            <span className="field-error">{errors.lastName}</span>
          ) : null}
        </label>
        <label className="field field-span-2">
          <span className="field-label">Email</span>
          <input
            className="field-input"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={(e) =>
              setValues((v) => ({ ...v, email: e.target.value }))
            }
            disabled={busy}
          />
          {errors.email ? (
            <span className="field-error">{errors.email}</span>
          ) : null}
        </label>
        <label className="field field-span-2">
          <span className="field-label">Phone</span>
          <input
            className="field-input"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(e) =>
              setValues((v) => ({ ...v, phone: e.target.value }))
            }
            disabled={busy}
          />
          {errors.phone ? (
            <span className="field-error">{errors.phone}</span>
          ) : null}
        </label>
      </div>
      <button type="submit" className="form-submit" disabled={busy}>
        {busy ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
