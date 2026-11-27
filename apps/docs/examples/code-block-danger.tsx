import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"

const error = `TypeError: Cannot read properties of undefined (reading 'map')
    at Chat (components/chat.tsx:31:17)
    at renderWithHooks (react-dom.development.js:16305:18)
    at mountIndeterminateComponent (react-dom.development.js:20069:13)`

export default function CodeBlockDanger() {
  return (
    <CodeBlock variant="danger" className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>Unhandled error</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>{error}</CodeBlockContent>
    </CodeBlock>
  )
}
