'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const router = useRouter()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      if (error) {
        throw new Error(error.message)
      }

      // Uğurlu giriş
      setMessage({
        type: 'success',
        text: 'Daxil olundu! Yönləndiriliyorsunuz...',
      })

      // Formu təmizlə
      setFormData({
        email: '',
        password: '',
      })

      // Dashboard-a yönləndir
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Email və ya şifrə yanlışdır',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">MailPlus</h1>
          <p className="text-slate-300 text-lg">Email Marketing & CRM Platforması</p>
        </div>

        {/* Card */}
        <div className="bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-700">
          <h2 className="text-2xl font-bold text-white mb-1">Daxil Olun</h2>
          <p className="text-slate-400 mb-6">Şirkət hesabınıza daxil olun</p>

          {/* Alert Messages */}
          {message.text && (
            <div
              className={`mb-6 p-4 rounded-lg border ${
                message.type === 'success'
                  ? 'bg-green-500/10 border-green-500 text-green-400'
                  : 'bg-red-500/10 border-red-500 text-red-400'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Ünvanı
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="siz@example.com"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Şifrə
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Şifrənizi daxil edin"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-300 mt-6"
            >
              {loading ? 'Daxil olunur...' : 'Daxil Ol'}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-slate-400 mt-6">
            Hesabınız yoxdur?{' '}
            <a href="/register" className="text-blue-400 hover:text-blue-300 font-medium">
              Qeydiyyatdan keç
            </a>
          </p>

          {/* Forgot Password Link */}
          <p className="text-center text-slate-500 text-sm mt-4">
            <a href="#" className="text-slate-400 hover:text-slate-300">
              Şifrəni unuttunuz?
            </a>
          </p>
        </div>

        {/* Bottom Text */}
        <p className="text-center text-slate-500 text-xs mt-6">
          Daxil olmaqla siz şərtlər və məxfilik siyasətini qəbul edirsiniz
        </p>
      </div>
    </div>
  )
}
