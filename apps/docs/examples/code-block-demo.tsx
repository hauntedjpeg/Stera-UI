"use client"

import { SiCode } from "stera-icons"

import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockWrapButton,
} from "@/components/ui/code-block"

const code = `import { Button } from "@/components/ui/button"

export function SaveButton({ onSave }: { onSave: () => void }) {
  return (
    <Button variant="brand" onClick={onSave}>
      Save changes
    </Button>
  )
}`

export default function CodeBlockDemo() {
  const lines = useHighlightedCode(code, "tsx")

  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <SiCode />
          components/save-button.tsx
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockWrapButton />
          <CodeBlockCopyButton />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lines={lines} lineNumbers />
    </CodeBlock>
  )
}
