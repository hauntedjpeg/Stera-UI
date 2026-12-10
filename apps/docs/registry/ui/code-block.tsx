"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import {
  SiArrowCornerDownLeft,
  SiCheck,
  SiChevronDown,
  SiCopy,
} from "stera-icons"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Toggle } from "@/components/ui/toggle"

type CodeBlockSize = "sm" | "md"

type CodeBlockContextValue = {
  size: CodeBlockSize
  wrap: boolean
  setWrap: (wrap: boolean) => void
  expanded: boolean
  setExpanded: (expanded: boolean) => void
  // Whether the content is taller than its collapsed height. It's measured
  // only while collapsed, and starts true so the server renders the button.
  overflowing: boolean
  setOverflowing: (overflowing: boolean) => void
  contentId: string
  contentRef: React.RefObject<HTMLPreElement | null>
}

const CodeBlockContext = React.createContext<CodeBlockContextValue | null>(null)

function useCodeBlock() {
  const context = React.useContext(CodeBlockContext)
  if (!context) {
    throw new Error("CodeBlock parts must be used within a CodeBlock.")
  }
  return context
}

// Header actions sit in the row. Actions placed straight in the block float
// over the code, so their buttons need a surface and a stroke.
const CodeBlockHeaderContext = React.createContext(false)
const CodeBlockActionsContext = React.createContext<{ floating: boolean }>({
  floating: false,
})

function useControllableState<T>(
  prop: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void
) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = prop ?? uncontrolled
  const setValue = React.useCallback(
    (next: T) => {
      if (prop === undefined) {
        setUncontrolled(next)
      }
      onChange?.(next)
    },
    [prop, onChange]
  )
  return [value, setValue] as const
}

const codeBlockVariants = cva(
  [
    // Group
    "group/code-block",
    // Base
    "relative flex w-full min-w-0 flex-col overflow-hidden rounded-xl border",
    // Focus — the content scrolls with the keyboard, so the block shows its halo
    "has-[[data-slot=code-block-content]:focus-visible]:ring-3 has-[[data-slot=code-block-content]:focus-visible]:ring-ring",
  ],
  {
    variants: {
      variant: {
        default: "border-border bg-surface-subtle text-ink",
        danger:
          "border-border-danger-subtle bg-surface-danger-subtle text-ink-danger-bold",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/** Holds the wrap and expanded state that the other parts read. */
function CodeBlock({
  className,
  variant = "default",
  size = "md",
  wrap: wrapProp,
  defaultWrap = false,
  onWrapChange,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof codeBlockVariants> & {
    size?: CodeBlockSize
    wrap?: boolean
    defaultWrap?: boolean
    onWrapChange?: (wrap: boolean) => void
    expanded?: boolean
    defaultExpanded?: boolean
    onExpandedChange?: (expanded: boolean) => void
  }) {
  const [wrap, setWrap] = useControllableState(
    wrapProp,
    defaultWrap,
    onWrapChange
  )
  const [expanded, setExpanded] = useControllableState(
    expandedProp,
    defaultExpanded,
    onExpandedChange
  )
  const [overflowing, setOverflowing] = React.useState(true)
  const contentId = React.useId()
  const contentRef = React.useRef<HTMLPreElement>(null)

  const context = React.useMemo(
    () => ({
      size,
      wrap,
      setWrap,
      expanded,
      setExpanded,
      overflowing,
      setOverflowing,
      contentId,
      contentRef,
    }),
    [size, wrap, setWrap, expanded, setExpanded, overflowing, contentId]
  )

  return (
    <CodeBlockContext.Provider value={context}>
      <div
        data-slot="code-block"
        data-variant={variant}
        data-size={size}
        data-expanded={expanded || undefined}
        className={cn(codeBlockVariants({ variant }), className)}
        {...props}
      />
    </CodeBlockContext.Provider>
  )
}

/** A row above the code for a title and actions. */
function CodeBlockHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <CodeBlockHeaderContext.Provider value={true}>
      <div
        data-slot="code-block-header"
        className={cn(
          "flex min-h-10 min-w-0 shrink-0 items-center gap-2 border-b border-inherit px-4 py-1 text-ink-subtler",
          "group-data-[size=sm]/code-block:min-h-8 group-data-[size=sm]/code-block:px-3",
          "group-data-[variant=danger]/code-block:text-ink-danger-bold",
          // Tabs — tighter start padding, mirroring the actions at the end
          "has-data-[slot=tabs-list]:pl-2 group-data-[size=sm]/code-block:has-data-[slot=tabs-list]:pl-1.5",
          // Ghost tabs fill with `surface-hover`, which matches the block's
          // subtle surface, so they take the subtle fills like the buttons do
          "[&_[data-slot=tabs-list][data-variant=ghost]_[data-slot=tabs-indicator]]:bg-surface-subtle-hover",
          "[&_[data-slot=tabs-list][data-variant=ghost]_[data-slot=tabs-trigger]:hover]:bg-surface-subtle-hover",
          className
        )}
        {...props}
      />
    </CodeBlockHeaderContext.Provider>
  )
}

/** A filename or label, with an optional leading icon. Truncates. */
function CodeBlockTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-title"
      className={cn(
        "min-w-0 truncate st-label-md-medium text-ink group-data-[size=sm]/code-block:st-label-sm-medium group-data-[variant=danger]/code-block:text-ink-danger-bold",
        "[&_svg]:pointer-events-none [&_svg]:mr-1.5 [&_svg]:inline-block [&_svg]:align-top [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-ink-subtler",
        className
      )}
      {...props}
    />
  )
}

/**
 * Buttons for the code. In a header they sit at the end of the row. Placed
 * straight in the block, they float over the top-right corner and show on hover
 * and focus.
 */
function CodeBlockActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const inHeader = React.useContext(CodeBlockHeaderContext)
  const floating = !inHeader

  return (
    <CodeBlockActionsContext.Provider value={{ floating }}>
      <div
        data-slot="code-block-actions"
        data-floating={floating || undefined}
        className={cn(
          "flex shrink-0 items-center gap-1",
          inHeader && "-mr-2 ml-auto group-data-[size=sm]/code-block:-mr-1.5",
          floating && [
            "absolute top-2 right-2 z-10 opacity-0 transition-opacity group-data-[size=sm]/code-block:top-1.5 group-data-[size=sm]/code-block:right-1.5",
            "group-focus-within/code-block:opacity-100 group-hover/code-block:opacity-100 pointer-coarse:opacity-100",
          ],
          className
        )}
        {...props}
      />
    </CodeBlockActionsContext.Provider>
  )
}

// Ghost buttons on the block's subtle surface. Their own hover is
// `surface-hover`, which matches it.
const inlineButtonClassName =
  "text-ink-subtler hover:bg-surface-subtle-hover hover:text-ink active:bg-surface-subtle-pressed"

// Header buttons are always xs. Floating ones follow the block's size.
function actionSize(floating: boolean, blockSize: CodeBlockSize) {
  return floating && blockSize === "md" ? "icon-sm" : "icon-xs"
}

// The text a reader would want: every line but removed diff lines.
function getCodeText(pre: HTMLPreElement | null) {
  if (!pre) {
    return ""
  }

  const lines = pre.querySelectorAll<HTMLElement>("[data-slot=code-block-line]")

  if (lines.length === 0) {
    return pre.textContent ?? ""
  }

  return Array.from(lines)
    .filter((line) => line.dataset.variant !== "removed")
    .map((line) => {
      const text =
        line.querySelector("[data-slot=code-block-line-content]")
          ?.textContent ?? ""
      return text === "\n" ? "" : text
    })
    .join("\n")
}

/**
 * Copies the code. Without `value` it copies the rendered lines, leaving out
 * removed diff lines.
 */
function CodeBlockCopyButton({
  value,
  variant,
  size,
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & { value?: string }) {
  const { size: blockSize, contentRef } = useCodeBlock()
  const { floating } = React.useContext(CodeBlockActionsContext)
  const { copied, copy } = useCopyToClipboard()

  return (
    <>
      <Button
        data-slot="code-block-copy-button"
        data-copied={copied || undefined}
        variant={variant ?? (floating ? "outline" : "ghost")}
        size={size ?? actionSize(floating, blockSize)}
        aria-label={copied ? "Copied" : "Copy code"}
        className={cn(!floating && inlineButtonClassName, className)}
        onClick={(event) => {
          onClick?.(event)
          void copy(value ?? getCodeText(contentRef.current))
        }}
        {...props}
      >
        {copied ? <SiCheck /> : <SiCopy />}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  )
}

/** Turns line wrapping on and off. */
function CodeBlockWrapButton({
  variant,
  size,
  className,
  ...props
}: React.ComponentProps<typeof Toggle>) {
  const { size: blockSize, wrap, setWrap } = useCodeBlock()
  const { floating } = React.useContext(CodeBlockActionsContext)

  return (
    <Toggle
      data-slot="code-block-wrap-button"
      variant={variant ?? (floating ? "outline" : "ghost")}
      size={size ?? actionSize(floating, blockSize)}
      aria-label="Wrap lines"
      pressed={wrap}
      onPressedChange={setWrap}
      className={cn(
        !floating && [
          inlineButtonClassName,
          "data-pressed:bg-surface-subtle-pressed data-pressed:text-ink data-pressed:hover:bg-surface-subtle-pressed",
        ],
        className
      )}
      {...props}
    >
      <SiArrowCornerDownLeft />
    </Toggle>
  )
}

function isEmpty(children: React.ReactNode) {
  return (
    children === undefined ||
    children === null ||
    children === "" ||
    (Array.isArray(children) && children.length === 0)
  )
}

/**
 * The code. A string or `lines` (from `useHighlightedCode` or `highlightCode`)
 * is split into numbered, markable lines. Pass `CodeBlockLine`s as children
 * for per-line control, such as a diff.
 */
function CodeBlockContent({
  className,
  children,
  lines,
  lineNumbers = false,
  startLine = 1,
  highlightedLines,
  style,
  ref,
  ...props
}: React.ComponentProps<"pre"> & {
  lines?: React.ReactNode[]
  lineNumbers?: boolean
  startLine?: number
  highlightedLines?: number[]
}) {
  const { wrap, expanded, setOverflowing, contentId, contentRef } =
    useCodeBlock()

  // Measure whether collapsed content is cut off, so the expand button can
  // hide when everything already fits. Expanded content is never cut off, so
  // the last measurement stands until it collapses again.
  React.useEffect(() => {
    const pre = contentRef.current
    if (!pre || expanded) {
      return
    }

    const measure = () =>
      setOverflowing(pre.scrollHeight > pre.clientHeight + 1)
    const observer = new ResizeObserver(measure)
    observer.observe(pre)
    if (pre.firstElementChild) {
      observer.observe(pre.firstElementChild)
    }
    measure()

    return () => observer.disconnect()
  }, [contentRef, expanded, setOverflowing])

  const source =
    lines ??
    (typeof children === "string"
      ? children.replace(/\n$/, "").split("\n")
      : null)

  return (
    <pre
      ref={(node) => {
        contentRef.current = node
        if (typeof ref === "function") {
          return ref(node)
        }
        if (ref) {
          ref.current = node
        }
      }}
      id={contentId}
      data-slot="code-block-content"
      data-wrap={wrap || undefined}
      data-numbered={lineNumbers || undefined}
      tabIndex={0}
      style={{ counterReset: `line ${startLine - 1}`, ...style }}
      className={cn(
        // Base
        "min-h-0 min-w-0 overflow-auto px-4 py-3 text-left forced-focus outline-none",
        // Text
        "st-mono-md leading-(--line-height-normal) group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:py-2.5 group-data-[size=sm]/code-block:st-mono-sm",
        // Scroll — fade the edge that has more code past it
        "scroll-fade-x data-wrap:scroll-fade-y data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        // Collapsed — a block with an expand button that isn't expanded
        "[[data-slot=code-block]:not([data-expanded]):has([data-slot=code-block-expand-button])>&]:max-h-64 [[data-slot=code-block]:not([data-expanded]):has([data-slot=code-block-expand-button])>&]:scroll-fade-b [[data-slot=code-block]:not([data-expanded]):has([data-slot=code-block-expand-button])>&]:overflow-y-hidden",
        className
      )}
      {...props}
    >
      <code
        data-slot="code-block-code"
        className="grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0"
      >
        {source
          ? source.map((line, index) => (
              <CodeBlockLine
                key={index}
                variant={
                  highlightedLines?.includes(startLine + index)
                    ? "highlighted"
                    : "default"
                }
              >
                {line}
              </CodeBlockLine>
            ))
          : children}
      </code>
    </pre>
  )
}

const codeBlockLineVariants = cva(
  [
    // Base
    "relative -mx-4 block min-h-lh px-4 group-data-[size=sm]/code-block:-mx-3 group-data-[size=sm]/code-block:px-3",
    // Diff marker
    "after:absolute after:top-0 after:left-1.5 after:select-none group-data-[size=sm]/code-block:after:left-1",
    // Line numbers — counters, so they're never copied
    "in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-4 in-data-numbered:[counter-increment:line]",
    "before:min-w-5 before:text-right before:text-ink-subtler before:select-none in-data-numbered:before:content-[counter(line)]",
  ],
  {
    variants: {
      variant: {
        default: "",
        highlighted: "bg-surface-muted",
        added:
          "bg-surface-success-subtle-hover after:text-ink-success-bold after:content-['+']",
        removed:
          "bg-surface-danger-subtle-hover after:text-ink-danger-bold after:content-['−']",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/** One line of code. Use `variant` to mark it highlighted, added or removed. */
function CodeBlockLine({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof codeBlockLineVariants>) {
  return (
    <span
      data-slot="code-block-line"
      data-variant={variant}
      className={cn(codeBlockLineVariants({ variant }), className)}
      {...props}
    >
      <span data-slot="code-block-line-content" className="min-w-0">
        {/* An empty line holds a newline, so a copied selection keeps it. */}
        {isEmpty(children) ? "\n" : children}
      </span>
    </span>
  )
}

/** A row below the code, such as for the expand button. Hides when empty. */
function CodeBlockFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-footer"
      className={cn(
        "flex min-w-0 shrink-0 items-center justify-center gap-2 px-4 pb-2 group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:pb-1.5",
        "not-has-[>:not([hidden])]:hidden",
        className
      )}
      {...props}
    />
  )
}

/**
 * Collapses the code to a set height and expands it. Its presence makes the
 * block collapsible. It hides when the collapsed code already fits.
 */
function CodeBlockExpandButton({
  variant = "ghost",
  size = "xs",
  className,
  children,
  onClick,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children"> & {
  children?: React.ReactNode | ((expanded: boolean) => React.ReactNode)
}) {
  const { expanded, setExpanded, overflowing, contentId } = useCodeBlock()

  return (
    <Button
      data-slot="code-block-expand-button"
      variant={variant}
      size={size}
      aria-expanded={expanded}
      aria-controls={contentId}
      hidden={!expanded && !overflowing}
      className={cn(inlineButtonClassName, className)}
      onClick={(event) => {
        onClick?.(event)
        setExpanded(!expanded)
      }}
      {...props}
    >
      {typeof children === "function"
        ? children(expanded)
        : (children ?? (expanded ? "Show less" : "Show more"))}
      <SiChevronDown
        data-icon="inline-end"
        className={cn("transition-transform", expanded && "rotate-180")}
      />
    </Button>
  )
}

export {
  CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockWrapButton,
  CodeBlockContent,
  CodeBlockLine,
  CodeBlockFooter,
  CodeBlockExpandButton,
}
