'use client'

import { useEffect, useState } from 'react'
import { Building, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function CompaniesPage() {
  const [loading, setLoading] = useState(true)
  const [companies, setCompanies] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const { data } = await supabase
          .from('companies')
          .select('id, name, sender_prefix, created_at')
          .order('created_at', { ascending: false })

        if (data) {
          setCompanies(data)
        }
      } catch (error) {
        console.error('Error fetching companies:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCompanies()
  }, [])

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-600 border-t-amber-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 font-medium">Məlumatlar yüklənir...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Şirkətlər</h1>
        <p className="text-slate-400 mt-2">Platformaya qeydiyyatdan keçmiş bütün şirkətlər</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Şirkət adı ilə axtar..."
          className="w-full pl-12 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-amber-400 focus:border-transparent"
        />
      </div>

      {/* Companies Table */}
      <div className="bg-slate-700/50 border border-slate-600 rounded-lg overflow-hidden">
        {filteredCompanies.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-800 border-b border-slate-600">
                  <th className="text-left py-4 px-6 text-sm font-semibold text-slate-300">
                    Şirkət Adı
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-slate-300">
                    Göndərən Prefiksi
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-slate-300">
                    Yaranma Tarixi
                  </th>
                  <th className="text-center py-4 px-6 text-sm font-semibold text-slate-300">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.map((company, index) => (
                  <tr
                    key={company.id}
                    className={`border-b border-slate-600 hover:bg-slate-600/50 transition ${
                      index % 2 === 0 ? 'bg-slate-700/30' : ''
                    }`}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-500/20 p-2 rounded-lg">
                          <Building className="text-blue-400" size={20} />
                        </div>
                        <span className="font-medium text-white">{company.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-slate-300">
                        {company.sender_prefix}
                        <span className="text-slate-500">@creads.az</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {new Date(company.created_at).toLocaleDateString('az-AZ', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                      })}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-green-900/50 text-green-300 border border-green-700">
                        Aktiv
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Building className="text-slate-500 mx-auto mb-3" size={40} />
            <p className="text-slate-400 font-medium">Şirkət tapılmadı</p>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-4">
        <p className="text-slate-300 text-sm">
          Ümumi: <span className="font-semibold text-white">{filteredCompanies.length}</span> şirkət
        </p>
      </div>
    </div>
  )
}
