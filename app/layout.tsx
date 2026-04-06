import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Multi-Model Router', description: 'AI model routing demo' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><body>{children}</body></html>
}
