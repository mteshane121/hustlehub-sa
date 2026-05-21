export function goTo(path) {
  if (typeof window === 'undefined') {
    return;
  }

  window.location.assign(path);
}

export function goBack(fallback = '/dashboard') {
  if (typeof window === 'undefined') {
    return;
  }

  if (window.history.length > 1) {
    window.history.back();
    return;
  }

  window.location.assign(fallback);
}
