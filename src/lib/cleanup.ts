/**
 * Utility to remove Netlify-injected UI elements (like the badge/card)
 * from the DOM if they exist.
 */
export function removeNetlifyBadge() {
  const badge = document.querySelector('.nl-wrap');
  if (badge) {
    badge.remove();
    return true;
  }
  return false;
}

// Set up an observer in case it's injected late
export function watchAndRemoveNetlifyBadge() {
  // Initial check
  removeNetlifyBadge();

  // Create observer to catch late injections
  const observer = new MutationObserver(() => {
    if (removeNetlifyBadge()) {
      observer.disconnect();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  return () => observer.disconnect();
}
