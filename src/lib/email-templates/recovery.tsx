import * as React from 'react'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from '@react-email/components'
import { emailBrand, emailDarkModeCss } from './brand'
import { emailCopy, type EmailLanguage } from './copy'

interface RecoveryEmailProps { siteName: string; confirmationUrl: string; language?: EmailLanguage }
export const RecoveryEmail = ({ confirmationUrl, language = 'pt-BR' }: RecoveryEmailProps) => {
  const copy = emailCopy(language).recovery
  return <Html lang={language} dir="ltr"><Head><style>{emailDarkModeCss}</style></Head><Preview>{copy.preview}</Preview><Body style={emailBrand.main}><Container style={emailBrand.container}>
    <Text style={emailBrand.wordmark}>VYRA</Text><Heading style={emailBrand.h1}>{copy.title}</Heading><Text style={emailBrand.text}>{copy.text}</Text>
    <Button className="dm-btn" style={emailBrand.button} href={confirmationUrl}>{copy.action}</Button><Text style={emailBrand.footer}>{copy.footer}</Text>
  </Container></Body></Html>
}
export default RecoveryEmail
