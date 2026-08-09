import type { ReactNode } from "react"

import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function StatCard({
  label,
  value,
  hint,
  badge,
  icon,
}: {
  label: string
  value: string
  hint?: string
  badge?: ReactNode
  icon?: ReactNode
}) {
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          {icon}
          {label}
        </CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>
        {badge && <CardAction>{badge}</CardAction>}
      </CardHeader>
      {hint && (
        <CardDescription className="px-(--card-spacing) pb-(--card-spacing) text-muted-foreground">
          {hint}
        </CardDescription>
      )}
    </Card>
  )
}