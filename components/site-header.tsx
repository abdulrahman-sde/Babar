"use client"

import { Sidebar2 } from "reicon-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useSidebar } from "@/components/ui/sidebar"

export function SiteHeader() {
  const { toggleSidebar } = useSidebar()

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <Button
          variant="ghost"
          size="icon-sm"
          className="-ml-1"
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
        >
          <Sidebar2 />
        </Button>
        <Separator
          orientation="vertical"
          className="mx-2 h-4 data-vertical:self-auto"
        />
        <span className="text-sm text-muted-foreground">
          Mobile Parts Wholesale
        </span>
      </div>
    </header>
  )
}