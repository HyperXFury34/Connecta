import React, { useMemo, useState } from "react";

type RequestType =
  | "General question"
  | "Book an appointment"
  | "Property showing"
  | "Referral request";

type ReferralCategory =
  | "Lender"
  | "Inspector"
  | "Painter"
  | "Plumber"
  | "Roofer"
  | "Title"
  | "Stager"
  | "Cleaner"
  | "Handyman"
  | "Other";

interface RealtorUniversalFormProps {
  className?: string;
  schedulerUrl?: string;
  referralCategories?: ReferralCategory[];
  requireConsent?: boolean;
}

const DEFAULT_CATEGORIES: ReferralCategory[] = [
  "Lender",
  "Inspector",
  "Painter",
  "Plumber",
  "Roofer",
  "Title",
  "Stager",
  "Cleaner",
  "Handyman",
  "Other",
];

export default function RealtorUniversalForm({
  className,
  schedulerUrl,
  referralCategories = DEFAULT_CATEGORIES,
  requireConsent = true,
}: RealtorUniversalFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [requestType, setRequestType] = useState<RequestType>("General question");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);

  const [category, setCategory] = useState<ReferralCategory | "">("");
  const [cityZip, setCityZip] = useState("");
  const [urgency, setUrgency] = useState("This week");
  const [disclosure, setDisclosure] = useState(false);

  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isReferral = requestType === "Referral request";
  const requiresConsent = requireConsent === true;

  const validationErrors = useMemo(() => {
    const errs: Record<string, string> = {};

    if (!name.trim()) errs.name = "Name is required.";
    if (!email.trim()) errs.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter a valid email.";
    if (!requestType) errs.requestType = "Select a request type.";
    if (isReferral) {
      if (!category) errs.category = "Select a referral category.";
      if (!cityZip.trim()) errs.cityZip = "Enter a city or ZIP.";
      if (!disclosure) errs.disclosure = "You must acknowledge the referral disclosure.";
    }
    if (requiresConsent && !consent) errs.consent = "Consent is required.";

    return errs;
  }, [name, email, requestType, isReferral, category, cityZip, disclosure, consent, requiresConsent]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (website.trim().length > 0) return; // bot trap

    const errs = validationErrors;
    if (Object.keys(errs).length > 0) {
      setErrorMsg("Please fix the highlighted fields.");
      return;
    }

    try {
      setSubmitting(true);

      // COMMENTED OUT: backend calls (can be restored later)
      /*
      await fetch("/api/leads", { ... });
      if (isReferral) {
        const res = await fetch("/api/referrals", { ... });
        const data = await res.json();
        await fetch(`/api/referrals/${data.id}/send`, { method: "POST" });
      }
      */

      if (isReferral) {
        setSuccessMsg(
          "Referral request captured (no backend call). Imagine we just sent you 3 vendors!"
        );
      } else if (requestType === "Book an appointment" && schedulerUrl) {
        setSuccessMsg("Great! Redirecting you to our booking page…");
        setTimeout(() => {
          window.location.href = schedulerUrl;
        }, 600);
      } else {
        setSuccessMsg("Thanks! We received your message.");
      }

      setMessage("");
      setRequestType("General question");
      setCategory("");
      setCityZip("");
      setUrgency("This week");
      setDisclosure(false);
      setConsent(false);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={"max-w-2xl mx-auto " + (className ?? "")}>
      <div className="rounded-2xl border border-gray-200 shadow-sm p-6 bg-white">
        <h2 className="text-2xl font-semibold tracking-tight">How can we help?</h2>
        <p className="text-sm text-gray-500 mt-1">
          Questions, appointments, showings, or referrals.
        </p>

        {successMsg && (
          <div className="mt-4 rounded-md bg-green-50 border border-green-200 p-3 text-green-800 text-sm">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mt-4 rounded-md bg-red-50 border border-red-200 p-3 text-red-800 text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {/* Honeypot */}
          <div className="hidden">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {/* Name + Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="name">
                Name<span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                className={
                  "mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 " +
                  (validationErrors.name ? "border-red-400 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {validationErrors.name && (
                <p className="mt-1 text-xs text-red-600">{validationErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="email">
                Email<span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                className={
                  "mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 " +
                  (validationErrors.email ? "border-red-400 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {validationErrors.email && (
                <p className="mt-1 text-xs text-red-600">{validationErrors.email}</p>
              )}
            </div>
          </div>

          {/* Phone + Request Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="phone">
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="requestType">
                Request Type<span className="text-red-500">*</span>
              </label>
              <select
                id="requestType"
                className={
                  "mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 " +
                  (validationErrors.requestType ? "border-red-400 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }
                value={requestType}
                onChange={(e) => setRequestType(e.target.value as RequestType)}
              >
                {([
                  "General question",
                  "Book an appointment",
                  "Property showing",
                  "Referral request",
                ] as RequestType[]).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {validationErrors.requestType && (
                <p className="mt-1 text-xs text-red-600">{validationErrors.requestType}</p>
              )}
            </div>
          </div>

          {/* Referral Section */}
          {isReferral && (
            <div className="rounded-xl border border-gray-200 p-4 bg-gray-50">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700" htmlFor="category">
                    Category<span className="text-red-500">*</span>
                  </label>
                  <select
                    id="category"
                    className={
                      "mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 " +
                      (validationErrors.category ? "border-red-400 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                    }
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ReferralCategory)}
                  >
                    <option value="">Select a category</option>
                    {referralCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {validationErrors.category && (
                    <p className="mt-1 text-xs text-red-600">{validationErrors.category}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700" htmlFor="cityZip">
                    City or ZIP<span className="text-red-500">*</span>
                  </label>
                  <input
                    id="cityZip"
                    type="text"
                    className={
                      "mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 " +
                      (validationErrors.cityZip ? "border-red-400 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                    }
                    value={cityZip}
                    onChange={(e) => setCityZip(e.target.value)}
                  />
                  {validationErrors.cityZip && (
                    <p className="mt-1 text-xs text-red-600">{validationErrors.cityZip}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700" htmlFor="urgency">
                    Urgency
                  </label>
                  <select
                    id="urgency"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value)}
                  >
                    <option>Today</option>
                    <option>48 hours</option>
                    <option>This week</option>
                  </select>
                </div>
              </div>

              <div className="mt-3">
                <label className="inline-flex items-start gap-2">
                  <input
                    type="checkbox"
                    className={
                      "mt-1 h-4 w-4 rounded border-gray-300 " +
                      (validationErrors.disclosure ? "border-red-400" : "")
                    }
                    checked={disclosure}
                    onChange={(e) => setDisclosure(e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">
                    I understand I will receive three independent options and must perform my own due diligence.
                  </span>
                </label>
                {validationErrors.disclosure && (
                  <p className="mt-1 text-xs text-red-600">{validationErrors.disclosure}</p>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="message">
              Message / Notes
            </label>
            <textarea
              id="message"
              rows={4}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
              placeholder={
                isReferral
                  ? "Add any details that could help us match vendors (budget, timing, special considerations)…"
                  : "Share a bit more context so we can help faster…"
              }
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {/* Consent */}
          {requiresConsent && (
            <div>
              <label className="inline-flex items-start gap-2">
                <input
                  type="checkbox"
                  className={
                    "mt-1 h-4 w-4 rounded border-gray-300 " +
                    (validationErrors.consent ? "border-red-400" : "")
                  }
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span className="text-sm text-gray-700">
                  I agree to receive email/SMS updates about my request.
                </span>
              </label>
              {validationErrors.consent && (
                <p className="mt-1 text-xs text-red-600">{validationErrors.consent}</p>
              )}
            </div>
          )}

          {/* Submit */}
          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-white font-medium shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit"}
            </button>
            <p className="text-xs text-gray-500">
              Your info is kept private and used only to handle this request.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
