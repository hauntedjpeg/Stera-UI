"use client"

import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"

const esc = "\u001b"
const output = [
  `${esc}[1m$ pnpm test${esc}[0m`,
  "",
  ` ${esc}[32m✓${esc}[0m src/core/ramp.test.ts ${esc}[2m(24 tests)${esc}[0m`,
  ` ${esc}[32m✓${esc}[0m src/core/contrast.test.ts ${esc}[2m(12 tests)${esc}[0m`,
  ` ${esc}[31m✗${esc}[0m src/core/export.test.ts ${esc}[2m(1 failed)${esc}[0m`,
  "",
  ` ${esc}[33mTests${esc}[0m  ${esc}[31m1 failed${esc}[0m | ${esc}[32m36 passed${esc}[0m`,
].join("\n")

// The text without escape codes, for copying.
const plain = output.replace(/\u001b\[[0-9;]*m/g, "")

export default function CodeBlockAnsi() {
  const lines = useHighlightedCode(output, "ansi")

  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>Terminal</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={plain} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lines={lines} />
    </CodeBlock>
  )
}
