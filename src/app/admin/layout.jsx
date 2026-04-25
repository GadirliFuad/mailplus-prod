'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { BarChart3, LogOut, Building, Home } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function AdminLayout({ children }) {
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState(false)

  // If this is the login page, render children directly without any checks
  if (pathname === '/admin/login') {
    return children
  }

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser()
        if (!userData.user) {
          router.push('/admin/login')
          return
        }

        // Hard-coded check: Only allow the specific email
        const ADMIN_EMAIL = 'fuadqedirli2018@gmail.com'
        if (userData.user.email !== ADMIN_EMAIL) {
          await supabase.auth.signOut()
          router.push('/admin/login')
          return
        }

        const { data: profileData } = await supabase
          .from('profiles')
          .select('role')
          .eq('user_id', userData.user.id)
          .single()

        if (profileData?.role === 'platform_admin') {
          setAuthorized(true)
        } else {
          await supabase.auth.signOut()
          router.push('/admin/login')
        }
      } catch (error) {
        console.error('Auth check error:', error)
        router.push('/admin/login')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-amber-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-300 font-medium">Yoxlanılır...</p>
        </div>
      </div>
    )
  }

  if (!authorized) {
    return null
  }

  return (
    <div className="flex h-screen bg-slate-900">
      {/* Sidebar */}
      <div className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <BarChart3 className="text-amber-400" size={28} />
            <span className="font-bold text-white text-lg">MailPlus Admin</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <Home size={20} />
            Sistem Paneli
          </Link>
          <Link
            href="/admin/companies"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <Building size={20} />
            Şirkətlər
          </Link>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-950/30 transition"
          >
            <LogOut size={20} />
            Çıxış
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-slate-800">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  )
}
