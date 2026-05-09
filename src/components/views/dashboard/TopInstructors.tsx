import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Star } from "lucide-react"

interface TopInstructorsProps {
  instructors: any[]
}

export function TopInstructors({ instructors }: TopInstructorsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Instructors</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {instructors.slice(0, 5).map((instructor, index) => (
            <div key={instructor.id || index} className="flex items-center gap-3">
              <div className="relative">
                <Avatar>
                  <AvatarImage src={instructor.profileImage} />
                  <AvatarFallback>
                    {instructor.firstName?.charAt(0)}{instructor.lastName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="flex-1">
                <div className="font-medium">
                  {instructor.firstName} {instructor.lastName}
                </div>
                <div className="text-sm text-[hsl(var(--muted-foreground))]">
                  {instructor.sessions || 0} sessions
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="font-medium">{instructor.rating || '4.5'}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
