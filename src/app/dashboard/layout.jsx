'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  User,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'

const menuItems = [
  { label: 'İdarəetmə Paneli', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Korporativ Müştərilər', href: '/dashboard/corporate', icon: Briefcase },
  { label: 'İnsan Dataları', href: '/dashboard/contacts', icon: Users },
  { label: 'E-poçt Kampaniyaları', href: '/dashboard/campaigns', icon: Mail },
  { label: 'İstifadəçilər', href: '/dashboard/team', icon: Users },
  { label: 'Hesab Ayarları', href: '/dashboard/settings', icon: Settings },
]

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [authLoading, setAuthLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()
        
        if (error || !data.session) {
          router.push('/login')
          return
        }
      } catch (err) {
        console.error('Auth check error:', err)
        router.push('/login')
      } finally {
        setAuthLoading(false)
      }
    }

    checkAuth()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Yüklənir...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-slate-900 text-white transition-transform duration-300 z-40 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Logo Section */}
        <div className="h-20 border-b border-slate-700 flex items-center justify-center">
          <div>
            <h1 className="text-2xl font-bold text-white">MailPlus</h1>
            <p className="text-xs text-slate-400">Email Marketing</p>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="mt-8 px-4">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-lg mb-2 hover:bg-slate-700 transition duration-200 text-slate-300 hover:text-white group"
              >
                <Icon size={20} className="group-hover:text-blue-400" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-20 shadow-sm sticky top-0 z-30">
          <div className="h-full px-6 flex items-center justify-between">
            {/* Left: Mobile Menu Toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition"
            >
              {sidebarOpen ? (
                <X size={24} className="text-slate-900" />
              ) : (
                <Menu size={24} className="text-slate-900" />
              )}
            </button>

            {/* Center: Breadcrumb/Title */}
            <div className="flex-1 ml-4 lg:ml-0">
              <h2 className="text-lg font-semibold text-slate-900">Dashboard</h2>
            </div>

            {/* Right: User Menu */}
            <div className="flex items-center gap-4">
              {/* Profile Button */}
              <button className="p-2 hover:bg-slate-100 rounded-lg transition flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <User size={18} className="text-white" />
                </div>
              </button>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition duration-200 font-medium"
              >
                <LogOut size={18} />
                <span className="text-sm">Çıxış</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-slate-50 p-6">{children}</div>
      </main>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        />
      )}
    </div>
  )
}
