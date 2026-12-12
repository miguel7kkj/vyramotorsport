export type EmailLanguage = "pt-BR" | "en" | "es";

export function validEmailLanguage(value: unknown): EmailLanguage | null {
  if (value === "pt-BR" || value === "pt" || value === "pt-br") return "pt-BR";
  if (value === "es" || value === "es-ES") return "es";
  if (value === "en" || value === "en-US") return "en";
  return null;
}

/** Auth links carry the selected site language in their VYRA redirect URL. */
export function redirectEmailLanguage(data: { url?: string; callback_url?: string }): EmailLanguage | null {
  const urls = [data.url, data.callback_url];
  for (const value of urls) {
    if (!value) continue;
    try {
      const url = new URL(value);
      const direct = validEmailLanguage(url.searchParams.get("lang"));
      if (direct) return direct;
      const redirect = url.searchParams.get("redirect_to") ?? url.searchParams.get("redirect");
      if (redirect) {
        const nested = validEmailLanguage(new URL(redirect).searchParams.get("lang"));
        if (nested) return nested;
      }
    } catch { /* Try the next VYRA redirect. */ }
  }
  return null;
}

export function emailLanguage(data: { url?: string; callback_url?: string; locale?: unknown }): EmailLanguage {
  return redirectEmailLanguage(data) ?? validEmailLanguage(data.locale) ?? "pt-BR";
}

const pt = {
  subjects: { signup: "Confirme seu e-mail na VYRA", invite: "Seu convite para a VYRA", magiclink: "Seu link de acesso à VYRA", recovery: "Redefina sua senha da VYRA", email_change: "Confirme seu novo e-mail na VYRA", reauthentication: "Seu código de verificação VYRA" },
  signup: { preview: "Confirme seu e-mail para entrar na VYRA", title: "Bem-vindo ao paddock", text: "Sua conta VYRA está quase pronta. Confirme o endereço", action: "Confirmar e-mail", footer: "Se você não criou esta conta, ignore este e-mail." },
  invite: { preview: "Você recebeu um convite para a VYRA", title: "Seu lugar no paddock", text: "Você foi convidado para a VYRA Social. Aceite o convite e crie sua conta.", action: "Aceitar convite", footer: "Se você não esperava este convite, ignore este e-mail." },
  magiclink: { preview: "Seu link seguro de acesso à VYRA", title: "Entre na VYRA", text: "Use o botão abaixo para acessar sua conta. Este link expira em breve.", action: "Entrar na VYRA", footer: "Se você não solicitou este link, ignore este e-mail." },
  recovery: { preview: "Recupere o acesso à sua conta VYRA", title: "Redefina sua senha", text: "Recebemos um pedido para redefinir a senha da sua conta VYRA. Escolha uma nova senha pelo botão abaixo.", action: "Criar nova senha", footer: "Se não foi você, ignore este e-mail. Sua senha não será alterada." },
  email_change: { preview: "Confirme a alteração de e-mail da sua conta VYRA", title: "Confirme seu novo e-mail", text: "Você pediu para alterar o e-mail da sua conta VYRA de", between: "para", instruction: "Confirme a alteração pelo botão abaixo.", action: "Confirmar novo e-mail", footer: "Se você não fez este pedido, proteja sua conta imediatamente." },
  reauthentication: { preview: "Seu código de verificação VYRA", title: "Confirme sua identidade", text: "Use este código para continuar com segurança:", footer: "O código expira em breve. Se você não fez este pedido, ignore este e-mail." },
};
const en: typeof pt = {
  subjects: { signup: "Confirm your VYRA email", invite: "Your invitation to VYRA", magiclink: "Your VYRA sign-in link", recovery: "Reset your VYRA password", email_change: "Confirm your new VYRA email", reauthentication: "Your VYRA verification code" },
  signup: { preview: "Confirm your email to join VYRA", title: "Welcome to the paddock", text: "Your VYRA account is almost ready. Confirm this address:", action: "Confirm email", footer: "If you did not create this account, you can ignore this email." },
  invite: { preview: "You have been invited to VYRA", title: "Your place in the paddock", text: "You have been invited to VYRA Social. Accept the invitation and create your account.", action: "Accept invitation", footer: "If you were not expecting this invitation, you can ignore this email." },
  magiclink: { preview: "Your secure VYRA sign-in link", title: "Sign in to VYRA", text: "Use the button below to access your account. This link expires shortly.", action: "Sign in to VYRA", footer: "If you did not request this link, you can ignore this email." },
  recovery: { preview: "Recover access to your VYRA account", title: "Reset your password", text: "We received a request to reset your VYRA account password. Choose a new password using the button below.", action: "Create new password", footer: "If this was not you, ignore this email. Your password will not change." },
  email_change: { preview: "Confirm your VYRA account email change", title: "Confirm your new email", text: "You requested to change your VYRA account email from", between: "to", instruction: "Confirm the change using the button below.", action: "Confirm new email", footer: "If you did not request this, secure your account immediately." },
  reauthentication: { preview: "Your VYRA verification code", title: "Confirm your identity", text: "Use this code to continue securely:", footer: "This code expires shortly. If you did not request it, ignore this email." },
};
const es: typeof pt = {
  subjects: { signup: "Confirma tu correo en VYRA", invite: "Tu invitación a VYRA", magiclink: "Tu enlace de acceso a VYRA", recovery: "Restablece tu contraseña de VYRA", email_change: "Confirma tu nuevo correo en VYRA", reauthentication: "Tu código de verificación VYRA" },
  signup: { preview: "Confirma tu correo para entrar en VYRA", title: "Bienvenido al paddock", text: "Tu cuenta VYRA está casi lista. Confirma esta dirección:", action: "Confirmar correo", footer: "Si no creaste esta cuenta, ignora este correo." },
  invite: { preview: "Has recibido una invitación a VYRA", title: "Tu lugar en el paddock", text: "Te han invitado a VYRA Social. Acepta la invitación y crea tu cuenta.", action: "Aceptar invitación", footer: "Si no esperabas esta invitación, ignora este correo." },
  magiclink: { preview: "Tu enlace seguro de acceso a VYRA", title: "Entra en VYRA", text: "Usa el botón para acceder a tu cuenta. Este enlace caduca pronto.", action: "Entrar en VYRA", footer: "Si no solicitaste este enlace, ignora este correo." },
  recovery: { preview: "Recupera el acceso a tu cuenta VYRA", title: "Restablece tu contraseña", text: "Recibimos una solicitud para restablecer la contraseña de tu cuenta VYRA. Elige una nueva con el botón.", action: "Crear nueva contraseña", footer: "Si no fuiste tú, ignora este correo. Tu contraseña no cambiará." },
  email_change: { preview: "Confirma el cambio de correo de tu cuenta VYRA", title: "Confirma tu nuevo correo", text: "Pediste cambiar el correo de tu cuenta VYRA de", between: "a", instruction: "Confirma el cambio con el botón.", action: "Confirmar nuevo correo", footer: "Si no hiciste esta solicitud, protege tu cuenta de inmediato." },
  reauthentication: { preview: "Tu código de verificación VYRA", title: "Confirma tu identidad", text: "Usa este código para continuar de forma segura:", footer: "El código caduca pronto. Si no lo solicitaste, ignora este correo." },
};

export function emailCopy(language: EmailLanguage) {
  return language === "en" ? en : language === "es" ? es : pt;
}
