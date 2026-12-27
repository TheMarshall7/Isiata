const EMAIL_KEY = 'ear_trainer_access_email';

export function getEarTrainerEmail(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(EMAIL_KEY);
  } catch {
    return null; // Storage is blocked in some private windows.
  }
}

export function setEarTrainerEmail(email: string) {
  try {
    localStorage.setItem(EMAIL_KEY, email);
  } catch {
    // Training still works, it just will not be remembered.
  }
}

export function hasEarTrainerAccess(): boolean {
  const email = getEarTrainerEmail();
  return Boolean(email && email.includes('@'));
}
