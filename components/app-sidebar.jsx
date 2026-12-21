"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3Icon,
  FolderKanbanIcon,
  LayoutDashboardIcon,
  MailIcon,
  NewspaperIcon,
  UsersIcon,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const navigation = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboardIcon },
  { title: "Projects", url: "/admin/projects", icon: FolderKanbanIcon },
  { title: "Affiliates", url: "/admin/affiliates", icon: UsersIcon },
  { title: "Guide subscribers", url: "/admin/guide-subscribers", icon: MailIcon },
  { title: "Blog posts", url: "/admin/Blogs", icon: NewspaperIcon },
]

export function AppSidebar({ user, onLogout, ...props }) {
  const pathname = usePathname()
  const items = navigation.map((item) => ({
    ...item,
    isActive:
      pathname === item.url ||
      (item.url !== "/admin" && pathname.startsWith(`${item.url}/`)),
    icon: <item.icon />,
  }))

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="MadeByMitch Admin"
              render={<Link href="/admin" />}
            >
              <BarChart3Icon />
              <span className="font-semibold">MadeByMitch Admin</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <NavMain items={items} />
      <SidebarFooter>
        <NavUser user={user} onLogout={onLogout} />
      </SidebarFooter>
    </Sidebar>
  )
}
