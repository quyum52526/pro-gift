"use client";

import { useState, type FormEvent } from "react";

import { WhatsAppIcon } from "@/components/product/whatsapp-icon";
import { trackWhatsAppClick } from "@/lib/analytics";
import { buildCorporateInquiryWhatsAppUrl } from "@/lib/whatsapp";

const DELIVERY_AREAS = [
  "Agrabad",
  "CEPZ",
  "Nasirabad",
  "GEC / CDA Avenue",
  "Halishahar",
  "Other",
] as const;

const GIFT_CATEGORIES = [
  "Executive Gift Box",
  "Leather Diary & Pen",
  "Thermal Bottle / Mug",
  "Tech & Power Bank",
  "Awards & Crests",
  "Promotional Items",
] as const;

const QUANTITY_OPTIONS = [
  "50–100 pcs",
  "100–300 pcs",
  "300–500 pcs",
  "500+ pcs",
] as const;

const CONTROL_CLASS =
  "min-h-11 w-full rounded-xl border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted-foreground/70 transition focus-visible:border-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/30";

interface FormErrors {
  companyName?: string;
  contactPerson?: string;
  phone?: string;
  categories?: string;
}

export function CorporateGiftInquiryForm({ sourcePath }: { sourcePath: string }) {
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryArea, setDeliveryArea] = useState<string>(DELIVERY_AREAS[0]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Executive Gift Box"]);
  const [quantity, setQuantity] = useState<string>(QUANTITY_OPTIONS[1]);
  const [budgetPerUnit, setBudgetPerUnit] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  function toggleCategory(category: string) {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category],
    );
    setErrors((prev) => ({ ...prev, categories: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!companyName.trim()) nextErrors.companyName = "Please enter your company or organization name.";
    if (!contactPerson.trim()) nextErrors.contactPerson = "Please enter contact person & designation.";
    if (!phone.trim()) nextErrors.phone = "Please enter a phone or WhatsApp number.";
    if (selectedCategories.length === 0) nextErrors.categories = "Select at least one gift category.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmittedUrl(null);
      return;
    }

    setErrors({});
    const whatsappUrl = buildCorporateInquiryWhatsAppUrl({
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      deliveryArea,
      categories: selectedCategories,
      quantity,
      budgetPerUnit,
      sourcePath,
    });

    setSubmittedUrl(whatsappUrl);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    trackWhatsAppClick();
  }

  return (
    <section
      id="corporate-gift-inquiry"
      aria-labelledby="inquiry-form-heading"
      className="mt-14 rounded-2xl border border-hairline bg-surface-tint p-6 sm:p-8"
    >
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold tracking-[0.08em] text-teal uppercase">Quick Quote Request</p>
        <h2 id="inquiry-form-heading" className="text-2xl leading-snug font-bold text-ink">
          Request a Corporate Gift Quote in Chattogram
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Share your requirements below to open a prefilled inquiry directly on our WhatsApp (+880 1962-434901) for
          pricing, sample checks, and lead time.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="inquiry-company" className="text-sm font-semibold text-ink">
            Company / Organization Name <span className="text-red-600">*</span>
          </label>
          <input
            id="inquiry-company"
            name="companyName"
            type="text"
            required
            value={companyName}
            onChange={(e) => {
              setCompanyName(e.target.value);
              if (errors.companyName) setErrors((prev) => ({ ...prev, companyName: undefined }));
            }}
            placeholder="e.g. Chattogram Port Logistics Ltd."
            aria-invalid={Boolean(errors.companyName)}
            aria-describedby={errors.companyName ? "inquiry-company-error" : undefined}
            className={CONTROL_CLASS}
          />
          {errors.companyName && (
            <p id="inquiry-company-error" className="text-xs text-red-700">
              {errors.companyName}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="inquiry-contact" className="text-sm font-semibold text-ink">
            Contact Person &amp; Designation <span className="text-red-600">*</span>
          </label>
          <input
            id="inquiry-contact"
            name="contactPerson"
            type="text"
            required
            value={contactPerson}
            onChange={(e) => {
              setContactPerson(e.target.value);
              if (errors.contactPerson) setErrors((prev) => ({ ...prev, contactPerson: undefined }));
            }}
            placeholder="e.g. Tariq Ahmed, HR Manager"
            aria-invalid={Boolean(errors.contactPerson)}
            aria-describedby={errors.contactPerson ? "inquiry-contact-error" : undefined}
            className={CONTROL_CLASS}
          />
          {errors.contactPerson && (
            <p id="inquiry-contact-error" className="text-xs text-red-700">
              {errors.contactPerson}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="inquiry-phone" className="text-sm font-semibold text-ink">
            Phone / WhatsApp Number <span className="text-red-600">*</span>
          </label>
          <input
            id="inquiry-phone"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            placeholder="e.g. +880 17XX-XXXXXX"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "inquiry-phone-error" : undefined}
            className={CONTROL_CLASS}
          />
          {errors.phone && (
            <p id="inquiry-phone-error" className="text-xs text-red-700">
              {errors.phone}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="inquiry-area" className="text-sm font-semibold text-ink">
            Delivery Area in Chattogram
          </label>
          <select
            id="inquiry-area"
            name="deliveryArea"
            value={deliveryArea}
            onChange={(e) => setDeliveryArea(e.target.value)}
            className={CONTROL_CLASS}
          >
            {DELIVERY_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="flex flex-col gap-2 sm:col-span-2">
          <legend className="text-sm font-semibold text-ink">
            Gift Category Needed <span className="text-red-600">*</span>
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {GIFT_CATEGORIES.map((category) => {
              const checked = selectedCategories.includes(category);
              return (
                <label
                  key={category}
                  className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2 text-sm transition ${
                    checked
                      ? "border-teal bg-surface font-medium text-ink ring-1 ring-teal"
                      : "border-hairline bg-surface/80 text-muted-foreground hover:border-teal/50 hover:text-ink"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(category)}
                    className="size-4 accent-teal"
                  />
                  <span>{category}</span>
                </label>
              );
            })}
          </div>
          {errors.categories && <p className="text-xs text-red-700">{errors.categories}</p>}
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="inquiry-quantity" className="text-sm font-semibold text-ink">
            Estimated Quantity
          </label>
          <select
            id="inquiry-quantity"
            name="quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className={CONTROL_CLASS}
          >
            {QUANTITY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="inquiry-budget" className="text-sm font-semibold text-ink">
            Estimated Budget per Unit (BDT) <span className="font-normal text-muted-foreground">(Optional)</span>
          </label>
          <input
            id="inquiry-budget"
            name="budgetPerUnit"
            type="text"
            value={budgetPerUnit}
            onChange={(e) => setBudgetPerUnit(e.target.value)}
            placeholder="e.g. ৳800 – ৳1,500"
            className={CONTROL_CLASS}
          />
        </div>

        <div className="flex flex-col items-start gap-3 pt-1 sm:col-span-2">
          <button
            type="submit"
            className="pg-btn min-h-12 cursor-pointer bg-whatsapp text-surface shadow-[0_5px_0_var(--color-whatsapp-dark)] hover:shadow-[0_8px_0_var(--color-whatsapp-dark)]"
          >
            <WhatsAppIcon className="size-5" />
            Get Quote on WhatsApp
          </button>

          {submittedUrl && (
            <p className="text-xs leading-5 text-muted-foreground">
              Your quote message is ready. If WhatsApp did not open automatically,{" "}
              <a
                href={submittedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-teal underline underline-offset-2 hover:text-ink"
              >
                click here to send it on WhatsApp
              </a>
              .
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
