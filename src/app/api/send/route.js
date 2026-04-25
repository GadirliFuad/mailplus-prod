import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request) {
  try {
    const { subject, content, to, fromEmail, replyTo } = await request.json()

    // Validate required fields
    if (!subject || !content || !to || !fromEmail) {
      return Response.json(
        { error: 'Missing required fields: subject, content, to, fromEmail' },
        { status: 400 }
      )
    }

    // Ensure 'to' is an array
    const toArray = Array.isArray(to) ? to : [to]

    // Determine if content is HTML or plain text
    const isHtml = content.includes('<') && content.includes('>')
    const emailContent = isHtml 
      ? { html: content }
      : { text: content }

    // Create individual email objects for batch send
    const emails = toArray.map((singleEmail) => ({
      from: fromEmail,
      to: [singleEmail],
      subject: subject,
      reply_to: replyTo,
      ...emailContent,
    }))

    // Send batch emails via Resend
    const data = await resend.batch.send(emails)

    if (data.error) {
      return Response.json(
        { error: data.error.message || 'Failed to send batch emails' },
        { status: 400 }
      )
    }

    return Response.json({
      success: true,
      message: `${emails.length} email(s) sent successfully`,
      data: data.data,
    })
  } catch (error) {
    console.error('Batch email sending error:', error)
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
