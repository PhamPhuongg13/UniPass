export const STUDENT_EMAIL_SUFFIXES: readonly string[];
export const STUDENT_EMAIL_DOMAINS: readonly string[];
export function matchesStudentDomain(domain: unknown, suffixes: readonly string[], domains: readonly string[]): boolean;
export function isAllowedStudentDomain(domain: unknown): boolean;
