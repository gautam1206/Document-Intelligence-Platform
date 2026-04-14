'use client'

import Link from 'next/link'
import { useAuthStore } from '@/src/store/useAuthStore'
import { Button } from '@/src/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/src/components/ui/dropdown-menu'
import { User, LogOut, FileText, MessageCircle } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuthStore()

  return (
    <nav className="border-b border-border/20 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <FileText className="h-8 w-8 text-primary" />
            <span className="font-bold text-xl bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              DocAI
            </span>
          </Link>

          <div className="flex items-center space-x-2">
            {user ? (
              <>
                <Link href="/" className="inline-flex">
                  <Button variant="ghost" size="sm" className="flex items-center space-x-1">
                    <MessageCircle className="h-4 w-4" />
                    <span>Chats</span>
                  </Button>
                </Link>
                <div className="relative">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center space-x-2">
                        <User className="h-5 w-5" />
                        <span>{user.name || user.email}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={logout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </>
            ) : (
              <Button asChild>
                <Link href="#auth-modal">Get Started</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}