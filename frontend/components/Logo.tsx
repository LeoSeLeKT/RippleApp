'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useTheme } from 'next-themes'
import logoImage from './RippleLogoTp.png'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export default function Logo({ className = '', size = 'md' }: LogoProps) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  
  const sizeClasses = {
    sm: 'h-12',
    md: 'h-16',
    lg: 'h-20',
  }

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-3xl',
  }

  const isHorizontal = className.includes('flex-row')
  
  return (
    <Link 
      href="/" 
      className={`flex ${isHorizontal ? 'flex-row items-center gap-3' : 'flex-col items-center gap-1'} ${className}`}
    >
      <div className={`${sizeClasses[size]} relative w-auto`}>
        <Image
          src={logoImage}
          alt="Ripple Logo"
          width={size === 'sm' ? 96 : size === 'md' ? 128 : 160}
          height={size === 'sm' ? 96 : size === 'md' ? 128 : 160}
          className="w-full h-full object-contain drop-shadow-md"
          priority
        />
      </div>
      
      <span className={`${textSizeClasses[size]} font-semibold tracking-tight ${
        isDark 
          ? 'text-gray-200' 
          : 'text-gray-800'
      }`} style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        Ripple
      </span>
    </Link>
  )
}
