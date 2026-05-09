import React from 'react';
import { Award, Trophy, Star } from 'lucide-react';
import { useLanguage } from '@/components/shared/providers/language-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { EnhancedUser } from '@/types/user';

interface UserAchievementsSectionProps {
  user: EnhancedUser;
}

const UserAchievementsSection: React.FC<UserAchievementsSectionProps> = ({ user }) => {
  const { t } = useLanguage();

  const achievements = [
    {
      icon: <Star size={16} />,
      title: t("Premier test", "First Test"),
      description: t("Complété avec succès", "Completed successfully"),
      unlocked: user.completedTests > 0
    },
    {
      icon: <Trophy size={16} />,
      title: t("Étudiant dévoué", "Dedicated Student"),
      description: t("5 tests complétés", "5 tests completed"),
      unlocked: user.completedTests >= 5
    },
    {
      icon: <Award size={16} />,
      title: t("Maître du test", "Test Master"),
      description: t("10 tests complétés", "10 tests completed"),
      unlocked: user.completedTests >= 10
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Succès et badges", "Achievements & Badges")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {achievements.map((achievement, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border text-center transition-all ${
                achievement.unlocked
                  ? 'border-primary bg-primary/10'
                  : 'border-muted bg-muted/20 opacity-50'
              }`}
            >
              <div className="flex justify-center mb-2">
                {achievement.unlocked ? (
                  <div className="p-2 rounded-full bg-primary text-primary-foreground">
                    {achievement.icon}
                  </div>
                ) : (
                  <div className="p-2 rounded-full bg-muted text-muted-foreground">
                    {achievement.icon}
                  </div>
                )}
              </div>
              <h4 className="font-semibold text-sm mb-1">{achievement.title}</h4>
              <p className="text-xs text-muted-foreground">{achievement.description}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserAchievementsSection;
