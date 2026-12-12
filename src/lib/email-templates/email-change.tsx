import * as React from 'react'
import { Body, Button, Container, Head, Heading, Html, Link, Preview, Text } from '@react-email/components'
import { emailBrand, emailDarkModeCss } from './brand'
import { emailCopy, type EmailLanguage } from './copy'

interface EmailChangeEmailProps { siteName: string; oldEmail: string; email: string; newEmail: string; confirmationUrl: string; language?: EmailLanguage }
export const EmailChangeEmail = ({ oldEmail, newEmail, confirmationUrl, language = 'pt-BR' }: EmailChangeEmailProps) => {
  const copy = emailCopy(language).email_change
  return <Html lang={language} dir="ltr"><Head><style>{emailDarkModeCss}</style></Head><Preview>{copy.preview}</Preview><Body style={emailBrand.main}><Container style={emailBrand.container}>
    <Text style={emailBrand.wordmark}>VYRA</Text><Heading style={emailBrand.h1}>{copy.title}</Heading>
    <Text style={emailBrand.text}>{copy.text} <Link href={`mailto:${oldEmail}`} style={emailBrand.link}>{oldEmail}</Link> {copy.between} <Link href={`mailto:${newEmail}`} style={emailBrand.link}>{newEmail}</Link>.</Text>
    <Text style={emailBrand.text}>{copy.instruction}</Text><Button className="dm-btn" style={emailBrand.button} href={confirmationUrl}>{copy.action}</Button><Text style={emailBrand.footer}>{copy.footer}</Text>
  </Container></Body></Html>
}
export default EmailChangeEmail
