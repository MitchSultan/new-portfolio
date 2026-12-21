"use client"

import {
  BarChart3Icon,
  FileTextIcon,
  FolderKanbanIcon,
  MailIcon,
} from "lucide-react"

import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const cards = [
  {
    key: "visitors",
    title: "Page views",
    description: "Recorded site visits",
    icon: BarChart3Icon,
  },
  {
    key: "subscribers",
    title: "Guide subscribers",
    description: "Free guide requests",
    icon: MailIcon,
  },
  {
    key: "projects",
    title: "Projects",
    description: "Portfolio entries",
    icon: FolderKanbanIcon,
  },
  {
    key: "posts",
    title: "Published posts",
    description: "Live blog articles",
    icon: FileTextIcon,
  },
]

export function SectionCards({ metrics, loading }) {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2 xl:grid-cols-4 lg:px-6">
      {cards.map(({ key, title, description, icon: Icon }) => (
        <Card key={key} className="@container/card">
          <CardHeader>
            <CardDescription>{title}</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {loading ? "…" : metrics[key] ?? "—"}
            </CardTitle>
            <CardAction>
              <Icon className="size-5 text-muted-foreground" />
            </CardAction>
          </CardHeader>
          <CardFooter className="text-sm text-muted-foreground">
            {description}
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
