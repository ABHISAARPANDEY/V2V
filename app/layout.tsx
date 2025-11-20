import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'V2V Admin Panel',
  description: 'Admin panel for V2V Vehicle Registration & Detection System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

