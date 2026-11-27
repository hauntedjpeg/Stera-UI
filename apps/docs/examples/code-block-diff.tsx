"use client"

import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"

const diff = [
  { kind: "default", text: "export function greet(name: string) {" },
  { kind: "removed", text: '  return "Hello, " + name' },
  { kind: "added", text: "  return `Hello, ${name}!`" },
  { kind: "default", text: "}" },
] as const

export default function CodeBlockDiff() {
  // Highlight the lines together, then mark each one.
  const lines = useHighlightedCode(
    diff.map((line) => line.text).join("\n"),
    "ts"
  )

  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>lib/greet.ts</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>
        {diff.map((line, index) => (
          <CodeBlockLine key={index} variant={line.kind}>
            {lines[index]}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}
