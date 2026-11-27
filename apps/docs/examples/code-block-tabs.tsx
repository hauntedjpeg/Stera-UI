"use client"

import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
} from "@/components/ui/code-block"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const files = [
  {
    name: "app/globals.css",
    language: "css",
    code: `@import "tailwindcss";

:root {
  --radius: 0.75rem;
}`,
  },
  {
    name: "main.py",
    language: "python",
    code: `def main():
    names = ["Ada", "Grace", "Linus"]
    for name in names:
        print(f"Hello, {name}")


if __name__ == "__main__":
    main()`,
  },
  {
    // Not in the highlighter's list, so it renders as plain text.
    name: "notes.txt",
    language: "text",
    code: `Ship the code block.
Then the docs migration.`,
  },
]

function FileContent({ code, language }: { code: string; language: string }) {
  const lines = useHighlightedCode(code, language)
  return <CodeBlockContent lines={lines} lineNumbers />
}

export default function CodeBlockTabs() {
  return (
    <Tabs defaultValue={files[0].name} className="w-full max-w-xl">
      <CodeBlock>
        <CodeBlockHeader>
          <TabsList variant="line" size="sm" className="-ml-1">
            {files.map((file) => (
              <TabsTrigger key={file.name} value={file.name}>
                {file.name}
              </TabsTrigger>
            ))}
          </TabsList>
          <CodeBlockActions>
            <CodeBlockCopyButton />
          </CodeBlockActions>
        </CodeBlockHeader>
        {files.map((file) => (
          <TabsContent key={file.name} value={file.name} tabIndex={-1}>
            <FileContent code={file.code} language={file.language} />
          </TabsContent>
        ))}
      </CodeBlock>
    </Tabs>
  )
}
