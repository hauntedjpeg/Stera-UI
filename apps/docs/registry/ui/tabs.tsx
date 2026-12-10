import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        // Base
        "flex",
        // Sizing
        "gap-2",
        // Other
        "group/tabs data-[orientation=horizontal]:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  [
    // Base
    "relative inline-flex items-center justify-center rounded-xl p-0.5 st-label-md-medium text-ink-subtler group-data-[orientation=vertical]/tabs:flex-col",
    // Sizing
    "w-fit group-data-[orientation=vertical]/tabs:h-fit",
    // Variants
    "data-[variant=line]:rounded-none",
    // Other
    "group/tabs-list",
  ],
  {
    variants: {
      variant: {
        default: "bg-surface-muted",
        line: "gap-1 bg-transparent",
        ghost: "gap-1 bg-transparent p-0",
      },
      size: {
        xs: "group-data-[orientation=horizontal]/tabs:h-6 data-[variant=default]:rounded-lg",
        sm: "group-data-[orientation=horizontal]/tabs:h-8",
        md: "group-data-[orientation=horizontal]/tabs:h-9",
        lg: "group-data-[orientation=horizontal]/tabs:h-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      className={cn(tabsListVariants({ variant, size }), className)}
      {...props}
    >
      <TabsIndicator />
      {children}
    </TabsPrimitive.List>
  )
}

function TabsIndicator({ className, ...props }: TabsPrimitive.Indicator.Props) {
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      renderBeforeHydration
      className={cn(
        // Base
        "pointer-events-none absolute top-0 left-0 z-0",
        // Animation — slide between tabs; snap on first paint and for reduced motion
        "transition-[translate,width,height] duration-200 ease-out data-[activation-direction=none]:transition-none motion-reduce:transition-none",
        // Default variant — pill covering the active tab (orientation-agnostic)
        "group-data-[variant=default]/tabs-list:h-(--active-tab-height) group-data-[variant=default]/tabs-list:w-(--active-tab-width) group-data-[variant=default]/tabs-list:[translate:var(--active-tab-left)_var(--active-tab-top)] group-data-[variant=default]/tabs-list:rounded-[10px] group-data-[variant=default]/tabs-list:bg-surface group-data-[variant=default]/tabs-list:shadow-sm",
        // Default variant, XS — smaller pill radius (both selectors so it outranks the base radius)
        "group-data-[size=xs]/tabs-list:group-data-[variant=default]/tabs-list:rounded-md",
        // Ghost variant — flat fill covering the active tab; jumps instead of sliding
        "group-data-[variant=ghost]/tabs-list:h-(--active-tab-height) group-data-[variant=ghost]/tabs-list:w-(--active-tab-width) group-data-[variant=ghost]/tabs-list:[translate:var(--active-tab-left)_var(--active-tab-top)] group-data-[variant=ghost]/tabs-list:rounded-[10px] group-data-[variant=ghost]/tabs-list:bg-surface-hover group-data-[variant=ghost]/tabs-list:transition-none",
        "group-data-[size=xs]/tabs-list:group-data-[variant=ghost]/tabs-list:rounded-md",
        // Line variant — sliding bar along the active edge
        "group-data-[variant=line]/tabs-list:bg-ink",
        // Line — horizontal: bar under the active tab
        "group-data-[orientation=horizontal]/tabs:group-data-[variant=line]/tabs-list:h-0.5 group-data-[orientation=horizontal]/tabs:group-data-[variant=line]/tabs-list:w-(--active-tab-width) group-data-[orientation=horizontal]/tabs:group-data-[variant=line]/tabs-list:[translate:var(--active-tab-left)_calc(var(--active-tab-top)+var(--active-tab-height)+2px)]",
        // Line — vertical: bar to the right of the active tab
        "group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:h-(--active-tab-height) group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:w-0.5 group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:[translate:calc(var(--active-tab-left)+var(--active-tab-width)+2px)_var(--active-tab-top)]",
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        // Base — highlight lives on the shared TabsIndicator
        "relative z-10 inline-flex items-center justify-center whitespace-nowrap text-ink-subtler transition-all group-data-[orientation=vertical]/tabs:justify-start",
        // Sizing
        "flex-1 group-data-[orientation=vertical]/tabs:w-full",
        // XS
        "group-data-[size=xs]/tabs-list:gap-1 group-data-[size=xs]/tabs-list:rounded-md group-data-[size=xs]/tabs-list:px-1.5 group-data-[size=xs]/tabs-list:py-0.5 group-data-[size=xs]/tabs-list:st-label-sm-medium group-data-[size=xs]/tabs-list:[&_svg:not([class*='size-'])]:size-3",
        // SM
        "rounded-[10px] group-data-[size=sm]/tabs-list:gap-1.5 group-data-[size=sm]/tabs-list:px-2.5 group-data-[size=sm]/tabs-list:py-1.5 group-data-[size=sm]/tabs-list:[&_svg:not([class*='size-'])]:size-4",
        // MD
        "group-data-[size=md]/tabs-list:gap-2 group-data-[size=md]/tabs-list:px-3 group-data-[size=md]/tabs-list:py-2 group-data-[size=md]/tabs-list:st-label-md-medium group-data-[size=md]/tabs-list:[&_svg:not([class*='size-'])]:size-4",
        // LG
        "group-data-[size=lg]/tabs-list:gap-2 group-data-[size=lg]/tabs-list:px-4 group-data-[size=lg]/tabs-list:py-3 group-data-[size=lg]/tabs-list:[&_svg:not([class*='size-'])]:size-4",
        // Ghost — own padding per size; inactive tabs fill on hover but keep their text color
        "group-data-[size=xs]/tabs-list:group-data-[variant=ghost]/tabs-list:px-2 group-data-[size=xs]/tabs-list:group-data-[variant=ghost]/tabs-list:py-1",
        "group-data-[size=sm]/tabs-list:group-data-[variant=ghost]/tabs-list:px-3 group-data-[size=sm]/tabs-list:group-data-[variant=ghost]/tabs-list:py-2",
        "group-data-[size=md]/tabs-list:group-data-[variant=ghost]/tabs-list:px-3.5 group-data-[size=md]/tabs-list:group-data-[variant=ghost]/tabs-list:py-2.5",
        "group-data-[size=lg]/tabs-list:group-data-[variant=ghost]/tabs-list:px-4 group-data-[size=lg]/tabs-list:group-data-[variant=ghost]/tabs-list:py-3.5",
        "group-data-[variant=ghost]/tabs-list:hover:bg-surface-hover group-data-[variant=ghost]/tabs-list:not-data-active:hover:text-ink-subtler",
        // Ghost — disabled tabs dim their text instead of the whole tab
        "group-data-[variant=ghost]/tabs-list:disabled:text-ink-disabled group-data-[variant=ghost]/tabs-list:disabled:opacity-100 group-data-[variant=ghost]/tabs-list:aria-disabled:text-ink-disabled group-data-[variant=ghost]/tabs-list:aria-disabled:opacity-100",
        // Active — only the text color changes on the trigger itself
        "data-active:text-ink",
        // Other
        "forced-focus hover:text-ink focus-visible:ring-3 focus-visible:inset-ring focus-visible:ring-ring-brand focus-visible:inset-ring-border-brand focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        // Base
        "text-sm outline-none",
        // Sizing
        "flex-1",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
