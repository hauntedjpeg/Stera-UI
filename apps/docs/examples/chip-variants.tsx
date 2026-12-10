import { Chip } from "@/components/ui/chip"

export default function ChipVariants() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Chip variant="subtle">Subtle</Chip>
      <Chip variant="outline">Outline</Chip>
    </div>
  )
}
