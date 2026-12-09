"use client"

import { Button } from "@/components/ui/button"
import { Toast, toastManager } from "@/components/ui/toast"

export default function ToastDemo() {
  return (
    <>
      <Toast />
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
    </>
  )
}
