// Email-safe equivalents of VYRA's red accent and graphite typography.
export const emailBrand = {
  main: { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' },
  container: { maxWidth: '480px', padding: '32px 24px', margin: '0 auto' },
  wordmark: { color: '#e10600', fontSize: '28px', fontWeight: '800', margin: '0 0 32px' },
  h1: { color: '#141518', fontSize: '24px', fontWeight: 'bold' as const, margin: '0 0 20px' },
  text: { color: '#55575d', fontSize: '15px', lineHeight: '1.6', margin: '0 0 24px' },
  button: { backgroundColor: '#e10600', color: '#ffffff', fontSize: '15px', fontWeight: 'bold' as const, border: '1px solid #e10600', borderRadius: '8px', padding: '14px 24px', textDecoration: 'none' },
  footer: { color: '#6b6e75', fontSize: '12px', lineHeight: '1.6', margin: '32px 0 0' },
  link: { color: '#e10600', textDecoration: 'underline' },
  code: { color: '#e10600', fontFamily: 'Courier, monospace', fontSize: '28px', fontWeight: 'bold' as const, margin: '0 0 30px' },
};

// Preserve contrast in email clients that honor dark-mode overrides.
export const emailDarkModeCss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #e10600 !important; color: #ffffff !important; }
  }
  [data-ogsc] .dm-btn { background-color: #e10600 !important; color: #ffffff !important; }
  [data-ogsb] .dm-btn { background-color: #e10600 !important; color: #ffffff !important; }
`;