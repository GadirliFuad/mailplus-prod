'use client'

import { useEffect, useState } from 'react'
import { Building, Mail, TrendingUp } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function AdminPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalCompanies: 0,
    totalEmailsSent: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Get total companies
        const { count: companiesCount } = await supabase
          .from('companies')
          .select('id', { count: 'exact', head: true })

        // Get total emails sent
        const { data: sentCampaigns } = await supabase
          .from('campaigns')
          .select('id')
          .eq('status', 'sent')

        setStats({
          totalCompanies: companiesCount || 0,
          totalEmailsSent: sentCampaigns?.length || 0,
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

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
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-white">Sistem Paneli</h1>
        <p className="text-slate-400 mt-2">Platformanın qlobal statistikası</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Total Companies */}
        <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg p-6 border border-blue-700 shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-200 text-sm font-medium">Ümumi Şirkətlər</p>
              <h2 className="text-4xl font-bold text-white mt-2">{stats.totalCompanies}</h2>
              <p className="text-blue-300 text-xs mt-3">Qeydiyyatdan keçmiş şirkətlər</p>
            </div>
            <div className="bg-blue-700/50 p-4 rounded-lg">
              <Building className="text-blue-300" size={32} />
            </div>
          </div>
        </div>

        {/* Total Emails Sent */}
        <div className="bg-gradient-to-br from-green-900 to-green-800 rounded-lg p-6 border border-green-700 shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-green-200 text-sm font-medium">Gönderilen Emailler</p>
              <h2 className="text-4xl font-bold text-white mt-2">{stats.totalEmailsSent.toLocaleString()}</h2>
              <p className="text-green-300 text-xs mt-3">Bütün şirkətlərin birlikdə göndərdiyi</p>
            </div>
            <div className="bg-green-700/50 p-4 rounded-lg">
              <Mail className="text-green-300" size={32} />
            </div>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="bg-amber-500/20 p-3 rounded-lg">
            <TrendingUp className="text-amber-400" size={24} />
          </div>
          <div>
            <h3 className="text-white font-semibold">Platform Sağlığı</h3>
            <p className="text-slate-300 text-sm mt-1">
              Sistem normal işləyir. Bütün şirkətlər aktiv vəziyyətdədir.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
