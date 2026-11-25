"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { EligibilityPicker } from "@/components/EligibilityPicker";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
export function PollForm() {
  const router = useRouter();
  const [options, setOptions] = useState(["", ""]);
  const [eligibility, setEligibility] = useState("OPEN");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(form: FormData) {
    setBusy(true); setError("");
    const selected = form.getAll("schoolDomain").map(String);
    const extra = String(form.get("extraDomains") || "").split(/[\s,;]+/).filter(Boolean);
    const closes = String(form.get("closesAt") || "");
    try {
      const response = await fetch("/api/polls", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: String(form.get("title") || ""), description: String(form.get("description") || ""), options, closesAt: new Date(`${closes}:00+07:00`).toISOString(), eligibility, allowedSchoolDomains: eligibility === "SCHOOLS" ? [...new Set([...selected, ...extra])] : [] }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create poll.");
      router.push(`/polls/${result.poll.slug}`); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not create poll."); }
    finally { setBusy(false); }
  }
  return (
    <form action={submit} className="tool-panel form-stack">
      <fieldset className="form-section">
        <legend>Question</legend>
        <Field full label="Title">{a11y => <input {...a11y} name="title" minLength={3} maxLength={120} required placeholder="What should our club do next?" />}</Field>
        <Field full optional label="Description">{a11y => <textarea {...a11y} name="description" maxLength={2000} placeholder="Give voters the context they need." />}</Field>
        <Field label="Closes at" help="Vietnam time (UTC+7).">{a11y => <input {...a11y} name="closesAt" type="datetime-local" required />}</Field>
      </fieldset>

      <fieldset className="form-section">
        <legend>Options</legend>
        <p className="field-help full">Between 2 and 10. Voters pick one.</p>
        <div className="full">
          {options.map((value, index) => (
            <div className="poll-option-row" key={index}>
              <input aria-label={`Option ${index + 1}`} placeholder={`Option ${index + 1}`} value={value} maxLength={80} required onChange={event => setOptions(current => current.map((item, i) => i === index ? event.target.value : item))} />
              {options.length > 2 && <button type="button" aria-label={`Remove option ${index + 1}`} onClick={() => setOptions(current => current.filter((_, i) => i !== index))}><X size={18} aria-hidden="true" /></button>}
            </div>
          ))}
          {options.length < 10 && <button type="button" className="button button-light" onClick={() => setOptions(current => [...current, ""])}><Plus size={18} aria-hidden="true" /> Add option</button>}
        </div>
      </fieldset>

      <EligibilityPicker eligibility={eligibility} onChange={setEligibility} />

      {error && <Notice tone="danger">{error}</Notice>}
      <div className="form-actions">
        <button className="button button-dark" type="submit" disabled={busy} aria-busy={busy}>{busy ? "Creating poll…" : "Create poll"}</button>
      </div>
    </form>
  );
}
