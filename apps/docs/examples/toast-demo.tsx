"use client"

import { Button } from "@/components/ui/button"
import { Toast, toastManager } from "@/components/ui/toast"

export default function ToastDemo() {
  return (
    <>
      <Toast />
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() =>
            toastManager.add({
              title: "Event created",
              actionProps: {
                children: "Undo",
                onClick: () => {},
              },
            })
          }
        >
          Toast
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toastManager.add({
              title: "Event created",
              description: "Sunday, Dec 3 at 9:00 AM",
              actionProps: {
                children: "Undo",
                onClick: () => {},
              },
            })
          }
        >
          With description
        </Button>
      </div>
    </>
  )
}
