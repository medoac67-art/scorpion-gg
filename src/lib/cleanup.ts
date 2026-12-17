const NETLIFY_SELECTORS = [
  '.nl-wrap',
  '#nl-card',
  '.nl-card',
  '#nl-badge',
  '.nl-badge',
  '#nl-card-close',
  '.nl-prompt',
  '.nl-drop',
  'a[href*="app.netlify.com/drop"]',
  'form[action*="app.netlify.com/start"]',
  '[aria-label*="Powered by Netlify"]',
  '[aria-label*="Build your own site on Netlify"]',
]

const COMBINED_SELECTOR = NETLIFY_SELECTORS.join(', ')

function injectHideStyle() {
  if (typeof document === 'undefined') return
  if (document.getElementById('nl-hide-style')) return
  const style = document.createElement('style')
  style.id = 'nl-hide-style'
  style.textContent = `${COMBINED_SELECTOR} { display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; width: 0 !important; height: 0 !important; overflow: hidden !important; }`
  ;(document.head || document.documentElement).appendChild(style)
}

function purgeRoot(root: Document | ShadowRoot | Element): number {
  let removed = 0
  try {
    const matches = root.querySelectorAll(COMBINED_SELECTOR)
    matches.forEach((el) => {
      el.remove()
      removed += 1
    })
  } catch {
    // ignore invalid selector edge cases
  }
  return removed
}

function scanShadowRoots(node: Element) {
  if (node.shadowRoot) {
    purgeRoot(node.shadowRoot)
    node.shadowRoot.querySelectorAll('*').forEach(scanShadowRoots)
  }
}

export function removeNetlifyBadge(): boolean {
  if (typeof document === 'undefined') return false
  let removed = purgeRoot(document)
  if (document.body) {
    document.body.querySelectorAll('*').forEach((el) => {
      if ((el as Element).shadowRoot) {
        scanShadowRoots(el)
      }
    })
  }
  return removed > 0
}

export function watchAndRemoveNetlifyBadge(): () => void {
  if (typeof document === 'undefined') return () => {}
  injectHideStyle()
  removeNetlifyBadge()

  const observer = new MutationObserver(() => {
    removeNetlifyBadge()
  })

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  })

  return () => observer.disconnect()
}
