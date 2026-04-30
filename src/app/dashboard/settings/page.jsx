'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Building, Save, Eye, EyeOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function SettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('personal')
  const [message, setMessage] = useState({ type: '', text: '' })
  const [submitLoading, setSubmitLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Personal Data
  const [personalData, setPersonalData] = useState({
    fullName: '',
    email: '',
    newPassword: '',
  })

  // Company Data
  const [companyData, setCompanyData] = useState({
    companyName: '',
    senderPrefix: '',
    replyToEmail: '',
  })

  // Store IDs for updates
  const [userId, setUserId] = useState(null)
  const [companyId, setCompanyId] = useState(null)

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser()
        if (!userData.user) {
          router.push('/login')
          return
        }

        setUserId(userData.user.id)
        setPersonalData((prev) => ({
          ...prev,
          email: userData.user.email || '',
        }))

        // Fetch profile data
        const { data: profileData } = await supabase
          .from('profiles')
          .select('id, company_id, full_name')
          .eq('user_id', userData.user.id)
          .single()

        if (profileData) {
          setCompanyId(profileData.company_id)
          setPersonalData((prev) => ({
            ...prev,
            fullName: profileData.full_name || '',
          }))

          // Fetch company data
          let companyDataFetched = null
          if (profileData.company_id) {
            const { data } = await supabase
              .from('companies')
              .select('id, name, sender_prefix, reply_to_email')
              .eq('id', profileData.company_id)
              .single()
            companyDataFetched = data
          }

          if (companyDataFetched) {
            setCompanyData({
              companyName: companyDataFetched.name || '',
              senderPrefix: companyDataFetched.sender_prefix || '',
              replyToEmail: companyDataFetched.reply_to_email || '',
            })
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        setMessage({ type: 'error', text: 'Məlumatlar yüklənərkən xəta' })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  // Handle Personal Data Save
  const handleSavePersonal = async () => {
    if (!personalData.fullName.trim()) {
      setMessage({ type: 'error', text: 'Ad və soyad boş ola bilməz' })
      return
    }

    setSubmitLoading(true)
    try {
      // Update profile full_name
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ full_name: personalData.fullName })
        .eq('user_id', userId)

      if (profileError) throw new Error(profileError.message)

      // Update password if provided
      if (personalData.newPassword.trim()) {
        const { error: authError } = await supabase.auth.updateUser({
          password: personalData.newPassword,
        })

        if (authError) throw new Error(authError.message)

        setPersonalData((prev) => ({
          ...prev,
          newPassword: '',
        }))
      }

      setMessage({ type: 'success', text: 'Şəxsi məlumatlar uğurla yeniləndi!' })
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      console.error('Save error:', error)
      setMessage({ type: 'error', text: error.message || 'Xəta baş verdi' })
    } finally {
      setSubmitLoading(false)
    }
  }

  // Handle Company Data Save
  const handleSaveCompany = async () => {
    if (!companyData.companyName.trim()) {
      setMessage({ type: 'error', text: 'Şirkət adı boş ola bilməz' })
      return
    }
    if (!companyData.senderPrefix.trim()) {
      setMessage({ type: 'error', text: 'Göndərən prefiksi boş ola bilməz' })
      return
    }
    if (!companyData.replyToEmail.trim()) {
      setMessage({ type: 'error', text: 'Cavab ünvanı boş ola bilməz' })
      return
    }

    setSubmitLoading(true)
    try {
      if (!companyId) {
        // Şirkət yoxdur — yeni şirkət yarat və profili bağla
        const { data: newCompany, error: createError } = await supabase
          .from('companies')
          .insert({
            name: companyData.companyName,
            sender_prefix: companyData.senderPrefix,
            reply_to_email: companyData.replyToEmail,
          })
          .select('id')
          .single()

        if (createError) throw new Error(createError.message)

        const { error: profileError } = await supabase
          .from('profiles')
          .update({ company_id: newCompany.id })
          .eq('user_id', userId)

        if (profileError) throw new Error(profileError.message)

        setCompanyId(newCompany.id)
      } else {
        // Mövcud şirkəti yenilə
        const { error } = await supabase
          .from('companies')
          .update({
            name: companyData.companyName,
            sender_prefix: companyData.senderPrefix,
            reply_to_email: companyData.replyToEmail,
          })
          .eq('id', companyId)

        if (error) throw new Error(error.message)
      }

      setMessage({ type: 'success', text: 'Şirkət məlumatları uğurla yeniləndi!' })
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (error) {
      console.error('Save error:', error)
      setMessage({ type: 'error', text: error.message || 'Xəta baş verdi' })
    } finally {
      setSubmitLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Məlumatlar yüklənir...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Hesab Ayarları</h1>
        <p className="text-slate-600 mt-1">Şəxsi və şirkət məlumatlarını idarə et</p>
      </div>

      {/* Message */}
      {message.text && (
        <div
          className="p-4 rounded-lg border"
          style={{
            backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
            borderColor: message.type === 'success' ? '#bbf7d0' : '#fecaca',
            color: message.type === 'success' ? '#166534' : '#991b1b',
          }}
        >
          {message.type === 'success' ? '✅' : '❌'} {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('personal')}
          className={`py-3 px-4 font-medium border-b-2 transition ${
            activeTab === 'personal'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <User size={20} />
            Şəxsi Məlumatlar
          </div>
        </button>
        <button
          onClick={() => setActiveTab('company')}
          className={`py-3 px-4 font-medium border-b-2 transition ${
            activeTab === 'company'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Building size={20} />
            Şirkət Məlumatları
          </div>
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        {/* Personal Data Tab */}
        {activeTab === 'personal' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Ad və Soyad *
              </label>
              <input
                type="text"
                value={personalData.fullName}
                onChange={(e) =>
                  setPersonalData((prev) => ({
                    ...prev,
                    fullName: e.target.value,
                  }))
                }
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ad Soyad"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Giriş E-poçtu (Dəyişdirilə bilməz)
              </label>
              <input
                type="email"
                value={personalData.email}
                disabled
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-600 bg-slate-50 cursor-not-allowed"
              />
              <p className="text-xs text-slate-500 mt-1">
                E-poçtu dəyişdirmək üçün yardım xidmətinə müraciət edin
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Yeni Şifrə (Boş buraxsanız dəyişməyəcək)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={personalData.newPassword}
                  onChange={(e) =>
                    setPersonalData((prev) => ({
                      ...prev,
                      newPassword: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Yeni şifrə daxil edin..."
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
              onClick={handleSavePersonal}
              disabled={submitLoading}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg transition font-medium mt-6"
            >
              <Save size={18} />
              {submitLoading ? 'Yadda saxlanır...' : 'Şəxsi Məlumatları Yadda Saxla'}
            </button>
          </div>
        )}

        {/* Company Data Tab */}
        {activeTab === 'company' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Şirkətin Adı *
              </label>
              <input
                type="text"
                value={companyData.companyName}
                onChange={(e) =>
                  setCompanyData((prev) => ({
                    ...prev,
                    companyName: e.target.value,
                  }))
                }
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Şirkət adı"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Göndərən Prefiksi *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={companyData.senderPrefix}
                  onChange={(e) =>
                    setCompanyData((prev) => ({
                      ...prev,
                      senderPrefix: e.target.value,
                    }))
                  }
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Məsələn: info, sales"
                />
                <div className="px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 flex items-center text-slate-700 font-medium">
                  @creads.az
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Göndəriləcək e-poçtunuz: {companyData.senderPrefix}@creads.az
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Cavab Ünvanı (Reply-To) *
              </label>
              <input
                type="email"
                value={companyData.replyToEmail}
                onChange={(e) =>
                  setCompanyData((prev) => ({
                    ...prev,
                    replyToEmail: e.target.value,
                  }))
                }
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Cavab ünvanı"
              />
              <p className="text-xs text-slate-500 mt-1">
                Müştərilər cavab verəndə, bu ünvana gələcəkdir
              </p>
            </div>

            <button
              onClick={handleSaveCompany}
              disabled={submitLoading}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white rounded-lg transition font-medium mt-6"
            >
              <Save size={18} />
              {submitLoading ? 'Yadda saxlanır...' : 'Şirkət Məlumatlarını Yadda Saxla'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
