'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function AdminLoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const ADMIN_EMAIL = 'fuadqedirli2018@gmail.com'

  // Check if already logged in
  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser()
        if (userData.user?.email === ADMIN_EMAIL) {
          router.push('/admin')
        }
      } catch (error) {
        console.error('Session check error:', error)
      } finally {
        setCheckingAuth(false)
      }
    }

    checkExistingSession()
  }, [router])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleLogin = async (e) => {
    e.preventDefault()

    if (!formData.email.trim()) {
      setMessage({ type: 'error', text: 'Email boş ola bilməz' })
      return
    }
    if (!formData.password.trim()) {
      setMessage({ type: 'error', text: 'Şifrə boş ola bilməz' })
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      if (error) {
        throw new Error(error.message)
      }

      // Check if the email is the platform admin email
      if (data.user?.email !== ADMIN_EMAIL) {
        // Sign out the user
        await supabase.auth.signOut()
        setMessage({
          type: 'error',
          text: 'Sizin bu panelə giriş hüququnuz yoxdur',
        })
        setFormData({ email: '', password: '' })
        setLoading(false)
        return
      }

      setMessage({ type: 'success', text: 'Giriş uğurlu! Yönləndiriliyor...' })

      setTimeout(() => {
        router.push('/admin')
      }, 1500)
    } catch (error) {
      console.error('Login error:', error)
      setMessage({
        type: 'error',
        text: error.message || 'Giriş uğursuz oldu',
      })
    } finally {
      setLoading(false)
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-600 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300 font-medium">Yüklənir...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700 space-y-6">
          {/* Header */}
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center mb-4">
              <div className="w-14 h-14 bg-blue-600 rounded-lg flex items-center justify-center">
                <LogIn className="text-white" size={28} />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white">
              Platforma Panel
            </h1>
            <p className="text-gray-400 text-sm">
              Sistem İdarəçisi Girişi
            </p>
          </div>

          {/* Message */}
          {message.text && (
            <div
              className="p-4 rounded-lg border text-sm"
              style={{
                backgroundColor: message.type === 'success' ? '#065f46' : '#7f1d1d',
                borderColor: message.type === 'success' ? '#34d399' : '#f87171',
                color: message.type === 'success' ? '#d1fae5' : '#fee2e2',
              }}
            >
              {message.type === 'success' ? '✅' : '❌'} {message.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Email Ünvanı
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="admin@example.com"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Şifrə
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition pr-10"
                  placeholder="Şifrənizi daxil edin"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 disabled:cursor-not-allowed transition"
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-semibold rounded-lg transition flex items-center justify-center gap-2 mt-6"
            >
              <LogIn size={20} />
              {loading ? 'Giriş edilir...' : 'Girişi Tamamla'}
            </button>
          </form>

          {/* Footer */}
          <div className="border-t border-gray-700 pt-6">
            <p className="text-gray-400 text-xs text-center">
              Bu panel yalnız Sistem İdarəçisi tərəfindən istifadə edilə bilər.
            </p>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 text-xs">
            🔒 Bütün əlaqələr şifrələnmişdir
          </p>
        </div>
      </div>
    </div>
  )
}
