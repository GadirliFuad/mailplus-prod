import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

export async function POST(request) {
  try {
    const { email, company_id } = await request.json()

    if (!email || !company_id) {
      return Response.json(
        { error: 'Email və company_id lazımdır' },
        { status: 400 }
      )
    }

    // Send invite email via admin API
    const { data: inviteData, error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SUPABASE_URL?.split('/').slice(0, 3).join('/')}/auth/v1/callback`,
    })

    if (inviteError) {
      return Response.json(
        { error: inviteError.message || 'Dəvət göndərilə bilmədi' },
        { status: 400 }
      )
    }

    // Insert user profile with role: 'manager'
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        user_id: inviteData.user.id,
        company_id: company_id,
        role: 'manager',
        full_name: email.split('@')[0],
      })

    if (profileError) {
      return Response.json(
        { error: profileError.message || 'Profil yaradıla bilmədi' },
        { status: 400 }
      )
    }

    return Response.json({
      success: true,
      message: `${email} ünvanına dəvət göndərildi`,
      user_id: inviteData.user.id,
    })
  } catch (error) {
    console.error('Invite error:', error)
    return Response.json(
      { error: error.message || 'Xəta baş verdi' },
      { status: 500 }
    )
  }
}
