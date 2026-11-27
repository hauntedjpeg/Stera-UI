import * as React from "react"

import {
  loadHighlighter,
  type CodeLanguage,
  type Highlighter,
} from "@/lib/highlighter"

type Done = {
  highlighter: Highlighter | null
  text: string
  lines: React.ReactNode[]
  state?: Parameters<Highlighter["highlight"]>[1]
}

/**
 * Highlights code on the client and returns one React node per line, ready for
 * `CodeBlockContent`'s `lines`. It returns plain lines until the language has
 * loaded, and for a language that isn't listed in `lib/highlighter`.
 *
 * While the code streams, only the new lines are tokenized, starting from the
 * grammar state of the last one, so earlier lines keep their nodes.
 */
export function useHighlightedCode(value: string, language: CodeLanguage) {
  // Highlighting can lag behind fast updates, such as a stream, without
  // blocking them.
  const deferred = React.useDeferredValue(value)
  // A trailing newline would render as an extra empty line.
  const code = deferred.endsWith("\n") ? deferred.slice(0, -1) : deferred

  const [loaded, setLoaded] = React.useState<{
    language: string
    highlighter: Highlighter | null
  } | null>(null)
  const highlighter = loaded?.language === language ? loaded.highlighter : null

  React.useEffect(() => {
    let cancelled = false

    loadHighlighter(language)
      .then((next) => {
        if (!cancelled) {
          setLoaded({ language, highlighter: next })
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [language])

  // The complete lines, highlighted. It's derived during render and stored, so
  // the next render can pick up where this one left off.
  const [done, setDone] = React.useState<Done>({
    highlighter: null,
    text: "",
    lines: [],
  })

  let next = done

  if (next.highlighter !== highlighter || !code.startsWith(next.text)) {
    next = { highlighter, text: "", lines: [] }
  }

  const end = code.lastIndexOf("\n") + 1

  if (highlighter && end > next.text.length) {
    const result = highlighter.highlight(
      code.slice(next.text.length, end - 1),
      next.state
    )

    next = {
      highlighter,
      text: code.slice(0, end),
      lines: [...next.lines, ...result.lines],
      state: result.state,
    }
  }

  if (next !== done) {
    setDone(next)
  }

  // The last line may still be being written, so it's tokenized every render.
  const tail = code.slice(end)

  return React.useMemo(() => {
    if (!highlighter) {
      return code.split("\n") as React.ReactNode[]
    }

    return [...next.lines, highlighter.highlight(tail, next.state).lines[0]]
  }, [code, highlighter, next, tail])
}
