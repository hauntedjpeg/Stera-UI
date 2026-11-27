import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
} from "@/components/ui/code-block"

const output = `▲ Next.js 16.4.6
✓ Compiled successfully in 4.2s
✓ Collecting page data
✓ Generating static pages (128/128)
✓ Finalizing page optimization`

export default function CodeBlockFloatingActions() {
  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockActions>
        <CodeBlockCopyButton />
      </CodeBlockActions>
      <CodeBlockContent>{output}</CodeBlockContent>
    </CodeBlock>
  )
}
