// @ts-nocheck
const STORAGE_KEY = 'deltachat-university-completed';

export function getCompletedCourses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function markCourseCompleted(theme) {
  try {
    const completed = getCompletedCourses();
    if (completed.has(theme)) return;
    completed.add(theme);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  } catch {
    // Ignore storage restrictions
  }
}
