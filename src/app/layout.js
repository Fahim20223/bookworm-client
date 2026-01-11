import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'BookWorm - Your Personal Reading Companion',
  description: 'Discover, track, and share your reading journey with BookWorm',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="bookworm">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
