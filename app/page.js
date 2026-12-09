"use client";
import { useState } from "react";

const BRAND = "Homequote"; // change me
const STEPS = ["location", "details", "contact"];
const FIELDS = [
  ["zip", "propertyType"],
  ["yearBuilt", "sqft", "claims"],
  ["firstName", "lastName", "email", "phone", "consent"],
];
const TITLES = [
  "Compare home insurance near you.",
  "Tell us about the home.",
  "Where should we send your offers?",
];

function Field({ label, error, children }) {
  return (
    <div className="field">
      <label>{label}{children}</label>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}

function Pills({ name, value, options, onChange }) {
  return (
    <div className="pills" role="radiogroup">
      {options.map(([v, l]) => (
        <label key={v} className={value === v ? "on" : ""}>
          <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />
          {l}
        </label>
      ))}
    </div>
  );
}

function House({ step }) {
  const draw = (min) => ({ strokeDashoffset: step >= min ? 0 : 1 });
  return (
    <svg viewBox="0 0 400 320" className="house" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 282H380" pathLength="1" />
      <g className="part" pathLength="1">
        <path className="p" pathLength="1" d="M90 282V152H310V282" style={draw(1)} />
        <path className="p" pathLength="1" d="M185 282V222H225V282" style={draw(1)} />
        <path className="p" pathLength="1" d="M70 156L200 58L330 156" style={draw(2)} />
        <path className="p" pathLength="1" d="M262 102V70H290V120" style={draw(2)} />
        <rect x="118" y="180" width="42" height="42" className={"win" + (step >= 3 ? " lit" : "")} />
        <rect x="250" y="180" width="42" height="42" className={"win" + (step >= 3 ? " lit" : "")} />
      </g>
    </svg>
  );
}

export default function Page() {
  const [step, setStep] = useState(0);
  const [d, setD] = useState({ propertyType: "house", claims: "none", consent: false });
  const [errs, setErrs] = useState({});
  const [id, setId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");
  const set = (k, v) => setD((p) => ({ ...p, [k]: v }));
  const bind = (k) => ({ value: d[k] ?? "", onChange: (e) => set(k, e.target.value) });

  async function next(e) {
    e.preventDefault();
    setBusy(true); setErrs({}); setFail("");
    const data = Object.fromEntries(FIELDS[step].map((k) => [k, d[k]]));
    const utm = Object.fromEntries(new URLSearchParams(window.location.search));
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, step: STEPS[step], data, utm, website: d.website || "" }),
      });
      const j = await res.json();
      if (!res.ok) {
        if (j.errors) setErrs(j.errors);
        else setFail(j.error || "Something went wrong. Try again.");
        return;
      }
      setId(j.id);
      setStep(step + 1);
    } catch {
      setFail("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="top"><span className="brand">{BRAND}</span><span>Free. No obligation.</span></header>
      <main className="hero">
        <section>
          {step < 3 ? (
            <>
              <h1>{TITLES[step]}</h1>
              <p className="sub">Step {step + 1} of 3. Takes about a minute.</p>
              <form onSubmit={next} noValidate className="card">
                <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" onChange={(e) => set("website", e.target.value)} />
                {step === 0 && (
                  <>
                    <Field label="Your ZIP code" error={errs.zip}>
                      <input inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="e.g. 78701" {...bind("zip")} />
                    </Field>
                    <Field label="Property type" error={errs.propertyType}>
                      <Pills name="pt" value={d.propertyType} onChange={(v) => set("propertyType", v)} options={[["house", "House"], ["condo", "Condo"]]} />
                    </Field>
                  </>
                )}
                {step === 1 && (
                  <>
                    <div className="row">
                      <Field label="Year built" error={errs.yearBuilt}><input inputMode="numeric" maxLength={4} placeholder="1998" {...bind("yearBuilt")} /></Field>
                      <Field label="Square feet" error={errs.sqft}><input inputMode="numeric" placeholder="1800" {...bind("sqft")} /></Field>
                    </div>
                    <Field label="Home insurance claims in the last 5 years" error={errs.claims}>
                      <Pills name="cl" value={d.claims} onChange={(v) => set("claims", v)} options={[["none", "None"], ["1", "One"], ["2+", "Two or more"]]} />
                    </Field>
                  </>
                )}
                {step === 2 && (
                  <>
                    <div className="row">
                      <Field label="First name" error={errs.firstName}><input autoComplete="given-name" {...bind("firstName")} /></Field>
                      <Field label="Last name" error={errs.lastName}><input autoComplete="family-name" {...bind("lastName")} /></Field>
                    </div>
                    <Field label="Email" error={errs.email}><input type="email" autoComplete="email" {...bind("email")} /></Field>
                    <Field label="Phone" error={errs.phone}><input type="tel" autoComplete="tel" {...bind("phone")} /></Field>
                    <div className="field">
                      <label className="check">
                        <input type="checkbox" checked={d.consent} onChange={(e) => set("consent", e.target.checked)} />
                        <span>I agree to the Terms of Use and Privacy Policy, and that my details may be shared with marketing partners who may contact me by phone, text or email about home insurance. {/* Replace with your counsel-approved consent language */}</span>
                      </label>
                      {errs.consent && <p className="err" role="alert">{errs.consent}</p>}
                    </div>
                  </>
                )}
                {fail && <p className="err" role="alert">{fail}</p>}
                <div className="actions">
                  {step > 0 && <button type="button" className="ghost" onClick={() => setStep(step - 1)}>Back</button>}
                  <button className="btn" disabled={busy}>{busy ? "Saving..." : step === 2 ? "Get my quotes" : "Continue"}</button>
                </div>
              </form>
            </>
          ) : (
            <div className="card done">
              <h1>You're all set, {d.firstName}.</h1>
              <p>We've sent your details to insurers covering {d.zip}. Expect offers by email or phone soon.</p>
            </div>
          )}
        </section>
        <House step={step} />
      </main>
    </>
  );
}
