"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import {
  SiAlertOctagonFill,
  SiAlertTriangleFill,
  SiCheckCircleFill,
  SiCircleNotch,
  SiInfoCircleFill,
  SiX,
} from "stera-icons"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"

const createToastManager = ToastPrimitive.createToastManager
const toastManager = createToastManager()
const useToastManager = ToastPrimitive.useToastManager

// Base UI measures each toast's height and publishes the frontmost one, but
// has no width equivalent. Toasts size to their content, so Stera measures
// widths itself: the viewport collects them and publishes the frontmost one
// as --toast-frontmost-width, which collapsed toasts take on.
type ReportWidth = (id: string, width: number | null) => void

const ToastWidthsContext = React.createContext<{
  widths: ReadonlyMap<string, number>
  report: ReportWidth
  frontId: string | undefined
  frontWidth: number | undefined
} | null>(null)

const ToastMeasureContext = React.createContext<
  ((width: number) => void) | null
>(null)

type StyleProp<State> =
  | React.CSSProperties
  | ((state: State) => React.CSSProperties | undefined)
  | undefined

function withVars<State>(
  style: StyleProp<State>,
  vars: Record<string, string | undefined>
): StyleProp<State> {
  if (typeof style === "function") {
    return (state) => ({ ...vars, ...style(state) }) as React.CSSProperties
  }
  return { ...vars, ...style } as React.CSSProperties
}

function px(value: number | undefined) {
  return value === undefined ? undefined : `${value}px`
}

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal {...props} />
}

function ToastViewport({
  className,
  position = "bottom-right",
  style,
  ...props
}: ToastPrimitive.Viewport.Props & { position?: ToastPosition }) {
  const { toasts } = useToastManager()
  const [widths, setWidths] = React.useState<ReadonlyMap<string, number>>(
    () => new Map()
  )

  const report = React.useCallback<ReportWidth>((id, width) => {
    setWidths((prev) => {
      if (width === null ? !prev.has(id) : prev.get(id) === width) return prev
      const next = new Map(prev)
      if (width === null) next.delete(id)
      else next.set(id, width)
      return next
    })
  }, [])

  // The first toast that isn't leaving, so the stack starts resizing as soon
  // as the front toast is dismissed (Base UI's --toast-index skips it too).
  const front = toasts.find((toast) => toast.transitionStatus !== "ending")
  const frontWidth = front ? widths.get(front.id) : undefined
  const frontId = front?.id
  const context = React.useMemo(
    () => ({ widths, report, frontId, frontWidth }),
    [widths, report, frontId, frontWidth]
  )

  return (
    <ToastWidthsContext.Provider value={context}>
      <ToastPrimitive.Viewport
        data-slot="toast-viewport"
        data-position={position}
        style={withVars(style, { "--toast-frontmost-width": px(frontWidth) })}
        className={cn(
          "fixed z-50 mx-auto flex w-(--toast-max-width) outline-none [--toast-max-width:min(24rem,calc(100vw-2rem))]",
          // Bottom variants
          "data-[position=bottom-right]:top-auto data-[position=bottom-right]:right-4 data-[position=bottom-right]:bottom-4 data-[position=bottom-right]:left-auto",
          "data-[position=bottom-left]:top-auto data-[position=bottom-left]:right-auto data-[position=bottom-left]:bottom-4 data-[position=bottom-left]:left-4",
          "data-[position=bottom-center]:top-auto data-[position=bottom-center]:right-0 data-[position=bottom-center]:bottom-4 data-[position=bottom-center]:left-0",
          // Top variants
          "data-[position=top-right]:top-4 data-[position=top-right]:right-4 data-[position=top-right]:bottom-auto data-[position=top-right]:left-auto",
          "data-[position=top-left]:top-4 data-[position=top-left]:right-auto data-[position=top-left]:bottom-auto data-[position=top-left]:left-4",
          "data-[position=top-center]:top-4 data-[position=top-center]:right-0 data-[position=top-center]:bottom-auto data-[position=top-center]:left-0",
          className
        )}
        {...props}
      />
    </ToastWidthsContext.Provider>
  )
}

function ToastRoot({
  className,
  position = "bottom-right",
  style,
  toast,
  ...props
}: ToastPrimitive.Root.Props & { position?: ToastPosition }) {
  const isTop = position.startsWith("top")
  const widthsContext = React.useContext(ToastWidthsContext)
  const report = widthsContext?.report
  const id = toast.id

  const measure = React.useMemo(
    () => (report ? (width: number) => report(id, width) : null),
    [report, id]
  )
  React.useEffect(() => () => report?.(id, null), [report, id])

  // A leaving toast keeps the look it had in the stack: the front toast's
  // width, its height, and hidden content if it was behind. Base UI drops it
  // from the visible order and clears its height as it leaves, which would
  // otherwise show it at its own width with its content faded back in.
  const leaving = toast.transitionStatus === "ending"
  const isFront = widthsContext?.frontId === id
  const frontWidth = widthsContext?.frontWidth
  const height = toast.height
  const [settled, setSettled] = React.useState({ isFront, frontWidth, height })
  if (
    !leaving &&
    (settled.isFront !== isFront ||
      settled.frontWidth !== frontWidth ||
      settled.height !== height)
  ) {
    setSettled({ isFront, frontWidth, height })
  }

  return (
    <ToastMeasureContext.Provider value={measure}>
      <ToastPrimitive.Root
        data-slot="toast-root"
        data-position={position}
        data-leaving={
          leaving ? (settled.isFront ? "front" : "behind") : undefined
        }
        toast={toast}
        swipeDirection={isTop ? "up" : "down"}
        style={withVars(style, {
          "--toast-width": px(widthsContext?.widths.get(id)),
          "--toast-leaving-width": px(settled.frontWidth),
          "--toast-height": leaving ? px(settled.height) : undefined,
        })}
        className={cn(
          // Layout
          "absolute box-border cursor-default select-none",
          "data-[position$=center]:left-1/2 data-[position$=left]:left-0 data-[position$=right]:right-0",
          // Width: collapsed toasts take the front toast's width, the way they
          // take its height; expanded, each takes its own.
          "w-(--width) [--width:var(--toast-frontmost-width,var(--toast-width))] data-expanded:[--width:var(--toast-width)]",
          // Visual chrome. A 48px pill; a taller toast keeps rounded corners.
          "rounded-3xl bg-surface bg-clip-padding text-ink shadow-md inset-ring inset-ring-border forced-stroke",
          // Transition
          "[transition:transform_0.5s_cubic-bezier(0.22,1,0.36,1),width_0.5s_cubic-bezier(0.22,1,0.36,1),opacity_0.5s,height_0.15s]",
          // Z-index based on stack position
          "z-[calc(1000-var(--toast-index))]",
          // Stacked-toast CSS variables. --toast-x carries the horizontal
          // swipe, plus the -50% that centers a toast in a center position.
          "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
          "[--toast-x:var(--toast-swipe-movement-x)] data-[position$=center]:[--toast-x:calc(var(--toast-swipe-movement-x)-50%)]",
          // Bottom-anchored variants
          "data-[position^=bottom]:top-auto data-[position^=bottom]:bottom-0 data-[position^=bottom]:origin-bottom",
          "data-[position^=bottom]:[--offset-y:calc(var(--toast-offset-y)*-1+(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))]",
          "data-[position^=bottom]:h-(--height)",
          "data-[position^=bottom]:transform-[translateX(var(--toast-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]",
          "data-[position^=bottom]:data-expanded:transform-[translateX(var(--toast-x))_translateY(var(--offset-y))]",
          "data-[position^=bottom]:data-expanded:h-(--toast-height)",
          "data-[position^=bottom]:data-starting-style:transform-[translateX(var(--toast-x))_translateY(150%)]",
          // Top-anchored variants
          "data-[position^=top]:top-0 data-[position^=top]:bottom-auto data-[position^=top]:origin-top",
          "data-[position^=top]:[--offset-y:calc(var(--toast-offset-y)+(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))]",
          "data-[position^=top]:h-(--height)",
          "data-[position^=top]:transform-[translateX(var(--toast-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))_scale(var(--scale))]",
          "data-[position^=top]:data-expanded:transform-[translateX(var(--toast-x))_translateY(var(--offset-y))]",
          "data-[position^=top]:data-expanded:h-(--toast-height)",
          "data-[position^=top]:data-starting-style:transform-[translateX(var(--toast-x))_translateY(-150%)]",
          // Limit / ending opacity
          "data-limited:opacity-0",
          "data-ending-style:opacity-0",
          // Dismissed by the close button or the timer: the toast
          // blurs out where it is, under the rest of the stack, at the width it
          // had. The fade eases in so the blur builds before it's gone.
          "data-leaving:[--width:var(--toast-leaving-width,var(--toast-width))] data-leaving:data-expanded:[--width:var(--toast-width)]",
          "[&[data-ending-style]:not([data-swipe-direction])]:z-0",
          "[&[data-ending-style]:not([data-swipe-direction])]:[transition:transform_0.5s_cubic-bezier(0.22,1,0.36,1),opacity_0.2s_cubic-bezier(0.4,0,1,1),filter_0.2s_cubic-bezier(0,0,0.2,1)]",
          "motion-safe:[&[data-ending-style]:not([data-swipe-direction])]:blur-sm",
          // Swipe-out transforms: a swiped toast keeps sliding after the finger
          "data-ending-style:data-[swipe-direction=down]:transform-[translateX(var(--toast-x))_translateY(calc(var(--toast-swipe-movement-y)+150%))]",
          "data-ending-style:data-[swipe-direction=up]:transform-[translateX(var(--toast-x))_translateY(calc(var(--toast-swipe-movement-y)-150%))]",
          "data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-x)-150%))_translateY(var(--offset-y))]",
          "data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-x)+150%))_translateY(var(--offset-y))]",
          // Hover hit-area between stacked toasts. It spans the viewport's
          // width, so the pointer can't drop out beside a narrow toast.
          "after:absolute after:h-[calc(var(--gap)+1px)] after:w-(--toast-max-width) after:content-['']",
          "data-[position^=bottom]:after:top-full data-[position^=top]:after:bottom-full",
          "data-[position$=left]:after:left-0 data-[position$=right]:after:right-0",
          "data-[position$=center]:after:left-1/2 data-[position$=center]:after:-translate-x-1/2",
          className
        )}
        {...props}
      />
    </ToastMeasureContext.Provider>
  )
}

function ToastContent({
  className,
  children,
  ...props
}: ToastPrimitive.Content.Props) {
  const measure = React.useContext(ToastMeasureContext)
  const layoutRef = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const element = layoutRef.current
    if (!element || !measure) return
    measure(element.offsetWidth)
    const observer = new ResizeObserver(() => measure(element.offsetWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [measure])

  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        // Clips the content while the toast's width animates
        "size-full overflow-hidden rounded-[inherit] transition-opacity duration-250",
        "data-behind:opacity-0 data-expanded:opacity-100",
        "in-data-[leaving=behind]:not-data-expanded:opacity-0",
        className
      )}
      {...props}
    >
      {/* Sized by its content, whatever the toast's current width */}
      <div ref={layoutRef} className="w-max max-w-(--toast-max-width)">
        {children}
      </div>
    </ToastPrimitive.Content>
  )
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("m-0 truncate st-label-md-medium", className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("m-0 st-body-md text-ink-subtler", className)}
      {...props}
    />
  )
}

function ToastAction({ className, ...props }: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={
        <Button
          variant="outline"
          size="sm"
          className={cn("ml-3 rounded-full", className)}
        />
      }
      {...props}
    />
  )
}

function ToastClose({ className, ...props }: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close"
      render={
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn("rounded-full text-ink-subtler", className)}
        />
      }
      {...props}
    >
      <SiX />
    </ToastPrimitive.Close>
  )
}

const TOAST_TYPE_ICONS: Record<string, React.ReactNode> = {
  success: <SiCheckCircleFill className="size-5 text-ink-success" />,
  info: <SiInfoCircleFill className="size-5 text-ink" />,
  warning: <SiAlertTriangleFill className="size-5 text-ink-warning" />,
  error: <SiAlertOctagonFill className="size-5 text-ink-danger" />,
  loading: <SiCircleNotch className="size-5 animate-spin" />,
}

interface ToastProps {
  position?: ToastPosition
  limit?: ToastPrimitive.Provider.Props["limit"]
  timeout?: ToastPrimitive.Provider.Props["timeout"]
  toastManager?: ToastPrimitive.Provider.Props["toastManager"]
}

function ToastList({ position }: { position: ToastPosition }) {
  const { toasts } = useToastManager()
  return (
    <>
      {toasts.map((toast) => {
        const icon = toast.type ? TOAST_TYPE_ICONS[toast.type] : null
        // A loading toast resolves into success or error, which can be closed
        const closable = toast.type !== "loading"
        return (
          <ToastRoot key={toast.id} toast={toast} position={position}>
            <ToastContent>
              <div
                className={cn(
                  // At least a 48px pill, with or without buttons
                  "flex min-h-12 items-center gap-3 py-2",
                  // Icon and close button sit centered in the pill's ends
                  icon ? "pl-4" : "pl-5",
                  closable ? "pr-2" : "pr-5"
                )}
              >
                {icon && (
                  <div className="flex h-6 shrink-0 items-center">{icon}</div>
                )}
                <div
                  className={cn(
                    "min-w-0 flex-1",
                    toast.description ? "py-2" : "py-1"
                  )}
                >
                  <ToastTitle />
                  <ToastDescription />
                </div>
                {(toast.actionProps || closable) && (
                  <div className="flex gap-1">
                    {toast.actionProps && <ToastAction />}
                    {closable && <ToastClose />}
                  </div>
                )}
              </div>
            </ToastContent>
          </ToastRoot>
        )
      })}
    </>
  )
}

function Toast({
  position = "bottom-right",
  limit,
  timeout,
  toastManager: manager = toastManager,
}: ToastProps) {
  return (
    <ToastProvider toastManager={manager} limit={limit} timeout={timeout}>
      <ToastPortal>
        <ToastViewport position={position}>
          <ToastList position={position} />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}

export {
  createToastManager,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  toastManager,
  ToastPortal,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  useToastManager,
}
export type { ToastPosition, ToastProps }
