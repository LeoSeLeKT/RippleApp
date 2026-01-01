'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import Logo from './Logo'
import NotificationsBell from './NotificationsBell'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, logout } = useAuthStore()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  const navItems = [
    { href: '/feed', label: 'Feed' },
    { href: '/discover', label: 'Discover' },
    { href: '/bookmarks', label: 'Bookmarks' },
    { href: '/profile', label: 'Profile' },
  ]

  if (!user) return null

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Logo size="md" className="flex-row gap-3" />
          
          <div className="flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`px-4 py-2.5 rounded-md text-base font-medium transition-colors flex items-center gap-2 ${
                  pathname === item.href
                    ? 'text-ripple-dark dark:text-ripple-light bg-ripple-light/10 dark:bg-ripple-dark/20'
                    : 'text-gray-700 dark:text-gray-300 hover:text-ripple-dark dark:hover:text-ripple-light'
                }`}
                aria-label={item.label}
              >
                {item.href === '/discover' ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                ) : (
                  item.label
                )}
              </button>
            ))}
            
            <NotificationsBell />
            
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
            )}
            
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 bg-ripple-default hover:bg-ripple-dark text-white rounded-md text-base font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

