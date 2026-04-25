'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users, Plus, X, Mail, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function TeamPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [companyId, setCompanyId] = useState(null)
  const [teamMembers, setTeamMembers] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [message, setMessage] = useState({ type: '', text: '' })
  const [submitLoading, setSubmitLoading] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser()
        if (!userData.user) {
          router.push('/login')
          return
        }

        const { data: profileData } = await supabase
          .from('profiles')
          .select('company_id')
          .eq('user_id', userData.user.id)
          .single()

        if (profileData) {
          setCompanyId(profileData.company_id)
          fetchTeamMembers(profileData.company_id)
        }
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  const fetchTeamMembers = async (cId) => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, user_id, full_name, email, role')
        .eq('company_id', cId)
        .order('created_at', { ascending: false })

      if (data) {
        // Fetch auth emails for each user
        const membersWithEmails = await Promise.all(
          data.map(async (member) => {
            const { data: authData } = await supabase.auth.admin.getUserById(member.user_id)
            return {
              ...member,
              email: authData?.user?.email || member.email || 'N/A',
            }
          })
        )
        setTeamMembers(membersWithEmails)
      }
    } catch (error) {
      console.error('Error fetching team:', error)
    }
  }

  const handleInvite = async () => {
    if (!inviteEmail.trim()) {
      setMessage({ type: 'error', text: 'Email boş ola bilməz' })
      return
    }

    setSubmitLoading(true)
    try {
      const response = await fetch('/api/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail,
          company_id: companyId,
        }),
      })

      const result = await response.json()

      if (!response.ok || result.error) {
        throw new Error(result.error || 'Dəvət göndərilə bilmədi')
      }

      setMessage({ type: 'success', text: `${inviteEmail} ünvanına dəvət göndərildi!` })
      setInviteEmail('')
      setTimeout(() => {
        setShowModal(false)
        setMessage({ type: '', text: '' })
        if (companyId) fetchTeamMembers(companyId)
      }, 2000)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleDeleteMember = async (memberId) => {
    if (window.confirm('Bu üzvü silmək istədiniz?')) {
      try {
        const { error } = await supabase
          .from('profiles')
          .delete()
          .eq('id', memberId)

        if (error) throw new Error(error.message)

        if (companyId) {
          fetchTeamMembers(companyId)
        }
      } catch (error) {
        console.error('Delete error:', error)
        setMessage({ type: 'error', text: error.message })
      }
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Komanda İdarəsi</h1>
          <p className="text-slate-600 mt-1">Şirkət üzvlərini idarə et</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-medium"
        >
          <Plus size={20} />
          Menecer Dəvət Et
        </button>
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

      {/* Invite Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">Menecer Dəvət Et</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <X size={20} className="text-slate-600" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {message.text && (
                <div
                  className="p-3 rounded-lg border text-sm"
                  style={{
                    backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                    borderColor: message.type === 'success' ? '#bbf7d0' : '#fecaca',
                    color: message.type === 'success' ? '#166534' : '#991b1b',
                  }}
                >
                  {message.text}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  E-poçt Ünvanı *
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="menecerin@example.com"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg transition font-medium"
                >
                  Ləğv Et
                </button>
                <button
                  onClick={handleInvite}
                  disabled={submitLoading}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg transition font-medium"
                >
                  <Mail size={18} />
                  {submitLoading ? 'Göndəriliyor...' : 'Dəvət Göndər'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Team Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        {teamMembers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Ad Soyad
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    E-poçt
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Rol
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                    Əməl
                  </th>
                </tr>
              </thead>
              <tbody>
                {teamMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition"
                  >
                    <td className="py-4 px-4 text-sm font-medium text-slate-900">
                      {member.full_name || 'Adı yoxdur'}
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{member.email}</td>
                    <td className="py-4 px-4 text-sm">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          member.role === 'super_admin'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {member.role === 'super_admin' ? 'Super Admin' : 'Menecer'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      {member.role !== 'super_admin' && (
                        <button
                          onClick={() => handleDeleteMember(member.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition inline-block"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Users size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">Komanda üzvü tapılmadı</p>
          </div>
        )}
      </div>
    </div>
  )
}
