import React from 'react';
import { BookOpen, TestTube } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { EnhancedUser } from '@/types/user';

interface UserCoursesHistoryProps {
  user: EnhancedUser;
}

const UserCoursesHistory: React.FC<UserCoursesHistoryProps> = ({ user }) => {
  const { t } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen size={16} />
          {t("Cours et Tests", "Courses & Tests")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="courses">{t("Cours", "Courses")}</TabsTrigger>
            <TabsTrigger value="tests">{t("Tests", "Tests")}</TabsTrigger>
          </TabsList>
          <TabsContent value="courses" className="space-y-4">
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
              <p>{t("Aucun cours inscrit", "No courses enrolled")}</p>
              <p className="text-sm">{user.enrollments || 0} {t("cours disponibles", "courses available")}</p>
            </div>
          </TabsContent>
          <TabsContent value="tests" className="space-y-4">
            <div className="text-center py-8 text-muted-foreground">
              <TestTube size={48} className="mx-auto mb-4 opacity-50" />
              <p>{t("Tests complétés", "Completed Tests")}: {user.completedTests || 0}</p>
              <p className="text-sm">{t("Tentatives totales", "Total attempts")}: {user.testAttempts || 0}</p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default UserCoursesHistory;
