"use client"

import { Button } from "@/components/ui/button"
import { createToastManager, Toast } from "@/components/ui/toast"

const typesManager = createToastManager()

export default function ToastTypes() {
  return (
    <>
      <Toast toastManager={typesManager} />
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => typesManager.add({ title: "Event created" })}
        >
          Default
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesManager.add({ type: "success", title: "Event created" })
          }
        >
          Success
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesManager.add({ type: "info", title: "Event starting in 10m" })
          }
        >
          Info
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesManager.add({
              type: "warning",
              title: "Event started 10m ago",
            })
          }
        >
          Warning
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesManager.add({ type: "error", title: "Event cancelled" })
          }
        >
          Error
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesManager.promise(
              new Promise((resolve) => setTimeout(resolve, 2000)),
              {
                loading: { title: "Creating event…" },
                success: { title: "Event created" },
                error: { title: "Event not created" },
              }
            )
          }
        >
          Loading
        </Button>
      </div>
    </>
  )
}
