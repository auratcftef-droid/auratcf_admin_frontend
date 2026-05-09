"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface CustomSwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const CustomSwitch = React.forwardRef<HTMLInputElement, CustomSwitchProps>(
  ({ className, checked, onCheckedChange, disabled, size = 'md', ...props }, ref) => {
    const [isChecked, setIsChecked] = React.useState(checked || false)
    
    React.useEffect(() => {
      setIsChecked(checked || false)
    }, [checked])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newChecked = e.target.checked
      setIsChecked(newChecked)
      onCheckedChange?.(newChecked)
    }

    const sizeClasses = {
      sm: 'w-8 h-4',
      md: 'w-11 h-6',
      lg: 'w-14 h-8'
    }

    const thumbSizeClasses = {
      sm: 'w-3 h-3',
      md: 'w-5 h-5',
      lg: 'w-6 h-6'
    }

    const thumbTranslateClasses = {
      sm: isChecked ? 'translate-x-4' : 'translate-x-0.5',
      md: isChecked ? 'translate-x-5' : 'translate-x-0.5',
      lg: isChecked ? 'translate-x-6' : 'translate-x-1'
    }

    return (
      <label className={cn("relative inline-block", className)}>
        <input
          type="checkbox"
          className="sr-only"
          ref={ref}
          checked={isChecked}
          onChange={handleChange}
          disabled={disabled}
          {...props}
        />
        <div
          className={cn(
            "relative block cursor-pointer rounded-full transition-colors duration-200 ease-in-out",
            "border-2 border-transparent",
            sizeClasses[size],
            isChecked 
              ? "bg-green-500 dark:bg-green-600" 
              : "bg-gray-200 dark:bg-gray-700",
            disabled && "opacity-50 cursor-not-allowed",
            !disabled && "hover:opacity-90"
          )}
        >
          <div
            className={cn(
              "absolute top-0.5 left-0.5 block rounded-full bg-white transition-transform duration-200 ease-in-out shadow-md",
              thumbSizeClasses[size],
              thumbTranslateClasses[size],
              disabled && "bg-gray-400"
            )}
          >
            {/* Inner dot for better visual */}
            <div className={cn(
              "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full",
              size === 'sm' ? 'w-1.5 h-1.5' : size === 'md' ? 'w-2 h-2' : 'w-2.5 h-2.5',
              isChecked 
                ? "bg-green-100 dark:bg-green-200" 
                : "bg-gray-300 dark:bg-gray-600"
            )} />
          </div>
        </div>
      </label>
    )
  }
)

CustomSwitch.displayName = "CustomSwitch"

export { CustomSwitch }
