// supabase/functions/send-email/index.ts
// Uses Resend (https://resend.com) — swap for any transactional email provider
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!
const FROM_EMAIL     = Deno.env.get('FROM_EMAIL') || 'noreply@digitalheroes.co.in'

interface EmailPayload {
  to: string
  subject: string
  html: string
}

async function sendEmail({ to, subject, html }: EmailPayload) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
  })
  return res.json()
}

function drawResultEmail(name: string, drawnNumbers: number[], userScores: number[], prize: number) {
  const matches = userScores.filter(s => drawnNumbers.includes(s))
  const won = prize > 0
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; color: #e4e4e7;">
      <div style="background: #09090b; padding: 32px; border-radius: 16px;">
        <h2 style="font-size: 24px; font-weight: 800; margin: 0 0 8px;">Monthly draw results</h2>
        <p style="color: #71717a; margin: 0 0 24px;">Hi ${name}, here are this month's results.</p>

        <div style="margin-bottom: 20px;">
          <p style="font-size: 12px; color: #52525b; text-transform: uppercase; letter-spacing: .05em; margin: 0 0 8px;">Drawn numbers</p>
          <div style="display: flex; gap: 8px;">
            ${drawnNumbers.map(n => `<span style="display:inline-block;width:36px;height:36px;line-height:36px;text-align:center;border-radius:8px;background:#27272a;color:#e4e4e7;font-weight:700;">${n}</span>`).join('')}
          </div>
        </div>

        <div style="margin-bottom: 20px;">
          <p style="font-size: 12px; color: #52525b; text-transform: uppercase; letter-spacing: .05em; margin: 0 0 8px;">Your scores</p>
          <div style="display: flex; gap: 8px;">
            ${userScores.map(n => {
              const isMatch = drawnNumbers.includes(n)
              return `<span style="display:inline-block;width:36px;height:36px;line-height:36px;text-align:center;border-radius:8px;background:${isMatch ? '#0F6E56' : '#27272a'};color:${isMatch ? '#fff' : '#71717a'};font-weight:700;">${n}</span>`
            }).join('')}
          </div>
        </div>

        ${won ? `
          <div style="background: rgba(186,117,23,0.15); border: 1px solid rgba(186,117,23,0.3); border-radius: 12px; padding: 16px; margin-bottom: 20px;">
            <p style="color: #EF9F27; font-weight: 700; margin: 0 0 4px;">🏆 You won £${prize.toFixed(2)}!</p>
            <p style="color: #a16207; font-size: 13px; margin: 0;">Log in to upload your proof and claim your prize.</p>
          </div>
        ` : `
          <div style="background: #18181b; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
            <p style="color: #52525b; margin: 0;">No match this month — keep scoring and try again next draw!</p>
          </div>
        `}

        <a href="https://digitalheroes.co.in/draws" style="display:block;text-align:center;background:#1D9E75;color:#fff;padding:14px;border-radius:12px;text-decoration:none;font-weight:600;">
          View full results
        </a>
      </div>
    </div>
  `
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const body = await req.json()
  const { type } = body

  let result
  switch (type) {
    case 'draw_result':
      result = await sendEmail({
        to: body.email,
        subject: `Your Digital Heroes draw results for ${body.drawDate}`,
        html: drawResultEmail(body.name, body.drawnNumbers, body.userScores, body.prize),
      })
      break
    case 'winner_verified':
      result = await sendEmail({
        to: body.email,
        subject: '🏆 Your prize has been verified — payment incoming!',
        html: `<div style="font-family:sans-serif;color:#e4e4e7;padding:32px;background:#09090b;border-radius:16px;max-width:480px;margin:0 auto;">
          <h2 style="font-weight:800;margin:0 0 12px;">Prize verified!</h2>
          <p style="color:#71717a;">Hi ${body.name}, your £${body.prize} prize has been verified and payment is on its way.</p>
          <p style="color:#52525b;font-size:13px;">Thank you for playing Digital Heroes.</p>
        </div>`,
      })
      break
    default:
      return new Response(JSON.stringify({ error: 'Unknown email type' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
  }

  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
