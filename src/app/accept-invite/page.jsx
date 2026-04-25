'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Check } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function AcceptInvitePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [submitLoading, setSubmitLoading] = useState(false)
  const [userEmail, setUserEmail] = useState('')

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    password: '',
  })

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser()
        if (!userData.user) {
          router.push('/login')
          return
        }
        setUserEmail(userData.user.email || '')
      } catch (error) {
        console.error('Error:', error)
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.firstName.trim()) {
      setMessage({ type: 'error', text: 'Ad boş ola bilməz' })
      return
    }
    if (!formData.lastName.trim()) {
      setMessage({ type: 'error', text: 'Soyad boş ola bilməz' })
      return
    }
    if (!formData.password.trim()) {
      setMessage({ type: 'error', text: 'Şifrə boş ola bilməz' })
      return
    }
    if (formData.password.length < 6) {
      setMessage({ type: 'error', text: 'Şifrə ən azı 6 simvol olmalıdır' })
      return
    }

    setSubmitLoading(true)
    try {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) {
        throw new Error('Autentifikasiya uğursuz')
      }

      // Update password
      const { error: authError } = await supabase.auth.updateUser({
        password: formData.password,
      })

      if (authError) throw new Error(authError.message)

      // Update profile with first and last name
      const fullName = `${formData.firstName} ${formData.lastName}`
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('user_id', userData.user.id)

      if (profileError) throw new Error(profileError.message)

      setMessage({ type: 'success', text: 'Profil uğurla tamamlandı! Yönləndiriliyor...' })

      setTimeout(() => {
        router.push('/dashboard')
      }, 2000)
    } catch (error) {
      console.error('Error:', error)
      setMessage({ type: 'error', text: error.message || 'Xəta baş verdi' })
    } finally {
      setSubmitLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Yüklənir...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="text-blue-600" size={24} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Dəvətə Xoş Gəldiniz</h1>
            <p className="text-slate-600 text-sm mt-2">Profilinizi tamamlayın</p>
          </div>

          {/* Email Display */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <p className="text-xs text-slate-600 font-medium mb-1">E-poçt Ünvanı</p>
            <p className="text-sm font-medium text-slate-900">{userEmail}</p>
          </div>

          {/* Message */}
          {message.text && (
            <div
              className="p-3 rounded-lg border text-sm"
              style={{
                backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                borderColor: message.type === 'success' ? '#bbf7d0' : '#fecaca',
                color: message.type === 'success' ? '#166534' : '#991b1b',
              }}
            >
              {message.type === 'success' ? '✅' : '❌'} {message.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Ad *
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Məsələn: Əli"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Soyad *
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Məsələn: Həsənov"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Yeni Şifrə *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Ən azı 6 simvol"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitLoading}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg transition font-medium mt-6"
            >
              {submitLoading ? 'İşlənir...' : 'Profili Tamamla'}
            </button>
          </form>

          {/* Footer */}
          <p className="text-xs text-center text-slate-500">
            Bir dəfəlik dəvət linki. Dəvətdən sonra ya da səhvə uğrarsa yalın admin sizdən yenidən dəvət göndərə biləcək.
          </p>
        </div>
      </div>
    </div>
  )
}
