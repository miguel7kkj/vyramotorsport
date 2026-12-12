import * as React from 'react'
import { Body, Button, Container, Head, Heading, Html, Link, Preview, Text } from '@react-email/components'
import { emailBrand, emailDarkModeCss } from './brand'
import { emailCopy, type EmailLanguage } from './copy'

interface SignupEmailProps { siteName: string; siteUrl: string; recipient: string; confirmationUrl: string; language?: EmailLanguage }
export const SignupEmail = ({ siteName, siteUrl, recipient, confirmationUrl, language = 'pt-BR' }: SignupEmailProps) => {
  const copy = emailCopy(language).signup
  return <Html lang={language} dir="ltr"><Head><style>{emailDarkModeCss}</style></Head><Preview>{copy.preview}</Preview><Body style={emailBrand.main}><Container style={emailBrand.container}>
    <Text style={emailBrand.wordmark}>VYRA</Text><Heading style={emailBrand.h1}>{copy.title}</Heading>
    <Text style={emailBrand.text}>{copy.text} <Link href={`mailto:${recipient}`} style={emailBrand.link}>{recipient}</Link></Text>
    <Button className="dm-btn" style={emailBrand.button} href={confirmationUrl}>{copy.action}</Button>
    <Text style={emailBrand.footer}>{copy.footer} <Link href={siteUrl} style={emailBrand.link}>{siteName}</Link></Text>
  </Container></Body></Html>
}
export default SignupEmail
