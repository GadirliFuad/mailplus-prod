'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Users, Mail, Phone, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function PersonalContactsPage() {
  const [loading, setLoading] = useState(true)
  const [contacts, setContacts] = useState([])
  const [companyId, setCompanyId] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: 'Male',
    source: '',
  })
  const [submitLoading, setSubmitLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const router = useRouter()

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
          fetchContacts(profileData.company_id)
        }
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  const fetchContacts = async (cId) => {
    try {
      const { data } = await supabase
        .from('contacts')
        .select('*')
        .eq('company_id', cId)
        .eq('type', 'person')
        .order('created_at', { ascending: false })

      if (data) {
        setContacts(data)
      }
    } catch (error) {
      console.error('Error fetching contacts:', error)
    }
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitLoading(true)
    setMessage({ type: '', text: '' })

    try {
      // Get current user
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) {
        throw new Error('Sesyon süresi dolmuş, lütfen giriş yapın')
      }

      // Fetch company_id from profiles
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('user_id', userData.user.id)
        .single()

      if (profileError || !profileData) {
        throw new Error('Şirkət məlumatları tapılmadı')
      }

      const fetchedCompanyId = profileData.company_id

      const { error } = await supabase.from('contacts').insert([
        {
          company_id: fetchedCompanyId,
          type: 'person',
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          gender: formData.gender,
          source: formData.source,
        },
      ])

      if (error) throw new Error(error.message)

      setMessage({
        type: 'success',
        text: 'İnsan dataları uğurla əlavə olundu',
      })

      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        gender: 'Male',
        source: '',
      })

      setShowAddModal(false)
      if (companyId) {
        fetchContacts(companyId)
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Xəta baş verdi',
      })
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleDelete = async (contactId) => {
    if (window.confirm('Bu kontaktı silmək istədiniz?')) {
      try {
        const { error } = await supabase.from('contacts').delete().eq('id', contactId)

        if (error) throw new Error(error.message)

        if (companyId) {
          fetchContacts(companyId)
        }
      } catch (error) {
        console.error('Delete error:', error)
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
          <h1 className="text-3xl font-bold text-slate-900">İnsan Dataları</h1>
          <p className="text-slate-600 mt-1">Şəxsi kontaktlarınızı idarə edin</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-medium"
        >
          <Plus size={20} />
          Müştəri Əlavə Et
        </button>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-sm w-full p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Kontakt Əlavə Et</h2>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setShowModal(false)
                  setShowAddModal(true)
                }}
                className="w-full p-3 border-2 border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition"
              >
                Manual Əlavə Et
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="w-full p-3 border-2 border-slate-300 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition"
              >
                Tezliklə: Toplu Əlavə Et
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Add Form Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Yeni Kontakt</h2>

            {message.text && (
              <div
                className={`mb-4 p-3 rounded-lg border ${
                  message.type === 'success'
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Ad *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Adı"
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
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Soyadı"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="example@mail.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Telefon
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+994 50 123 45 67"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Cinsi
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Male">Kişi</option>
                  <option value="Female">Qadın</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Mənbə
                </label>
                <input
                  type="text"
                  name="source"
                  value={formData.source}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Google, LinkedIn, vb."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg transition font-medium"
                >
                  {submitLoading ? 'Əlavə olunur...' : 'Əlavə Et'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false)
                    setFormData({
                      firstName: '',
                      lastName: '',
                      email: '',
                      phone: '',
                      gender: 'Male',
                      source: '',
                    })
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg transition font-medium"
                >
                  Ləğv Et
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contacts Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        {contacts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Ad
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Soyad
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Telefon
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Cinsi
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Mənbə
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                    Əməl
                  </th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr
                    key={contact.id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition"
                  >
                    <td className="py-4 px-4 text-sm font-medium text-slate-900">
                      {contact.first_name}
                    </td>
                    <td className="py-4 px-4 text-sm font-medium text-slate-900">
                      {contact.last_name}
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{contact.email}</td>
                    <td className="py-4 px-4 text-sm text-slate-600">{contact.phone || '-'}</td>
                    <td className="py-4 px-4 text-sm text-slate-600">
                      {contact.gender === 'Male' ? 'Kişi' : 'Qadın'}
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{contact.source || '-'}</td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => handleDelete(contact.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition inline-block"
                      >
                        <Trash2 size={18} />
                      </button>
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
            <button
              onClick={() => setShowModal(true)}
              className="text-blue-600 hover:text-blue-700 font-medium text-sm mt-2"
            >
              Birincisini əlavə edin
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
