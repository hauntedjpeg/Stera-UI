"use client"

import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockExpandButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"

const code = `"use client"

import * as React from "react"

type Message = { id: string; role: "user" | "assistant"; text: string }

export function Chat() {
  const [messages, setMessages] = React.useState<Message[]>([])
  const [input, setInput] = React.useState("")

  async function send() {
    const text = input.trim()
    if (!text) return

    setInput("")
    setMessages((messages) => [
      ...messages,
      { id: crypto.randomUUID(), role: "user", text },
    ])

    const response = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ text }),
    })
    const reply: Message = await response.json()

    setMessages((messages) => [...messages, reply])
  }

  return (
    <form action={send}>
      {messages.map((message) => (
        <p key={message.id}>{message.text}</p>
      ))}
      <input value={input} onChange={(event) => setInput(event.target.value)} />
    </form>
  )
}`

export default function CodeBlockShowMore() {
  const lines = useHighlightedCode(code, "tsx")

  return (
    <CodeBlock className="max-w-xl">
      <CodeBlockHeader>
        <CodeBlockTitle>components/chat.tsx</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lines={lines} lineNumbers />
      <CodeBlockFooter>
        <CodeBlockExpandButton />
      </CodeBlockFooter>
    </CodeBlock>
  )
}
