"use client"

import { type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "reicon-react"

export function PageHeader({
  title,
  description,
  back,
  actions,
}: {
  title: string
  description?: string
  back?: boolean
  actions?: ReactNode
}) {
  const router = useRouter()

  return (
    <div className="flex flex-col gap-2 px-4 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            {back && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => router.back()}
                aria-label="Go back"
              >
                <ArrowLeft />
              </Button>
            )}
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          </div>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      <Separator className="mt-2" />
    </div>
  )
}