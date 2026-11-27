import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"

const output = `✓ Installed code-block, button, toggle
✓ Updated components/ui`

export default function CodeBlockSizes() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      {(["sm", "md"] as const).map((size) => (
        <CodeBlock key={size} size={size}>
          <CodeBlockHeader>
            <CodeBlockTitle>stera-ui add code-block</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent>{output}</CodeBlockContent>
        </CodeBlock>
      ))}
    </div>
  )
}
