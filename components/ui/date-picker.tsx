// components/ui/date-picker.tsx
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { CalendarDays } from "lucide-react"

export interface DatePickerProps
    extends React.InputHTMLAttributes<HTMLInputElement> { }

const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(
    ({ className, ...props }, ref) => {
        const inputRef = React.useRef<HTMLInputElement>(null)

        // Merge forwarded ref and local ref
        React.useImperativeHandle(ref, () => inputRef.current!)

        function openCalendar() {
            // Modern browsers support showPicker() to force open the date picker
            try {
                inputRef.current?.showPicker()
            } catch {
                // Fallback: just focus the input (older browsers)
                inputRef.current?.focus()
            }
        }

        return (
            <div
                className={cn(
                    "relative flex items-center cursor-pointer group",
                    "rounded-md border border-input bg-background shadow-sm",
                    "hover:border-primary/50 hover:ring-1 hover:ring-primary/20",
                    "transition-all duration-150",
                    className
                )}
                onClick={openCalendar}
            >
                <CalendarDays className="absolute left-3 h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors pointer-events-none" />
                <input
                    ref={inputRef}
                    type="date"
                    className={cn(
                        "flex h-9 w-full rounded-md bg-transparent pl-10 pr-3 py-1",
                        "text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium",
                        "placeholder:text-muted-foreground",
                        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        "cursor-pointer",
                        // Style the native calendar icon
                        "[&::-webkit-calendar-picker-indicator]:opacity-0",
                        "[&::-webkit-calendar-picker-indicator]:absolute",
                        "[&::-webkit-calendar-picker-indicator]:inset-0",
                        "[&::-webkit-calendar-picker-indicator]:w-full",
                        "[&::-webkit-calendar-picker-indicator]:h-full",
                        "[&::-webkit-calendar-picker-indicator]:cursor-pointer",
                    )}
                    {...props}
                />
            </div>
        )
    }
)
DatePicker.displayName = "DatePicker"

export { DatePicker }
