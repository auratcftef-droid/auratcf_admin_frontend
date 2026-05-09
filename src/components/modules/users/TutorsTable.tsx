"use client"

import React from "react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import type { EnhancedUser } from "@/types/user"
import StatusBadge from "@/components/atoms/StatusBadge"
import OnlineStatusBadge from "@/components/atoms/OnlineStatusBadge"
import UserAvatar from "@/components/atoms/UserAvatar"
import UserActionsDropdown from "./UserActionsDropdown"
import { getComprehensiveProfilePictureUrl } from '@/lib/utils/profilePicture'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import styles from "./TutorsTable.module.css"

// Extended interface for tutor data
interface TutorData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  lastLoginAt?: string;
  isOnline?: boolean;
  profileImage?: string;
  _count: {
    createdCourses: number;
    createdTests: number;
    createdLiveSessions: number;
    posts: number;
  };
  oneOnOneSessions: number;
  completedRequests: number;
  tcfTefSimulations: number;
  reputationScore: number;
}

interface TutorsTableProps {
  tutors: TutorData[]
  paginationData: any
  filters: {
    page: number
    setPage: (page: number) => void
    limit: number
    setLimit: (limit: number) => void
  }
  actions: {
    onView: (tutor: TutorData) => void
    onDelete: (tutor: TutorData) => void
    onMessage?: (tutor: TutorData) => void
    onSuspend: (tutor: TutorData) => void
  }
}

export default function TutorsTable({ 
  tutors, 
  paginationData, 
  filters,
  actions
}: TutorsTableProps) {
  const { t } = useLanguage()

  const handleSuspend = (tutor: TutorData) => {
    actions.onSuspend(tutor)
  }

  const handleMessage = (tutor: TutorData) => {
    if (actions.onMessage) {
      actions.onMessage(tutor)
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'JUNIOR_MANAGER':
        return t("admin.users.roles.junior", "Junior Tutor")
      case 'SENIOR_MANAGER':
        return t("admin.users.roles.senior", "Senior Tutor")
      default:
        return role
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.tableWrapper}>
        <Table>
          <TableHeader>
            <TableRow className={styles.headerRow}>
              <TableHead className="w-12 p-3">
                <input type="checkbox" className={styles.checkbox} />
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.tutor", "Tutor")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.role", "Role")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.status", "Status")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.liveClasses", "Live Classes")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.oneOnOne", "1-on-1 Sessions")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.courses", "Courses")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.tests", "Tests")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.reviews", "TCF/TEF")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.joinDate", "Joined")}
              </TableHead>
              <TableHead className={styles.tableHeader}>
                {t("admin.users.table.actions", "Actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tutors.map((tutor) => (
              <TableRow key={tutor.id} className={styles.row}>
                <TableCell className={styles.cell}>
                  <input type="checkbox" className={styles.checkbox} />
                </TableCell>

                <TableCell className={styles.cell}>
                  <div className={styles.userInfo}>
                    <UserAvatar
                      firstName={tutor.firstName}
                      lastName={tutor.lastName}
                      role={tutor.role}
                      imageUrl={getComprehensiveProfilePictureUrl(tutor.email, tutor.profileImage)}
                      isOnline={tutor.isOnline || false}
                      size="md"
                    />
                    <div className={styles.nameContainer}>
                      <div className={styles.name}>
                        {tutor.firstName} {tutor.lastName}
                      </div>
                      <div className={styles.email}>{tutor.email}</div>
                    </div>
                  </div>
                </TableCell>

                <TableCell className={styles.cell}>
                  <div className={styles.roleBadge}>
                    {getRoleLabel(tutor.role)}
                  </div>
                </TableCell>

                <TableCell className={styles.cell}>
                  <OnlineStatusBadge isOnline={tutor.isOnline || false} />
                </TableCell>

                <TableCell className={styles.cell}>
                  <div className={styles.statNumber}>
                    {tutor._count?.createdLiveSessions || 0}
                  </div>
                </TableCell>

                <TableCell className={styles.cell}>
                  <div className={styles.statNumber}>
                    {tutor.oneOnOneSessions || 0}
                  </div>
                </TableCell>

                <TableCell className={styles.cell}>
                  <div className={styles.statNumber}>
                    {tutor._count?.createdCourses || 0}
                  </div>
                </TableCell>

                <TableCell className={styles.cell}>
                  <div className={styles.statNumber}>
                    {tutor._count?.createdTests || 0}
                  </div>
                </TableCell>

                <TableCell className={styles.cell}>
                  <div className={styles.statNumber}>
                    {tutor.tcfTefSimulations || 0}
                  </div>
                </TableCell>

                <TableCell className={styles.cell}>
                  <div className={styles.date}>
                    {new Date(tutor.createdAt).toLocaleDateString()}
                  </div>
                </TableCell>

                <TableCell className={styles.cell}>
                  <UserActionsDropdown
                    user={tutor}
                    onView={actions.onView}
                    onMessage={handleMessage}
                    onSuspend={handleSuspend}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <div className={styles.pageInfo}>
          {t("admin.users.pagination.showing", "Showing")} {((filters.page - 1) * filters.limit) + 1}–{Math.min(filters.page * filters.limit, paginationData.total)} {t("admin.users.pagination.of", "of")} {paginationData.total} {t("admin.users.tutors", "tutors")}
        </div>
        
        <div className={styles.paginationActions}>
          <div className={styles.rowsPerPage}>
            <span className={styles.label}>{t("admin.users.pagination.rowsPerPage", "Rows per page")}</span>
            <Select
              value={filters.limit.toString()}
              onValueChange={(val) => {
                filters.setLimit(parseInt(val))
                filters.setPage(1)
              }}
            >
              <SelectTrigger className={styles.rowsTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={styles.rowsContent}>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className={styles.pageNavigation}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => filters.setPage(filters.page - 1)}
              disabled={filters.page === 1}
            >
              {t("common.previous", "Previous")}
            </Button>
            <span className={styles.pageNumber}>
              {filters.page} / {paginationData.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => filters.setPage(filters.page + 1)}
              disabled={filters.page >= paginationData.totalPages}
            >
              {t("common.next", "Next")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
