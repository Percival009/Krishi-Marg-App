'use client'

import { useState, useEffect } from 'react'
import { t, type Language } from '@/lib/translations'

interface HeaderProps {
  language: Language
  onLanguageChange: (lang: Language) => void
  location: string
}

export function Header({ language, onLanguageChange, location }: HeaderProps) {
  const [showLanguageMenu, setShowLanguageMenu] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const isDarkMode =
      localStorage.getItem('theme') === 'dark' ||
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
    setIsDark(isDarkMode)
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    }
  }, [])

  const toggleDarkMode = () => {
    const newDarkMode = !isDark
    setIsDark(newDarkMode)
    localStorage.setItem('theme', newDarkMode ? 'dark' : 'light')
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  if (!mounted) return null

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-lg transition-colors duration-200">
      <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between gap-4">
        {/* Title and Location */}
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-primary">{t('header_title', language)}</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {t('header_location', language)}
            </span>
            <span className="text-sm font-bold text-foreground">{location}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="flex items-center justify-center w-11 h-11 rounded-xl bg-secondary border-2 border-border text-foreground hover:bg-muted active:scale-95 transition-all duration-200"
            aria-label="Toggle dark mode"
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? (
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setShowLanguageMenu(!showLanguageMenu)}
              className="flex items-center justify-center w-11 h-11 rounded-xl bg-primary border-2 border-primary text-primary-foreground font-bold text-xs hover:opacity-90 active:scale-95 transition-all duration-200"
              aria-label={t('language', language)}
            >
              {language === 'en' ? 'EN' : 'हि'}
            </button>

            {showLanguageMenu && (
              <div className="absolute right-0 mt-3 bg-card border-2 border-border rounded-xl shadow-xl overflow-hidden min-w-[140px] animate-in fade-in zoom-in-95 duration-200">
                <button
                  onClick={() => {
                    onLanguageChange('en')
                    setShowLanguageMenu(false)
                  }}
                  className={`w-full px-4 py-3 text-left font-semibold text-sm transition-colors duration-200 ${
                    language === 'en'
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground hover:bg-secondary'
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => {
                    onLanguageChange('hi')
                    setShowLanguageMenu(false)
                  }}
                  className={`w-full px-4 py-3 text-left font-semibold text-sm transition-colors duration-200 border-t border-border ${
                    language === 'hi'
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground hover:bg-secondary'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

