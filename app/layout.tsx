import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'COMRADII — AI Transformation Assurance',
  description: 'Plan AI initiatives, organize assurance evidence, and make informed decisions with COMRADII.',
  generator: 'v0.app',
  icons: {
    icon: '/comradii-logo.png',
    apple: '/comradii-logo.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f8fb' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1728' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{var p=localStorage.getItem('comradii.theme');if(p!=='dark')p='light';document.documentElement.dataset.theme=p;document.documentElement.style.colorScheme=p}catch(e){document.documentElement.dataset.theme='light';document.documentElement.style.colorScheme='light'}" }} />
      </head>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
