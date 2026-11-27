import * as React from "react"
import {
  createCssVariablesTheme,
  createHighlighterCore,
  type GrammarState,
  type HighlighterCore,
  type ThemedToken,
} from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

// Add the languages you need. Each one loads the first time it's used.
const languages = {
  bash: () => import("shiki/langs/shellscript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
}

const aliases = {
  js: "javascript",
  md: "markdown",
  py: "python",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  ts: "typescript",
  yml: "yaml",
  zsh: "bash",
} satisfies Record<string, keyof typeof languages>

/**
 * A language the highlighter knows, or `"ansi"` for terminal output. Any other
 * string renders as plain text.
 */
export type CodeLanguage =
  | keyof typeof languages
  | keyof typeof aliases
  | "ansi"
  | (string & {})

// Syntax colors are CSS variables that fall back to Stera ink tokens, so they
// follow light and dark mode and a re-themed palette. The bold tones keep text
// at 4.5:1 against the block. Override one in CSS, such as
// `--code-token-keyword: var(--ink-accent-bold)`.
const theme = createCssVariablesTheme({
  name: "stera",
  variablePrefix: "--code-",
  variableDefaults: {
    foreground: "var(--ink)",
    "token-comment": "var(--ink-subtler)",
    "token-constant": "var(--ink-warning-bold)",
    "token-function": "var(--ink-accent-bold)",
    "token-keyword": "var(--ink-danger-bold)",
    "token-link": "var(--ink-accent-bold)",
    "token-parameter": "var(--ink)",
    "token-punctuation": "var(--ink-subtle)",
    "token-string": "var(--ink-success-bold)",
    "token-string-expression": "var(--ink-success-bold)",
    "ansi-black": "var(--ink)",
    "ansi-red": "var(--ink-danger-bold)",
    "ansi-green": "var(--ink-success-bold)",
    "ansi-yellow": "var(--ink-warning-bold)",
    "ansi-blue": "var(--ink-accent-bold)",
    "ansi-magenta": "var(--ink-accent-bold)",
    "ansi-cyan": "var(--ink-accent-bold)",
    "ansi-white": "var(--ink-subtle)",
    "ansi-bright-black": "var(--ink-subtler)",
    "ansi-bright-red": "var(--ink-danger-bold)",
    "ansi-bright-green": "var(--ink-success-bold)",
    "ansi-bright-yellow": "var(--ink-warning-bold)",
    "ansi-bright-blue": "var(--ink-accent-bold)",
    "ansi-bright-magenta": "var(--ink-accent-bold)",
    "ansi-bright-cyan": "var(--ink-accent-bold)",
    "ansi-bright-white": "var(--ink)",
  },
})

let highlighter: Promise<HighlighterCore> | undefined

function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [theme],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })

  return highlighter
}

function getLanguage(language: string) {
  const name = language.toLowerCase()

  if (name === "ansi") {
    return name
  }

  if (name in languages) {
    return name as keyof typeof languages
  }

  return aliases[name as keyof typeof aliases] ?? null
}

// Shiki's FontStyle bit flags.
const ITALIC = 1
const BOLD = 2
const UNDERLINE = 4

function tokenStyle(token: ThemedToken): React.CSSProperties {
  const fontStyle = token.fontStyle ?? 0

  return {
    color: token.color,
    fontStyle: fontStyle & ITALIC ? "italic" : undefined,
    fontWeight: fontStyle & BOLD ? "bold" : undefined,
    textDecoration: fontStyle & UNDERLINE ? "underline" : undefined,
  }
}

/**
 * Loads a language and returns a highlighter for it, or `null` for a language
 * that isn't listed.
 */
export async function loadHighlighter(language: CodeLanguage) {
  const lang = getLanguage(language)

  if (!lang) {
    return null
  }

  const shiki = await getHighlighter()

  if (lang !== "ansi" && !shiki.getLoadedLanguages().includes(lang)) {
    await shiki.loadLanguage(languages[lang])
  }

  return {
    /**
     * Returns one React node per line, and the grammar state after the last
     * line. Pass that state back to continue where the code left off.
     */
    highlight(code: string, state?: GrammarState) {
      const tokenize = (text: string) =>
        shiki.codeToTokens(text, {
          lang,
          theme: "stera",
          grammarState: state,
        }).tokens

      // ANSI has no grammar state, so each line is tokenized on its own and
      // gets the same colors whether it arrives in one piece or streams.
      const tokens =
        lang === "ansi"
          ? code.split("\n").flatMap((line) => tokenize(line))
          : tokenize(code)

      return {
        lines: tokens.map((line) =>
          line.map((token, index) => (
            <span key={index} style={tokenStyle(token)}>
              {token.content}
            </span>
          ))
        ) as React.ReactNode[],
        state: lang === "ansi" ? undefined : shiki.getLastGrammarState(tokens),
      }
    },
  }
}

export type Highlighter = NonNullable<
  Awaited<ReturnType<typeof loadHighlighter>>
>

/**
 * Highlights code in one pass and returns one React node per line, or `null`
 * for a language that isn't listed. Safe to call in a Server Component, which
 * keeps Shiki out of the client bundle.
 */
export async function highlightCode(code: string, language: CodeLanguage) {
  const highlighter = await loadHighlighter(language)

  return highlighter
    ? highlighter.highlight(code.replace(/\n$/, "")).lines
    : null
}
