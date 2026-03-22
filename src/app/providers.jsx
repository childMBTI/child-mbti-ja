'use client'

import { AuthProvider } from '../contexts/AuthContext'
import { LanguageProvider } from '../contexts/LanguageContext'
import { FreeTrialProvider } from '../contexts/FreeTrialContext'

export function Providers({ children }) {
  return (
    <AuthProvider>
      <LanguageProvider>
        <FreeTrialProvider>
          {children}
        </FreeTrialProvider>
      </LanguageProvider>
    </AuthProvider>
  )
}
