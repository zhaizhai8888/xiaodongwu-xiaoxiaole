import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
    title: '消消乐游戏 - Match 3 Game',
    description: '一个精美的网页版消消乐游戏',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="zh-CN">
            <head>
                <link rel="manifest" href="/manifest.json" />
                <link rel="icon" href="/icon-192.png" />
                <link rel="apple-touch-icon" href="/icon-192.png" />
                <meta name="theme-color" content="#6366f1" />
            </head>
            <body>{children}</body>
        </html>
    )
}
