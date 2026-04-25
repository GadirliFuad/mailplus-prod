'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users, Building, User, Mail, ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalContacts: 0,
    corporateContacts: 0,
    personalContacts: 0,
    sentCampaigns: 0,
  })
  const [recentContacts, setRecentContacts] = useState([])
  const [companyName, setCompanyName] = useState('')
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current user (layout checks auth, so we can trust it exists)
        const { data: userData, error: userError } = await supabase.auth.getUser()
        if (userError || !userData.user) {
          router.push('/login')
          return
        }

        const userId = userData.user.id

        // 2. Get user's profile and company_id
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('company_id')
          .eq('user_id', userId)
          .single()

        if (profileError || !profileData) {
          console.error('Profile error:', profileError)
          return
        }

        const companyId = profileData.company_id

        // 3. Get company name
        const { data: companyData } = await supabase
          .from('companies')
          .select('name')
          .eq('id', companyId)
          .single()

        if (companyData) {
          setCompanyName(companyData.name)
        }

        // 4. Get contact statistics
        const { data: allContacts, error: contactsError } = await supabase
          .from('contacts')
          .select('id, type, name, email, created_at')
          .eq('company_id', companyId)
          .order('created_at', { ascending: false })

        if (!contactsError && allContacts) {
          const totalContacts = allContacts.length
          const corporateContacts = allContacts.filter((c) => c.type === 'corporate').length
          const personalContacts = allContacts.filter((c) => c.type === 'person').length

          setStats((prev) => ({
            ...prev,
            totalContacts,
            corporateContacts,
            personalContacts,
          }))

          // Get last 5 contacts
          setRecentContacts(allContacts.slice(0, 5))
        }

        // 5. Get sent campaigns statistics
        const { data: campaignsData, error: campaignsError } = await supabase
          .from('campaigns')
          .select('id')
          .eq('company_id', companyId)
          .eq('status', 'sent')

        if (!campaignsError && campaignsData) {
          setStats((prev) => ({
            ...prev,
            sentCampaigns: campaignsData.length,
          }))
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">İdarəetmə Paneli</h1>
        <p className="text-slate-600">
          Xoş Gəldiniz, <span className="font-semibold text-blue-600">{companyName}</span>
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Contacts Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-2">Ümumi Kontaktlar</p>
              <p className="text-4xl font-bold text-slate-900">{stats.totalContacts}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users size={24} className="text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">Bütün kontaktlar</p>
        </div>

        {/* Corporate Contacts Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-2">Korporativ</p>
              <p className="text-4xl font-bold text-slate-900">{stats.corporateContacts}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Building size={24} className="text-purple-600" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">Şirkət kontaktları</p>
        </div>

        {/* Personal Contacts Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-2">İnsan</p>
              <p className="text-4xl font-bold text-slate-900">{stats.personalContacts}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <User size={24} className="text-green-600" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">Şəxsi kontaktlar</p>
        </div>

        {/* Sent Campaigns Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-2">Göndərilən Maillər</p>
              <p className="text-4xl font-bold text-slate-900">{stats.sentCampaigns}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-lg">
              <Mail size={24} className="text-orange-600" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">Uğurla göndərilən kampaniyalar</p>
        </div>
      </div>

      {/* Recent Contacts Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Mail size={20} className="text-slate-900" />
            <h2 className="text-xl font-bold text-slate-900">Son Əlavə Edilənlər</h2>
          </div>
          <a
            href="/dashboard/contacts"
            className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
          >
            Hamısını Gör
            <ArrowRight size={16} />
          </a>
        </div>

        {/* Contacts Table */}
        {recentContacts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Ad / Şirkət
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Tip</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Email Ünvanı
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Əlavə Tarixi
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentContacts.map((contact) => (
                  <tr
                    key={contact.id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition"
                  >
                    <td className="py-4 px-4 text-sm font-medium text-slate-900">
                      {contact.name}
                    </td>
                    <td className="py-4 px-4 text-sm">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          contact.type === 'corporate'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {contact.type === 'corporate' ? 'Korporativ' : 'İnsan'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{contact.email}</td>
                    <td className="py-4 px-4 text-sm text-slate-600">
                      {new Date(contact.created_at).toLocaleDateString('az-AZ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Users size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">Kontakt tapılmadı</p>
            <p className="text-slate-500 text-sm">
              Yeni kontakt əlavə etmək üçün "İnsan Dataları" sekmesini ziyarət edin
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
