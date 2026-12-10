import { SiHash, SiX } from "stera-icons"
import { Chip } from "@/components/ui/chip"

export default function ChipWithIcons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Chip variant="subtle">
        <SiHash data-icon="inline-start" />
        Tag
      </Chip>
      <Chip variant="outline">
        <SiHash data-icon="inline-start" />
        Tag
      </Chip>
      <Chip variant="subtle">
        Label
        <SiX data-icon="inline-end" />
      </Chip>
      <Chip variant="outline">
        Label
        <SiX data-icon="inline-end" />
      </Chip>
    </div>
  )
}
