import * as React from "react"

/**
 * Copies text to the clipboard. `copied` is true for `timeout` ms after a
 * successful copy, and copying again restarts the timer. A failed copy (an
 * insecure context, or a denied permission) resolves to `false` and leaves
 * `copied` alone.
 */
export function useCopyToClipboard({
  timeout = 2000,
}: { timeout?: number } = {}) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const copy = React.useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        return false
      }

      clearTimeout(timer.current)
      setCopied(true)
      timer.current = setTimeout(() => setCopied(false), timeout)

      return true
    },
    [timeout]
  )

  return { copied, copy }
}
