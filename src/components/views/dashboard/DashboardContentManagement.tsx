"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { BookOpen, Plus, PlayCircle, CheckCircle2, GraduationCap } from "lucide-react"
import { cn } from "@/lib/utils"
import { RecentActivities } from "./RecentActivities"

interface DashboardContentManagementProps {
  allContent: any[]
  courseFilter: "Tous" | "Publiés" | "Brouillons"
  setCourseFilter: (f: "Tous" | "Publiés" | "Brouillons") => void
  activities: any[]
}

const distributionColors: Record<string, string> = {
  tests: "bg-pink-500",
  videoCourses: "bg-sky-500",
  pdfCourses: "bg-amber-500",
  simulations: "bg-orange-500",
}

const distributionLabels: Record<string, string> = {
  tests: "Tests",
  videoCourses: "Cours Vidéo",
  pdfCourses: "Cours PDF",
  simulations: "Simulation TCF/TEF",
}

export function DashboardContentManagement({
  allContent,
  courseFilter,
  setCourseFilter,
  activities,
}: DashboardContentManagementProps) {
  const courses = allContent.filter((i) => i.type === "courses")
  const filtered = courses.filter((c) => {
    if (courseFilter === "Publiés") return c.status === "published"
    if (courseFilter === "Brouillons") return c.status === "draft"
    return true
  })
  const sorted = [...filtered].sort((a, b) => (b.students || 0) - (a.students || 0))

  // Separate courses into video (VIDEO contentType) and PDF (NOTE contentType)
  const allCourses = allContent.filter((i) => i.type === "courses")
  const videoCourses = allCourses.filter((i) => i.contentType === "VIDEO" || i.totalVideoCount > 0)
  const pdfCourses = allCourses.filter((i) => i.contentType === "NOTE" || (i.totalVideoCount === 0 && i.contentType !== "VIDEO"))

  const counts = {
    tests: allContent.filter((i) => i.type === "tests").length,
    videoCourses: videoCourses.length,
    pdfCourses: pdfCourses.length,
    simulations: allContent.filter((i) => i.type === "simulations").length,
  }

  const topPerformers = [...courses]
    .filter((c) => c.status === "published")
    .sort((a, b) => (b.students || 0) - (a.students || 0))
    .slice(0, 3)

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#2ECC71]">Catalogue</p>
          <h3 className="text-xl font-black uppercase tracking-tight text-foreground">Gestion du contenu</h3>
          <p className="text-sm text-muted-foreground">Performances des cours et répartition du catalogue</p>
        </div>
        <Button asChild className="shrink-0 gap-2 bg-foreground text-background hover:bg-foreground/90">
          <Link href="/content">
            <Plus className="h-4 w-4" />
            Créer un cours
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/80 lg:col-span-2">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-2">
            <CardTitle className="text-base font-semibold">Cours les plus populaires</CardTitle>
            <div className="flex rounded-lg border border-border bg-muted/40 p-0.5">
              {(["Tous", "Publiés", "Brouillons"] as const).map((f) => (
                <Button
                  key={f}
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-8 rounded-md px-3 text-xs font-medium",
                    courseFilter === f && "bg-foreground text-background shadow-sm hover:bg-foreground hover:text-background"
                  )}
                  onClick={() => setCourseFilter(f)}
                >
                  {f}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {sorted.length === 0 ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center m-4">
                <BookOpen className="mb-2 h-10 w-10 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">Aucun cours à afficher</p>
                <p className="text-xs text-muted-foreground">Publiez un cours ou élargissez le filtre.</p>
              </div>
            ) : (
              <div className="max-h-[520px] overflow-y-auto px-4 pb-4 space-y-3">
              {sorted.map((item, index) => {
                const totalEnrolled = item.students ?? item.enrollments ?? 0
                const completedCount = item.completedStudents ?? item.completedEnrollments ?? 0
                const liveViewers = item.liveViewers ?? item.activeStudents ?? 0
                const progress = Math.min(
                  100,
                  Math.round(
                    typeof item.completionRate === "number" && item.completionRate > 0
                      ? item.completionRate
                      : totalEnrolled > 0
                        ? (completedCount / totalEnrolled) * 100
                        : 0
                  )
                )
                const niveau = Array.isArray(item.level)
                  ? item.level.join(" / ")
                  : item.level || null
                return (
                  <div
                    key={item.id || index}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-start"
                  >
                    <div className="flex shrink-0 items-start gap-3">
                      <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-border bg-muted">
                        {item.thumbnail ? (
                          <Avatar className="h-full w-full rounded-xl">
                            <AvatarImage src={item.thumbnail} alt="" className="object-cover" />
                            <AvatarFallback className="rounded-xl text-xs">
                              {(item.title || "?").slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <BookOpen className="h-6 w-6" />
                          </div>
                        )}
                        <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                          {index + 1}
                        </span>
                      </div>
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-semibold leading-tight text-foreground">{item.title}</h4>
                        <Badge
                          variant="secondary"
                          className={
                            item.status === "published"
                              ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                              : "border border-border bg-muted/50 text-muted-foreground"
                          }
                        >
                          {item.status === "published" ? "Publié" : "Brouillon"}
                        </Badge>
                        {niveau && (
                          <Badge variant="outline" className="border-border text-xs text-muted-foreground">
                            <GraduationCap className="mr-1 h-3 w-3" />
                            {niveau}
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        {item.author && (
                          <span>Créé par <span className="font-medium text-foreground">{item.author}</span></span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <PlayCircle className="h-3.5 w-3.5 text-sky-500" />
                          <span className="font-medium text-foreground">{liveViewers}</span> élèves en live
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2ECC71]" />
                          <span className="font-medium text-foreground">{completedCount}</span> complété
                        </span>
                        <span>{totalEnrolled} inscrit(s)</span>
                      </div>
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">Progression moyenne</span>
                          <span className="text-xs font-medium text-foreground">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>
                    </div>
                  </div>
                )
              })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border/80">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Distribution du contenu</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(Object.keys(counts) as (keyof typeof counts)[]).map((key) => (
                <div key={key} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", distributionColors[key])} />
                    {distributionLabels[key]}
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">{counts[key]}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Top contenus</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topPerformers.length === 0 ? (
                <p className="text-sm text-muted-foreground">Pas encore de données de fréquentation.</p>
              ) : (
                topPerformers.map((c, i) => (
                  <div key={c.id || i} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium text-foreground">{c.title}</span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">{c.students ?? 0} inscrits</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <RecentActivities activities={activities} />
        </div>
      </div>
    </section>
  )
}
