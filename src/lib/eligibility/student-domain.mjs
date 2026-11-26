// School email domain policy. Dependency-free so the verification UI can apply the same rule
// the server does; the server passes its configured lists down as props.

export const STUDENT_EMAIL_SUFFIXES = Object.freeze((process.env.STUDENT_EMAIL_SUFFIXES || ".edu.vn").split(",").map(value => value.trim().toLowerCase().replace(/^\*/, "")).filter(value => /^\.[a-z0-9.-]+$/.test(value)));
export const STUDENT_EMAIL_DOMAINS = Object.freeze((process.env.STUDENT_EMAIL_DOMAINS || "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean));

export function matchesStudentDomain(domain, suffixes, domains) {
  if (typeof domain !== "string") return false;
  const value = domain.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(value) || value.includes("..")) return false;
  return domains.includes(value) || suffixes.some(suffix => value.endsWith(suffix) && value.length > suffix.length);
}

export function isAllowedStudentDomain(domain) {
  return matchesStudentDomain(domain, STUDENT_EMAIL_SUFFIXES, STUDENT_EMAIL_DOMAINS);
}
