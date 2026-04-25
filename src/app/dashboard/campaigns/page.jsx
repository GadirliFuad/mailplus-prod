'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Send, Save, Mail, X, Check } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function CampaignsPage() {
  const [loading, setLoading] = useState(true)
  const [campaigns, setCampaigns] = useState([])
  const [companyId, setCompanyId] = useState(null)
  const [companyData, setCompanyData] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [step, setStep] = useState(1) // 1: Basic, 2: Audience, 3: Content, 4: Action
  const [activeTab, setActiveTab] = useState('basic')
  const [contactsTab, setContactsTab] = useState('corporate')
  const [message, setMessage] = useState({ type: '', text: '' })
  const [submitLoading, setSubmitLoading] = useState(false)
  const router = useRouter()

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
  })

  // Audience State
  const [contacts, setContacts] = useState([])
  const [selectedContacts, setSelectedContacts] = useState(new Set())
  const [corporateContacts, setCorporateContacts] = useState([])
  const [personalContacts, setPersonalContacts] = useState([])
  const [corporateFilters, setCorporateFilters] = useState({ industry: '', source: '' })
  const [personalFilters, setPersonalFilters] = useState({ gender: '', source: '' })

  // Content State
  const [contentType, setContentType] = useState('plain')
  const [content, setContent] = useState('')
  const [previewHtml, setPreviewHtml] = useState(false)

  // Fetch Data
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
          
          // Fetch company data (sender_prefix, reply_to_email)
          const { data: company } = await supabase
            .from('companies')
            .select('id, name, sender_prefix, reply_to_email')
            .eq('id', profileData.company_id)
            .single()
          
          if (company) {
            setCompanyData(company)
          }
          
          fetchCampaigns(profileData.company_id)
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

  const fetchCampaigns = async (cId) => {
    try {
      const { data } = await supabase
        .from('campaigns')
        .select('*')
        .eq('company_id', cId)
        .order('created_at', { ascending: false })

      if (data) {
        setCampaigns(data)
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error)
    }
  }

  const fetchContacts = async (cId) => {
    try {
      const { data } = await supabase
        .from('contacts')
        .select('*')
        .eq('company_id', cId)
        .order('created_at', { ascending: false })

      if (data) {
        setContacts(data)
        setCorporateContacts(data.filter((c) => c.type === 'corporate'))
        setPersonalContacts(data.filter((c) => c.type === 'person'))
      }
    } catch (error) {
      console.error('Error fetching contacts:', error)
    }
  }

  // Filter contacts based on active tab and filters
  const getFilteredContacts = () => {
    if (contactsTab === 'corporate') {
      return corporateContacts.filter((c) => {
        const industryMatch = !corporateFilters.industry || c.industry === corporateFilters.industry
        const sourceMatch = !corporateFilters.source || c.source === corporateFilters.source
        return industryMatch && sourceMatch
      })
    } else {
      return personalContacts.filter((c) => {
        const genderMatch = !personalFilters.gender || c.gender === personalFilters.gender
        const sourceMatch = !personalFilters.source || c.source === personalFilters.source
        return genderMatch && sourceMatch
      })
    }
  }

  const filteredContacts = getFilteredContacts()
  const allSelected =
    filteredContacts.length > 0 && filteredContacts.every((c) => selectedContacts.has(c.id))

  const toggleContact = (contactId) => {
    const newSelected = new Set(selectedContacts)
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId)
    } else {
      newSelected.add(contactId)
    }
    setSelectedContacts(newSelected)
  }

  const toggleSelectAll = () => {
    const newSelected = new Set(selectedContacts)
    if (allSelected) {
      filteredContacts.forEach((c) => newSelected.delete(c.id))
    } else {
      filteredContacts.forEach((c) => newSelected.add(c.id))
    }
    setSelectedContacts(newSelected)
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSaveDraft = async () => {
    if (!formData.name.trim()) {
      setMessage({ type: 'error', text: 'Kampaniyanın adı boş ola bilməz' })
      return
    }
    if (!formData.subject.trim()) {
      setMessage({ type: 'error', text: 'Mövzu boş ola bilməz' })
      return
    }

    setSubmitLoading(true)
    try {
      const { error } = await supabase.from('campaigns').insert([
        {
          company_id: companyId,
          name: formData.name,
          subject: formData.subject,
          status: 'draft',
        },
      ])

      if (error) throw new Error(error.message)

      setMessage({ type: 'success', text: 'Kampaniya qaralama kimi yadda saxlandı' })
      setTimeout(() => {
        resetModal()
        if (companyId) fetchCampaigns(companyId)
      }, 1500)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleSendCampaign = async () => {
    if (!formData.name.trim()) {
      setMessage({ type: 'error', text: 'Kampaniyanın adı boş ola bilməz' })
      return
    }
    if (!formData.subject.trim()) {
      setMessage({ type: 'error', text: 'Mövzu boş ola bilməz' })
      return
    }
    if (selectedContacts.size === 0) {
      setMessage({ type: 'error', text: 'Ən azı bir kontakt seçin' })
      return
    }
    if (!content.trim()) {
      setMessage({ type: 'error', text: 'Məzmun boş ola bilməz' })
      return
    }
    if (!companyData || !companyData.sender_prefix || !companyData.reply_to_email) {
      setMessage({ type: 'error', text: 'Şirkət məlumatları tapılmadı' })
      return
    }

    setSubmitLoading(true)
    try {
      // Get selected contact emails
      const selectedContactList = contacts.filter(c => selectedContacts.has(c.id))
      const emailList = selectedContactList.map(c => c.email).filter(Boolean)
      
      if (emailList.length === 0) {
        setMessage({ type: 'error', text: 'Seçilmiş kontaktlarda email yoxdur' })
        setSubmitLoading(false)
        return
      }

      // Prepare email content
      const emailContent = contentType === 'html' ? content : content

      // Call the API to send emails
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: formData.subject,
          content: emailContent,
          to: emailList,
          fromEmail: `${companyData.sender_prefix}@creads.az`,
          replyTo: companyData.reply_to_email,
        }),
      })

      const result = await response.json()

      if (!response.ok || result.error) {
        throw new Error(result.error || 'Email göndərilməsi uğursuz oldu')
      }

      // Only insert to Supabase if email was sent successfully
      const { error } = await supabase.from('campaigns').insert([
        {
          company_id: companyId,
          name: formData.name,
          subject: formData.subject,
          status: 'sent',
          sent_at: new Date().toISOString(),
        },
      ])

      if (error) throw new Error(error.message)

      setMessage({
        type: 'success',
        text: 'Kampaniya uğurla göndərildi!',
      })

      setTimeout(() => {
        resetModal()
        if (companyId) fetchCampaigns(companyId)
      }, 2000)
    } catch (error) {
      console.error('Send error:', error)
      setMessage({ type: 'error', text: error.message || 'Xəta baş verdi' })
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleDeleteCampaign = async (campaignId) => {
    if (window.confirm('Bu kampaniyəni silmək istədiniz?')) {
      try {
        const { error } = await supabase.from('campaigns').delete().eq('id', campaignId)

        if (error) throw new Error(error.message)

        if (companyId) {
          fetchCampaigns(companyId)
        }
      } catch (error) {
        console.error('Delete error:', error)
      }
    }
  }

  const resetModal = () => {
    setShowModal(false)
    setStep(1)
    setActiveTab('basic')
    setContactsTab('corporate')
    setFormData({ name: '', subject: '' })
    setSelectedContacts(new Set())
    setContent('')
    setContentType('plain')
    setPreviewHtml(false)
    setMessage({ type: '', text: '' })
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
          <h1 className="text-3xl font-bold text-slate-900">E-poçt Kampaniyaları</h1>
          <p className="text-slate-600 mt-1">Kampaniyaları yaradıb idarə edin</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-medium"
        >
          <Plus size={20} />
          Yeni Kampaniya Yarat
        </button>
      </div>

      {/* Campaigns Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-slate-200 p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Yeni E-poçt Kampaniyası</h2>
              <button
                onClick={resetModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <X size={24} className="text-slate-600" />
              </button>
            </div>

            {/* Message */}
            {message.text && (
              <div className="mx-6 mt-6 p-3 rounded-lg border" 
                   style={{
                     backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                     borderColor: message.type === 'success' ? '#bbf7d0' : '#fecaca',
                     color: message.type === 'success' ? '#166534' : '#991b1b'
                   }}>
                {message.text}
              </div>
            )}

            {/* Steps Indicator */}
            <div className="flex gap-4 p-6 bg-slate-50 border-b border-slate-200">
              {[1, 2, 3, 4].map((s) => (
                <button
                  key={s}
                  onClick={() => setStep(s)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    step === s
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  {s === 1 && 'Təməl'}
                  {s === 2 && 'Hədəf'}
                  {s === 3 && 'Məzmun'}
                  {s === 4 && 'Göndər'}
                </button>
              ))}
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Step 1: Basic Info */}
              {step === 1 && (
                <div className="space-y-4">
                  {/* Sender Info Box */}
                  {companyData && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-900">
                        <span className="font-semibold">Göndərən ünvan:</span> {companyData.sender_prefix}@creads.az | 
                        <span className="font-semibold ml-2">Cavab ünvanı:</span> {companyData.reply_to_email}
                      </p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Kampaniyanın Adı *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="məsələn: Xarici Günü Kampaniyası"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      E-poçt Mövzusu (Subject) *
                    </label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Müştərinin görcəyi başlıq..."
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Audience */}
              {step === 2 && (
                <div className="space-y-4">
                  {/* Tabs */}
                  <div className="flex gap-4 border-b border-slate-200">
                    <button
                      onClick={() => setContactsTab('corporate')}
                      className={`py-2 px-4 font-medium border-b-2 transition ${
                        contactsTab === 'corporate'
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Korporativ ({corporateContacts.length})
                    </button>
                    <button
                      onClick={() => setContactsTab('personal')}
                      className={`py-2 px-4 font-medium border-b-2 transition ${
                        contactsTab === 'personal'
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Şəxsi ({personalContacts.length})
                    </button>
                  </div>

                  {/* Filters */}
                  {contactsTab === 'corporate' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Fəaliyyət Sahəsi
                        </label>
                        <select
                          value={corporateFilters.industry}
                          onChange={(e) =>
                            setCorporateFilters({
                              ...corporateFilters,
                              industry: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900"
                        >
                          <option value="">Hamısı</option>
                          {[...new Set(corporateContacts.map((c) => c.industry).filter(Boolean))].map(
                            (ind) => (
                              <option key={ind} value={ind}>
                                {ind}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Mənbə
                        </label>
                        <select
                          value={corporateFilters.source}
                          onChange={(e) =>
                            setCorporateFilters({
                              ...corporateFilters,
                              source: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900"
                        >
                          <option value="">Hamısı</option>
                          {[...new Set(corporateContacts.map((c) => c.source).filter(Boolean))].map(
                            (src) => (
                              <option key={src} value={src}>
                                {src}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>
                  )}

                  {contactsTab === 'personal' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Cinsilik
                        </label>
                        <select
                          value={personalFilters.gender}
                          onChange={(e) =>
                            setPersonalFilters({
                              ...personalFilters,
                              gender: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900"
                        >
                          <option value="">Hamısı</option>
                          <option value="Male">Kişi</option>
                          <option value="Female">Qadın</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Mənbə
                        </label>
                        <select
                          value={personalFilters.source}
                          onChange={(e) =>
                            setPersonalFilters({
                              ...personalFilters,
                              source: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900"
                        >
                          <option value="">Hamısı</option>
                          {[...new Set(personalContacts.map((c) => c.source).filter(Boolean))].map(
                            (src) => (
                              <option key={src} value={src}>
                                {src}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Select All */}
                  <div className="flex items-center gap-2 py-3 border-b border-slate-200">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 cursor-pointer"
                    />
                    <label className="font-medium text-slate-900 cursor-pointer">
                      Hamısını seç ({selectedContacts.size} seçildi)
                    </label>
                  </div>

                  {/* Contacts List */}
                  <div className="max-h-96 overflow-y-auto space-y-2">
                    {filteredContacts.length > 0 ? (
                      filteredContacts.map((contact) => (
                        <div
                          key={contact.id}
                          className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition"
                        >
                          <input
                            type="checkbox"
                            checked={selectedContacts.has(contact.id)}
                            onChange={() => toggleContact(contact.id)}
                            className="w-4 h-4 cursor-pointer"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">
                              {contact.corporate_name || `${contact.first_name} ${contact.last_name}`}
                            </p>
                            <p className="text-sm text-slate-600">{contact.email}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center py-8 text-slate-500">Kontakt tapılmadı</p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Content */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="flex gap-4 border-b border-slate-200">
                    <button
                      onClick={() => setContentType('plain')}
                      className={`py-2 px-4 font-medium border-b-2 transition ${
                        contentType === 'plain'
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Sadə Mətn
                    </button>
                    <button
                      onClick={() => setContentType('html')}
                      className={`py-2 px-4 font-medium border-b-2 transition ${
                        contentType === 'html'
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      HTML Dizayn
                    </button>
                  </div>

                  {contentType === 'plain' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Mailin Məzmunu *
                      </label>
                      <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full h-64 px-4 py-3 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        placeholder="Müştəriyə göndərəcəyiniz mətn..."
                      />
                    </div>
                  )}

                  {contentType === 'html' && (
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            HTML Kodu *
                          </label>
                          <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full h-64 px-4 py-3 border border-slate-300 rounded-lg text-slate-900 font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            placeholder="<html>...</html>"
                          />
                        </div>
                        {previewHtml && (
                          <div className="flex-1">
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                              Önizləmə
                            </label>
                            <div
                              className="h-64 border border-slate-300 rounded-lg overflow-auto bg-white p-4"
                              dangerouslySetInnerHTML={{ __html: content }}
                            />
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => setPreviewHtml(!previewHtml)}
                        className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg transition font-medium"
                      >
                        {previewHtml ? 'Önizləməni Gizlət' : 'Önizləmə Göstər'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Actions */}
              {step === 4 && (
                <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Xülasə</h3>
                  <div className="space-y-3 mb-6 text-sm">
                    <p>
                      <span className="font-medium text-slate-700">Kampaniya Adı:</span>{' '}
                      <span className="text-slate-900">{formData.name || '-'}</span>
                    </p>
                    <p>
                      <span className="font-medium text-slate-700">Mövzu:</span>{' '}
                      <span className="text-slate-900">{formData.subject || '-'}</span>
                    </p>
                    <p>
                      <span className="font-medium text-slate-700">Seçilən Kontaktlar:</span>{' '}
                      <span className="text-slate-900">{selectedContacts.size}</span>
                    </p>
                    <p>
                      <span className="font-medium text-slate-700">Məzmun Tipi:</span>{' '}
                      <span className="text-slate-900">
                        {contentType === 'plain' ? 'Sadə Mətn' : 'HTML'}
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 p-6 flex gap-3 justify-end">
              {step > 1 && (
                <button
                  onClick={() => setStep(step - 1)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg transition font-medium"
                >
                  Geri
                </button>
              )}

              {step < 4 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-medium"
                >
                  Sonrakı
                </button>
              ) : (
                <>
                  <button
                    onClick={handleSaveDraft}
                    disabled={submitLoading}
                    className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:bg-slate-200 rounded-lg transition font-medium"
                  >
                    <Save size={18} />
                    Qaralama
                  </button>
                  <button
                    onClick={handleSendCampaign}
                    disabled={submitLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white rounded-lg transition font-medium"
                  >
                    <Send size={18} />
                    {submitLoading ? 'Göndəriliyor...' : 'Göndər'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Campaigns Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        {campaigns.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Kampaniyanın Adı
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Mövzu
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Tarix
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                    Əməl
                  </th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => (
                  <tr
                    key={campaign.id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition"
                  >
                    <td className="py-4 px-4 text-sm font-medium text-slate-900">
                      {campaign.name}
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{campaign.subject}</td>
                    <td className="py-4 px-4 text-sm">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          campaign.status === 'sent'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {campaign.status === 'sent' ? 'Göndərilib' : 'Qaralama'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">
                      {new Date(campaign.created_at).toLocaleDateString('az-AZ')}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => handleDeleteCampaign(campaign.id)}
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
            <Mail size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">Kampaniya tapılmadı</p>
            <button
              onClick={() => setShowModal(true)}
              className="text-blue-600 hover:text-blue-700 font-medium text-sm mt-2"
            >
              Birincisini yaradın
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
