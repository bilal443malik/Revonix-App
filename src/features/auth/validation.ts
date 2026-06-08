export const PASSWORD_HINTS = [
  "At least 8 characters",
  "One uppercase letter",
  "One lowercase letter",
  "One number",
]

export function getPasswordChecklist(password: string) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
  }
}

export function validatePassword(password: string) {
  const checklist = getPasswordChecklist(password)
  if (!checklist.length || !checklist.upper || !checklist.lower || !checklist.number) {
    return "Password must be at least 8 characters long and include uppercase, lowercase, and a number."
  }
  return null
}

export function validateEmail(email: string) {
  if (!email.trim()) {
    return "Email is required."
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address."
  }
  return null
}
