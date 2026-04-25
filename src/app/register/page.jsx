'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    companyName: '',
    phone: '',
    website: '',
    industry: '',
    senderPrefix: '',
    replyToEmail: '',
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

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
      // 1. Supabase Auth ile user yaradılması
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      })

      if (authError) {
        throw new Error(authError.message)
      }

      const userId = authData.user.id

      // 2. Companies cədvəlinə şirkət məlumatları insert
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .insert([
          {
            name: formData.companyName,
            phone: formData.phone,
            website: formData.website,
            industry: formData.industry,
            sender_prefix: formData.senderPrefix,
            reply_to_email: formData.replyToEmail,
          },
        ])
        .select()

      if (companyError) {
        throw new Error('Şirkət məlumatları əlavə edilərkən xəta: ' + companyError.message)
      }

      const companyId = companyData[0].id

      // 3. Profiles cədvəlinə user profili insert
      const { error: profileError } = await supabase.from('profiles').insert([
        {
          user_id: userId,
          company_id: companyId,
          role: 'super_admin',
          full_name: formData.fullName,
        },
      ])

      if (profileError) {
        throw new Error('Profil məlumatları əlavə edilərkən xəta: ' + profileError.message)
      }

      // Uğurlu qeydiyyat
      setMessage({
        type: 'success',
        text: 'Qeydiyyat uğurlu oldu! Email ünvanınızı təsdiq edin.',
      })

      // Formu təmizlə
      setFormData({
        fullName: '',
        email: '',
        password: '',
        companyName: '',
        phone: '',
        website: '',
        industry: '',
        senderPrefix: '',
        replyToEmail: '',
      })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Qeydiyyat əməliyyatı zamanı xəta baş verdi',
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
          <h2 className="text-2xl font-bold text-white mb-1">Qeydiyyat</h2>
          <p className="text-slate-400 mb-6">Yeni şirkət hesabı yaradın</p>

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
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Ad və Soyad
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Adınız və soyadınız"
              />
            </div>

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
                minLength="6"
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Güclü şifrə (min. 6 simvol)"
              />
            </div>

            {/* Company Name */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Şirkətin Adı
              </label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Şirkətin adı"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Telefon Nömrəsi
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="+994 50 123 45 67"
              />
            </div>

            {/* Website */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Vebsaytı
              </label>
              <input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="https://example.com"
              />
            </div>

            {/* Industry */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Fəaliyyət Sahəsi
              </label>
              <input
                type="text"
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Məsələn: E-Commerce, Texnologiya"
              />
            </div>

            {/* Sender Prefix */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Mail Göndərin Prefiksi
              </label>
              <div className="flex">
                <input
                  type="text"
                  name="senderPrefix"
                  value={formData.senderPrefix}
                  onChange={handleChange}
                  required
                  className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-l-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="info"
                />
                <span className="px-4 py-3 bg-slate-600 border border-slate-600 rounded-r-lg text-slate-300 font-medium">
                  @creads.az
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Məsələn: "info" → info@mailplus.az
              </p>
            </div>

            {/* Reply-to Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Reply-To Email Ünvanı
              </label>
              <input
                type="email"
                name="replyToEmail"
                value={formData.replyToEmail}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="support@yourcompany.com"
              />
              <p className="text-xs text-slate-400 mt-1">
                Müştərilər cavab verərkən bu ünvana yazacaqlar
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-300 mt-6"
            >
              {loading ? 'Qeydiyyat olunur...' : 'Qeydiyyatdan keç'}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-slate-400 mt-6">
            Artıq hesabınız var?{' '}
            <a href="/login" className="text-blue-400 hover:text-blue-300 font-medium">
              Daxil olun
            </a>
          </p>
        </div>

        {/* Bottom Text */}
        <p className="text-center text-slate-500 text-xs mt-6">
          Qeydiyyat etməklə siz şərtlər və məxfilik siyasətini qəbul edirsiniz
        </p>
      </div>
    </div>
  )
}
