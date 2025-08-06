'use client'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@radix-ui/react-dropdown-menu'
import { ChevronDown, Check } from 'lucide-react'

export function Dropdown({ 
  trigger = "Options",
  items = [],
  align = 'start',
  className = ''
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={
        `inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium 
        bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-300
        focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 ${className}`
      }>
        {trigger}
        <ChevronDown className="h-4 w-4 opacity-70 transition-transform duration-300 group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        sideOffset={5}
        className={
          `min-w-[180px] rounded-md border bg-white shadow-lg
          will-change-[opacity,transform] 
          data-[state=open]:animate-in data-[state=closed]:animate-out
          data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0
          data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95
          data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2
          duration-300 ${className}`
        }
      >
        {items.map((item, index) => (
          <DropdownMenuItem
            key={index}
            className={
              `flex items-center px-2 py-1.5 text-sm rounded-sm cursor-pointer
              outline-none focus:bg-gray-100 transition-colors duration-300
              ${item.className || ''}`
            }
            onSelect={item.onSelect}
          >
            {item.icon && <span className="mr-2">{item.icon}</span>}
            {item.label}
            {item.selected && <Check className="ml-auto h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}