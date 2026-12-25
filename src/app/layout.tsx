import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/outfit'
import '../index.css'

export const metadata: Metadata = {
  title: 'INDIGO | Live Rooms, Creators & PK Battles',
  description:
    'Explore music rooms, creator profiles, voice chats, virtual gifts and room battles in an interactive INDIGO preview.',
  icons: {
    icon: '/indigo-icon.svg',
  },
}

export const viewport: Viewport = {
  themeColor: '#0b0b21',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
