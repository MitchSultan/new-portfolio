"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { SectionCards } from "@/components/section-cards"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { supabase } from "../lib/supabase/server"

const PAGE_SIZE = 1000
const DAYS_TO_CHART = 90

function createTrendData(rows) {
  const counts = new Map()
  for (const row of rows) {
    const date = new Date(row.created_at).toISOString().slice(0, 10)
    counts.set(date, (counts.get(date) || 0) + 1)
  }

  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  return Array.from({ length: DAYS_TO_CHART }, (_, index) => {
    const date = new Date(today)
    date.setUTCDate(today.getUTCDate() - DAYS_TO_CHART + index + 1)
    const key = date.toISOString().slice(0, 10)
    return { date: key, requests: counts.get(key) || 0 }
  })
}

async function fetchSignupHistory(startDate) {
  const rows = []
  let offset = 0

  while (true) {
    const { data, error } = await supabase
      .from("guide_subscribers")
      .select("created_at")
      .gte("created_at", startDate)
      .order("created_at", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1)

    if (error) throw error
    rows.push(...(data || []))
    if (!data || data.length < PAGE_SIZE) return rows
    offset += PAGE_SIZE
  }
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    visitors: null,
    subscribers: null,
    projects: null,
    posts: null,
  })
  const [recentSubscribers, setRecentSubscribers] = useState([])
  const [trendData, setTrendData] = useState([])
  const [loading, setLoading] = useState(true)
  const [unavailable, setUnavailable] = useState([])

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      setLoading(true)
      const failures = []

      try {
        const startDate = new Date()
        startDate.setUTCHours(0, 0, 0, 0)
        startDate.setUTCDate(startDate.getUTCDate() - DAYS_TO_CHART + 1)
        const startDateIso = startDate.toISOString()

        const [visitors, subscribers, projects, posts, recent] =
          await Promise.all([
            supabase
              .from("visitors")
              .select("*", { count: "exact", head: true }),
            supabase
              .from("guide_subscribers")
              .select("id", { count: "exact", head: true }),
            supabase
              .from("projects")
              .select("id", { count: "exact", head: true }),
            supabase
              .from("posts")
              .select("id", { count: "exact", head: true })
              .eq("status", "published"),
            supabase
              .from("guide_subscribers")
              .select("id, name, email, created_at, updated_at")
              .order("updated_at", { ascending: false })
              .limit(8),
          ])

        const metricResults = { visitors, subscribers, projects, posts }
        const nextMetrics = {}
        for (const [key, result] of Object.entries(metricResults)) {
          if (result.error) {
            console.error(`Failed to load ${key} dashboard metric:`, result.error)
            failures.push(key)
            nextMetrics[key] = null
          } else {
            nextMetrics[key] = result.count || 0
          }
        }

        if (recent.error) {
          console.error("Failed to load recent guide subscribers:", recent.error)
          failures.push("guide subscriber list")
        }

        let trendRows = []
        try {
          trendRows = await fetchSignupHistory(startDateIso)
        } catch (error) {
          console.error("Failed to load guide request chart data:", error)
          failures.push("guide request chart")
        }

        if (!active) return
        setMetrics(nextMetrics)
        setRecentSubscribers(recent.data || [])
        setTrendData(createTrendData(trendRows))
        setUnavailable(failures)
      } catch (error) {
        console.error("Failed to load admin dashboard:", error)
        if (!active) return
        setUnavailable(["dashboard data"])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="@container/main flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 px-4 lg:px-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Overview</h2>
          <p className="text-sm text-muted-foreground">
            A snapshot of your site and guide signups.
          </p>
        </div>
        <Button render={<Link href="/admin/guide-subscribers" />}>
          View guide subscribers
        </Button>
      </div>

      {unavailable.length > 0 && (
        <p
          role="alert"
          className="mx-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive lg:mx-6"
        >
          Some dashboard data is unavailable. Check Supabase access and confirm
          the guide subscriber migration has been applied.
        </p>
      )}

      <SectionCards metrics={metrics} loading={loading} />

      <div className="px-4 lg:px-6">
        <ChartAreaInteractive data={trendData} loading={loading} />
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent guide requests</CardTitle>
            <CardDescription>
              The latest people who requested the free guide.
            </CardDescription>
            <CardAction>
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/admin/guide-subscribers" />}
              >
                View all
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="py-6 text-sm text-muted-foreground">
                Loading recent requests...
              </p>
            ) : recentSubscribers.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                {unavailable.includes("guide subscriber list")
                  ? "Subscriber data could not be loaded. Check the migration and access policies."
                  : "No guide requests yet."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-right">Last requested</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentSubscribers.map((subscriber) => (
                      <TableRow key={subscriber.id}>
                        <TableCell className="font-medium">
                          {subscriber.name}
                        </TableCell>
                        <TableCell>
                          <a
                            href={`mailto:${subscriber.email}`}
                            className="hover:underline"
                          >
                            {subscriber.email}
                          </a>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatDate(subscriber.updated_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
