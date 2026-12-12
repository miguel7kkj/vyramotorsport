import * as React from 'react'
import { createAuthEmailHandler, type AuthEmailHookData } from '@lovable.dev/email-js'
import { createFileRoute } from '@tanstack/react-router'
import { SignupEmail } from '@/lib/email-templates/signup'
import { InviteEmail } from '@/lib/email-templates/invite'
import { MagicLinkEmail } from '@/lib/email-templates/magic-link'
import { RecoveryEmail } from '@/lib/email-templates/recovery'
import { EmailChangeEmail } from '@/lib/email-templates/email-change'
import { ReauthenticationEmail } from '@/lib/email-templates/reauthentication'
import { emailCopy, emailLanguage, redirectEmailLanguage, validEmailLanguage } from '@/lib/email-templates/copy'

const SITE_NAME = 'VYRA'
const SENDER_DOMAIN = 'notify.vyramotorsport.com'
const SITE_URL = 'https://vyramotorsport.com'

async function languageFor(data: AuthEmailHookData) {
  const redirectLanguage = redirectEmailLanguage(data)
  if (redirectLanguage) return redirectLanguage
  try {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: stored } = await supabaseAdmin.rpc('auth_email_language', { _email: data.email })
    const saved = validEmailLanguage(stored)
    if (saved) return saved
  } catch { /* Authentication emails must still send with the fallback language. */ }
  return emailLanguage(data)
}

// The managed handler owns verification and delivery. All six subjects and
// bodies follow the account language and contain VYRA branding only.
export const Route = createFileRoute('/lovable/email/auth/webhook')({
  server: { handlers: { POST: ({ request }) => {
    const handler = createAuthEmailHandler({
      apiKey: process.env['LOVABLE_API_KEY']!,
      from: { name: SITE_NAME, address: 'noreply@vyramotorsport.com' },
      senderDomain: SENDER_DOMAIN,
      sendUrl: process.env['LOVABLE_SEND_URL'],
      emails: {
        signup: async (data) => {
          const language = await languageFor(data)
          return { subject: emailCopy(language).subjects.signup, element: React.createElement(SignupEmail, { siteName: SITE_NAME, siteUrl: SITE_URL, recipient: data.email, confirmationUrl: data.url, language }) }
        },
        invite: async (data) => {
          const language = await languageFor(data)
          return { subject: emailCopy(language).subjects.invite, element: React.createElement(InviteEmail, { siteName: SITE_NAME, siteUrl: SITE_URL, confirmationUrl: data.url, language }) }
        },
        magiclink: async (data) => {
          const language = await languageFor(data)
          return { subject: emailCopy(language).subjects.magiclink, element: React.createElement(MagicLinkEmail, { siteName: SITE_NAME, confirmationUrl: data.url, language }) }
        },
        recovery: async (data) => {
          const language = await languageFor(data)
          return { subject: emailCopy(language).subjects.recovery, element: React.createElement(RecoveryEmail, { siteName: SITE_NAME, confirmationUrl: data.url, language }) }
        },
        email_change: async (data) => {
          const language = await languageFor(data)
          return { subject: emailCopy(language).subjects.email_change, element: React.createElement(EmailChangeEmail, { siteName: SITE_NAME, oldEmail: data.old_email ?? '', email: data.email, newEmail: data.new_email ?? '', confirmationUrl: data.url, language }) }
        },
        reauthentication: async (data) => {
          const language = await languageFor(data)
          return { subject: emailCopy(language).subjects.reauthentication, element: React.createElement(ReauthenticationEmail, { token: data.token ?? '', language }) }
        },
      },
    })
    return handler(request)
  } } },
})
