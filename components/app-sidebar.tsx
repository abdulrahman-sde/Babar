"use client"

import * as React from "react"

import { NavMain, type NavItem } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Banknote, Home, Layers, Package, Store, Users } from "reicon-react"

const navMain = {
  user: {
    name: "Babar Traders",
    email: "admin@babartraders.pk",
    avatar: "",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <Home />,
    },
    {
      title: "POS / New Order",
      url: "/dashboard/orders/new",
      icon: <Store />,
    },
    {
      title: "Orders",
      url: "/dashboard/orders",
      icon: <Package />,
    },
    {
      title: "Inventory",
      url: "/dashboard/inventory",
      icon: <Layers />,
    },
    {
      title: "Customers",
      url: "/dashboard/customers",
      icon: <Users />,
    },
    {
      title: "Payments",
      url: "/dashboard/payments",
      icon: <Banknote />,
    },
  ] as NavItem[],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={<a href="/dashboard" />}
            >
              <Store className="size-5!" />
              <span className="text-base font-semibold">Babar Traders</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={navMain.user} />
      </SidebarFooter>
    </Sidebar>
  )
}