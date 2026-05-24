"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface DashboardRecentPaymentsProps {
  payments: any[]
}

function payUser(p: any): string {
  const u = p.user
  if (!u) return "—"
  const n = `${u.firstName || ""} ${u.lastName || ""}`.trim()
  return n || u.email || "—"
}

function payEmail(p: any): string {
  return p.user?.email || "—"
}

function formatPayDate(iso: string | undefined) {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleDateString("fr-FR")
}

export function DashboardRecentPayments({ payments }: DashboardRecentPaymentsProps) {
  const rows = Array.isArray(payments) ? payments.slice(0, 8) : []

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-lg font-semibold text-foreground">Paiements récents</h3>
        <p className="text-sm text-muted-foreground">Dernières transactions complétées (aperçu)</p>
      </div>
      <Card className="border-border/80">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Transactions</CardTitle>
          <CardDescription>{rows.length} entrée(s) sur la période chargée</CardDescription>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Aucun paiement récent.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((p) => (
                  <TableRow key={p.id || `${payEmail(p)}-${String(p.createdAt)}`}>
                    <TableCell className="font-medium">{payUser(p)}</TableCell>
                    <TableCell className="text-muted-foreground">{payEmail(p)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {p.amount != null ? `${p.amount} ${p.currency || "XAF"}` : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                      >
                        {p.status === "COMPLETED" ? "Complété" : p.status || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatPayDate(p.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
