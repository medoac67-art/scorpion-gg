export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

export async function tauriInvoke<T>(
  cmd: string,
  args?: Record<string, unknown>,
): Promise<T> {
  const internals = (window as unknown as {
    __TAURI_INTERNALS__?: {
      invoke: (command: string, payload?: Record<string, unknown>) => Promise<T>
    }
  }).__TAURI_INTERNALS__

  if (!internals?.invoke) {
    throw new Error('Tauri runtime not available')
  }
  return internals.invoke(cmd, args)
}

export async function openExternalUrl(url: string): Promise<void> {
  if (isTauri()) {
    try {
      await tauriInvoke('open_external', { url })
      return
    } catch {
      // fall through
    }
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}
