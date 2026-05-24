"use client"

import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search } from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"

interface SessionsFilterProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  categoryFilter: string
  onCategoryChange: (value: string) => void
  levelFilter: string
  onLevelChange: (value: string) => void
  statusFilter: string
  onStatusChange: (value: string) => void
}

export default function SessionsFilter({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  levelFilter,
  onLevelChange,
  statusFilter,
  onStatusChange
}: SessionsFilterProps) {
  const { t } = useLanguage()

  return (
    <div className="flex flex-wrap items-center gap-4 mb-6 min-h-[40px]">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[hsl(var(--muted-foreground))] w-4 h-4" />
        <Input
          placeholder={t("Rechercher...", "Search...")}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]"
        />
      </div>
      <Select value={categoryFilter} onValueChange={onCategoryChange}>
        <SelectTrigger className="w-[180px] bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
          <SelectValue placeholder={t("Catégorie", "Category")} />
        </SelectTrigger>
        <SelectContent position="popper" sideOffset={4}>
          <SelectItem value="all">{t("Toutes", "All")}</SelectItem>
          {/* Note: grammaire and vocabulaire removed (part of expression_ecrite) */}
          <SelectItem value="comprehension_ecrite">{t("Compréhension écrite", "Reading")}</SelectItem>
          <SelectItem value="comprehension_orale">{t("Compréhension orale", "Listening")}</SelectItem>
          <SelectItem value="expression_ecrite">{t("Expression écrite (Grammaire & Vocabulaire)", "Writing (Grammar & Vocabulary)")}</SelectItem>
          <SelectItem value="expression_orale">{t("Expression orale", "Speaking")}</SelectItem>
          <SelectItem value="methodologie_tcf">{t("Méthodologie TCF", "TCF Method")}</SelectItem>
        </SelectContent>
      </Select>
      <Select value={levelFilter} onValueChange={onLevelChange}>
        <SelectTrigger className="w-[180px] bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
          <SelectValue placeholder={t("Niveau", "Level")} />
        </SelectTrigger>
        <SelectContent position="popper" sideOffset={4}>
          <SelectItem value="all">{t("Tous", "All")}</SelectItem>
          <SelectItem value="A1">A1</SelectItem>
          <SelectItem value="A2">A2</SelectItem>
          <SelectItem value="B1">B1</SelectItem>
          <SelectItem value="B2">B2</SelectItem>
          <SelectItem value="C1">C1</SelectItem>
          <SelectItem value="C2">C2</SelectItem>
        </SelectContent>
      </Select>
      <Select value={statusFilter} onValueChange={onStatusChange}>
        <SelectTrigger className="w-[180px] bg-[hsl(var(--card))] border-[hsl(var(--border))] dark:border-[hsl(var(--border))] text-[hsl(var(--foreground))]">
          <SelectValue placeholder={t("Statut", "Status")} />
        </SelectTrigger>
        <SelectContent position="popper" sideOffset={4}>
          <SelectItem value="all">{t("Tous", "All")}</SelectItem>
          <SelectItem value="scheduled">{t("Programmée", "Scheduled")}</SelectItem>
          <SelectItem value="live">{t("En cours", "Live")}</SelectItem>
          <SelectItem value="completed">{t("Terminé", "Completed")}</SelectItem>
          <SelectItem value="cancelled">{t("Annulé", "Cancelled")}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
