"use client"

import { Button } from "@/components/ui/button"
import {
  createToastManager,
  Toast,
  type ToastPosition,
} from "@/components/ui/toast"

// One manager per position: each <Toast /> renders a single viewport
const positions: {
  position: ToastPosition
  label: string
  manager: ReturnType<typeof createToastManager>
}[] = [
  { position: "top-left", label: "Top left", manager: createToastManager() },
  {
    position: "top-center",
    label: "Top center",
    manager: createToastManager(),
  },
  { position: "top-right", label: "Top right", manager: createToastManager() },
  {
    position: "bottom-left",
    label: "Bottom left",
    manager: createToastManager(),
  },
  {
    position: "bottom-center",
    label: "Bottom center",
    manager: createToastManager(),
  },
  {
    position: "bottom-right",
    label: "Bottom right",
    manager: createToastManager(),
  },
]

export default function ToastPositions() {
  return (
    <>
      {positions.map(({ position, manager }) => (
        <Toast key={position} position={position} toastManager={manager} />
      ))}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {positions.map(({ position, label, manager }) => (
          <Button
            key={position}
            variant="outline"
            onClick={() => manager.add({ title: "Event created" })}
          >
            {label}
          </Button>
        ))}
      </div>
    </>
  )
}
