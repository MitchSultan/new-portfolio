"use client"

import { usePathname } from "next/navigation"

import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

const pageTitles = {
  "/admin": "Dashboard",
  "/admin/projects": "Projects",
  "/admin/affiliates": "Affiliates",
  "/admin/guide-subscribers": "Guide subscribers",
  "/admin/Blogs": "Blog posts",
}

export function SiteHeader() {
  const pathname = usePathname()
  const matchingPath = Object.keys(pageTitles)
    .sort((a, b) => b.length - a.length)
    .find((path) => pathname === path || pathname.startsWith(`${path}/`))

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 h-4" />
        <h1 className="text-base font-medium">
          {pageTitles[matchingPath] || "Admin"}
        </h1>
      </div>
    </header>
  )
}
