import * as React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Text } from '@react-email/components'
import { emailBrand, emailDarkModeCss } from './brand'
import { emailCopy, type EmailLanguage } from './copy'

interface ReauthenticationEmailProps { token: string; language?: EmailLanguage }
export const ReauthenticationEmail = ({ token, language = 'pt-BR' }: ReauthenticationEmailProps) => {
  const copy = emailCopy(language).reauthentication
  return <Html lang={language} dir="ltr"><Head><style>{emailDarkModeCss}</style></Head><Preview>{copy.preview}</Preview><Body style={emailBrand.main}><Container style={emailBrand.container}>
    <Text style={emailBrand.wordmark}>VYRA</Text><Heading style={emailBrand.h1}>{copy.title}</Heading><Text style={emailBrand.text}>{copy.text}</Text><Text style={emailBrand.code}>{token}</Text><Text style={emailBrand.footer}>{copy.footer}</Text>
  </Container></Body></Html>
}
export default ReauthenticationEmail
