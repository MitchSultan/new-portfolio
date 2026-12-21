"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { GalleryVerticalEndIcon } from "lucide-react"

import { LoginForm } from "@/components/login-form"
import { supabase } from "../lib/supabase/server"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError("")

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (signInError) throw signInError
      router.replace("/admin")
    } catch (signInError) {
      console.error("Admin sign-in failed:", signInError)
      setError("Sign-in failed. Check your administrator email and password.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-2">
      <div className="flex flex-col gap-8 p-6 md:p-10">
        <Link
          href="/"
          className="flex items-center gap-2 self-center font-medium md:self-start"
        >
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <GalleryVerticalEndIcon className="size-4" />
          </span>
          MadeByMitch Admin
        </Link>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <LoginForm
              email={email}
              password={password}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onSubmit={handleSubmit}
              error={error}
              loading={loading}
            />
          </div>
        </div>
      </div>
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <p className="relative text-sm font-medium">MadeByMitch · Admin</p>
        <div className="relative max-w-lg">
          <p className="text-4xl font-semibold leading-tight tracking-tight">
            A clearer view of your work, audience, and guide requests.
          </p>
          <p className="mt-4 text-sm text-primary-foreground/75">
            Sign in to manage your portfolio and see who requested the free guide.
          </p>
        </div>
        <p className="relative text-xs text-primary-foreground/70">
          Private workspace
        </p>
      </div>
    </main>
  )
}
