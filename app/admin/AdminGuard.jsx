"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { supabase } from "../lib/supabase/server"

export default function AdminGuard({ children }) {
  const router = useRouter()
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState("")

  useEffect(() => {
    let active = true
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      if (!nextSession) {
        setSession(null)
        router.replace("/login")
        return
      }

      setSession(nextSession)
      setLoading(false)
    })

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return
        if (error) throw error
        if (!data.session) {
          router.replace("/login")
          return
        }

        setSession(data.session)
        setLoading(false)
      })
      .catch((error) => {
        console.error("Unable to verify admin session:", error)
        if (!active) return
        setAuthError("Unable to verify your sign-in. Please sign in again.")
        setLoading(false)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [router])

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error("Unable to sign out:", error)
      setAuthError("Unable to sign out. Please try again.")
      return
    }
    router.replace("/login")
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Checking admin access...
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center">
        {authError || "Redirecting to sign in..."}
      </div>
    )
  }

  const user = {
    name:
      session.user.user_metadata?.full_name ||
      session.user.email?.split("@")[0] ||
      "Admin",
    email: session.user.email || "",
  }

  return (
    <SidebarProvider
      style={{
        "--sidebar-width": "18rem",
        "--header-height": "3rem",
      }}
    >
      <AppSidebar user={user} onLogout={handleLogout} />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {authError && (
            <p role="alert" className="text-sm text-destructive">
              {authError}
            </p>
          )}
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
