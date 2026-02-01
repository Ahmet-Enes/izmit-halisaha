import "./globals.css";
import Link from "next/link";
import { Trophy, Settings, LayoutDashboard, Home } from "lucide-react";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-100 text-gray-800 min-h-screen">
        <div className="flex flex-col min-h-screen">
          <header className="bg-zinc-900 text-white p-5 text-center border-b-3 border-green-600">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Trophy className="text-green-500" size={32} />
              <h1 className="text-3xl font-bold">Haftalık Maç Takibi</h1>
            </div>
            <nav className="mt-4 flex justify-center gap-4">
              <Link href="/" className="flex items-center gap-2 bg-zinc-700 hover:bg-green-600 text-white px-5 py-2 rounded font-semibold transition-colors">
                <Home size={18} />
                Ana Sayfa
              </Link>
              <Link href="/admin" className="flex items-center gap-2 bg-zinc-700 hover:bg-green-600 text-white px-5 py-2 rounded font-semibold transition-colors">
                <Settings size={18} />
                Admin
              </Link>
            </nav>
          </header>
          <main className="flex-grow">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
