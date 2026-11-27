"use client"

import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"

const code = `export function formatBytes(bytes: number) {
  if (bytes < 1024) return \`\${bytes} B\`
  const units = ["KB", "MB", "GB"]
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return \`\${value.toFixed(1)} \${units[unit]}\`
}`

export default function CodeBlockLineNumbers() {
  const lines = useHighlightedCode(code, "ts")

  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockContent lines={lines} lineNumbers startLine={24} />
    </CodeBlock>
  )
}
