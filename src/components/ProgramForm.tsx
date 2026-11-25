"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { parseUnits } from "ethers";
import { EligibilityPicker } from "@/components/EligibilityPicker";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
const paths: Record<string,string> = { GIVEAWAY:"giveaways", SCHOLARSHIP:"scholarships", DISCOUNT:"discounts", ECOSYSTEM:"ecosystem" };
export function ProgramForm({ kind }: { kind: "GIVEAWAY"|"SCHOLARSHIP"|"DISCOUNT"|"ECOSYSTEM" }) {
  const router = useRouter(); const [eligibility,setEligibility] = useState(kind === "SCHOLARSHIP" || kind === "ECOSYSTEM" ? "STUDENT" : "OPEN"); const [busy,setBusy] = useState(false); const [error,setError] = useState("");
  async function submit(form: FormData) {
    setBusy(true); setError("");
    try {
      const selected = form.getAll("schoolDomain").map(String); const extraDomains = String(form.get("extraDomains") || "").split(/[\s,;]+/).filter(Boolean);
      const extra = kind === "SCHOLARSHIP" ? { awardAmount: parseUnits(String(form.get("awardAmount")||"0"),6).toString(), questionPrompt: String(form.get("questionPrompt")||"") } : kind === "DISCOUNT" ? { brand: String(form.get("brand")||""), discountText: String(form.get("discountText")||""), terms: String(form.get("terms")||"") } : kind === "ECOSYSTEM" ? { partnerName: String(form.get("partnerName")||""), redirectAllowList: String(form.get("redirectAllowList")||"").split(/[\s,]+/).filter(Boolean), questText: String(form.get("questText")||"") } : {};
      const body = { kind, title: String(form.get("title")||""), description: String(form.get("description")||""), sponsor: String(form.get("sponsor")||""), cap: Number(form.get("cap")), closesAt: new Date(`${form.get("closesAt")}:00+07:00`).toISOString(), eligibility, allowedSchoolDomains: eligibility === "SCHOOLS" ? [...new Set([...selected,...extraDomains])] : [], amountPerClaim: kind === "GIVEAWAY" ? parseUnits(String(form.get("amountPerClaim")||"0"),6).toString() : "0", extra };
      const response = await fetch("/api/programs", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body) }); const result = await response.json(); if (!response.ok) throw new Error(result.error||"Could not create program."); router.push(`/${paths[kind]}/${result.program.slug}`); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not create program."); } finally { setBusy(false); }
  }
  const titlePlaceholder = kind === "ECOSYSTEM" ? "Avalanche Builder Quest" : kind === "SCHOLARSHIP" ? "Student Builder Scholarship" : kind === "DISCOUNT" ? "Campus cafe offer" : "Welcome giveaway";
  return (
    <form action={submit} className="tool-panel form-stack">
      <fieldset className="form-section">
        <legend>Basics</legend>
        <Field full label="Program title">{a11y => <input {...a11y} name="title" minLength={3} maxLength={100} required placeholder={titlePlaceholder} />}</Field>
        <Field full label="Description">{a11y => <textarea {...a11y} name="description" minLength={10} maxLength={2000} required placeholder="What will students receive?" />}</Field>
        <Field label="Sponsor or organizer">{a11y => <input {...a11y} name="sponsor" minLength={2} maxLength={100} required />}</Field>
      </fieldset>

      <fieldset className="form-section">
        <legend>Limits</legend>
        <Field label="Maximum stamps" help="One stamp per passport. The contract stops at this number.">{a11y => <input {...a11y} name="cap" type="number" min={1} max={1000000} required />}</Field>
        <Field label="Closes at" help="Vietnam time (UTC+7).">{a11y => <input {...a11y} name="closesAt" type="datetime-local" required />}</Field>
        {kind === "GIVEAWAY" && <Field label="tUSDC per claim" help="Test USDC on Fuji, paid from the program budget.">{a11y => <input {...a11y} name="amountPerClaim" type="number" min="0.000001" step="0.000001" defaultValue="5" required />}</Field>}
        {kind === "SCHOLARSHIP" && <Field label="Award · tUSDC" help="Paid to each approved applicant.">{a11y => <input {...a11y} name="awardAmount" type="number" min="0.000001" step="0.000001" required />}</Field>}
      </fieldset>

      {kind === "SCHOLARSHIP" && (
        <fieldset className="form-section">
          <legend>Application</legend>
          <Field full label="Question for applicants">{a11y => <input {...a11y} name="questionPrompt" minLength={5} maxLength={300} required />}</Field>
        </fieldset>
      )}
      {kind === "DISCOUNT" && (
        <fieldset className="form-section">
          <legend>Offer</legend>
          <Field label="Brand">{a11y => <input {...a11y} name="brand" required />}</Field>
          <Field label="Discount offer">{a11y => <input {...a11y} name="discountText" required placeholder="20% off any drink" />}</Field>
          <Field full label="Terms">{a11y => <textarea {...a11y} name="terms" required />}</Field>
        </fieldset>
      )}
      {kind === "ECOSYSTEM" && (
        <fieldset className="form-section">
          <legend>Partner integration</legend>
          <Field label="Partner name">{a11y => <input {...a11y} name="partnerName" required />}</Field>
          <Field full label="Allowed callback URLs" help="Separate with commas. Students are only sent back to these URLs.">{a11y => <input {...a11y} name="redirectAllowList" required placeholder="https://partner.example/callback" />}</Field>
          <Field full label="Quest text">{a11y => <input {...a11y} name="questText" required />}</Field>
        </fieldset>
      )}

      <EligibilityPicker eligibility={eligibility} onChange={setEligibility} />

      {error && <Notice tone="danger">{error}</Notice>}
      <div className="form-actions">
        <button className="button button-dark" type="submit" disabled={busy} aria-busy={busy}>{busy ? "Creating on Avalanche…" : "Create program"}</button>
      </div>
    </form>
  );
}
