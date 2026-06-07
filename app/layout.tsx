import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { EmployeeProvider } from '@/context/EmployeeContext'
import { PayrollProvider } from '@/context/PayrollContext'
import { UserProvider } from '@/context/UserContext'
import { AppLayout } from '@/components/AppLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Payroll System - PT. Hijau Surya',
  description: 'Employee Payroll Management System',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased bg-background text-foreground">
        <AuthProvider>
          <EmployeeProvider>
            <PayrollProvider>
              <UserProvider>
                <ProtectedRoute>
                  <AppLayout>
                    {children}
                  </AppLayout>
                </ProtectedRoute>
              </UserProvider>
            </PayrollProvider>
          </EmployeeProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
