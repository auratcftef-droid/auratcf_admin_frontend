import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import StatusBadge from "./StatusBadge"

interface UserAvatarProps {
  firstName?: string
  lastName?: string
  profileImage?: string
  status?: string
  size?: 'sm' | 'md' | 'lg'
}

export function UserAvatar({ 
  firstName, 
  lastName, 
  profileImage, 
  status,
  size = 'md' 
}: UserAvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  }

  const initials = `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <Avatar className={sizeClasses[size]}>
          <AvatarImage src={profileImage} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        {status && (
          <div className="absolute -bottom-1 -right-1">
            <StatusBadge status={status as 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'} />
          </div>
        )}
      </div>
      <div>
        <div className="font-medium">
          {firstName} {lastName}
        </div>
      </div>
    </div>
  )
}
