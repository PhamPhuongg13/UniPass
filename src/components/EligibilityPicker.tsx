"use client";

import { Field } from "@/components/ui/Field";
import { schools } from "@/lib/schools";

const choices = [
  ["OPEN", "Everyone", "Anyone with a wallet. One action per wallet."],
  ["STUDENT", "Verified students", "A verified .edu.vn school email. One action per passport."],
  ["SCHOOLS", "Specific schools", "Only students from the schools you select."],
] as const;

export function EligibilityPicker({ eligibility, onChange, selectedDomains = [], error }: { eligibility: string; onChange: (value: string) => void; selectedDomains?: string[]; error?: string }) {
  return (
    <fieldset className="form-section">
      <legend>Who can join</legend>
      <div className="choice-cards">
        {choices.map(([value, title, description]) => (
          <label key={value} className={`choice-card${eligibility === value ? " is-selected" : ""}`}>
            <input type="radio" name="eligibility" value={value} checked={eligibility === value} onChange={() => onChange(value)} />
            <span><b>{title}</b><small>{description}</small></span>
          </label>
        ))}
      </div>
      {eligibility === "SCHOOLS" && (
        <div className="school-picker">
          <div className="school-options" role="group" aria-label="Schools">
            {Object.entries(schools).map(([domain, school]) => (
              <label key={domain} className="school-chip" title={school.name}>
                <input type="checkbox" name="schoolDomain" value={domain} defaultChecked={selectedDomains.includes(domain)} />
                <span>{school.short}</span>
              </label>
            ))}
          </div>
          <Field label="Other school domains" optional help="Separate with commas. Each must end in .edu.vn." error={error}>
            {a11y => <input {...a11y} name="extraDomains" placeholder="abc.edu.vn, xyz.edu.vn" defaultValue={selectedDomains.filter(domain => !schools[domain]).join(", ")} />}
          </Field>
        </div>
      )}
    </fieldset>
  );
}
