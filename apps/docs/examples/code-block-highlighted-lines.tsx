"use client"

import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"

const code = `{
  "name": "my-app",
  "scripts": {
    "dev": "next dev",
    "build": "next build"
  },
  "dependencies": {
    "next": "^16.0.0",
    "shiki": "^4.0.0"
  }
}`

export default function CodeBlockHighlightedLines() {
  const lines = useHighlightedCode(code, "json")

  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockContent lines={lines} lineNumbers highlightedLines={[9]} />
    </CodeBlock>
  )
}
