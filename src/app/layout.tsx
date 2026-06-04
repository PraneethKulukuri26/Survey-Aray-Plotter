import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Household Survey Tracker",
  description:
    "Prevent duplicate household surveys with GPS-based location tracking and photo verification. Mobile-friendly survey management for field volunteers.",
  keywords: ["household survey", "GPS tracking", "volunteer survey", "duplicate prevention"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1a1145",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <main className="min-h-screen flex flex-col">
          {/* Header */}
          <header className="sticky top-0 z-50 px-4 py-3" style={{
            background: 'rgba(15, 12, 41, 0.85)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(255,255,255,0.06)'
          }}>
            <div className="max-w-lg mx-auto flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{
                background: 'linear-gradient(135deg, #6366f1, #7c3aed)'
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <div>
                <h1 className="text-sm font-bold text-white tracking-wide">Household Survey</h1>
                <p className="text-[10px] text-white/40 font-medium tracking-widest uppercase">Tracking System</p>
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="flex-1 px-4 py-6">
            <div className="max-w-lg mx-auto">
              {children}
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
