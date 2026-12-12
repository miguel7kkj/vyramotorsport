import { describe, expect, it } from "vitest";
import * as React from "react";
import { render } from "@react-email/render";
import { emailCopy, emailLanguage, validEmailLanguage } from "@/lib/email-templates/copy";
import { RecoveryEmail } from "@/lib/email-templates/recovery";

describe("VYRA auth email language", () => {
  it("uses Brazilian Portuguese from the VYRA recovery redirect", () => {
    const redirect = encodeURIComponent("https://vyramotorsport.com/reset-password?lang=pt-BR");
    expect(emailLanguage({ url: `https://auth.example.test/verify?redirect_to=${redirect}`, locale: "en" })).toBe("pt-BR");
    expect(emailCopy("pt-BR").subjects.recovery).toBe("Redefina sua senha da VYRA");
  });
  it("uses Spanish and English without test or Lovable branding", () => {
    expect(emailLanguage({ url: "https://vyramotorsport.com/auth?lang=es" })).toBe("es");
    expect(emailCopy("es").recovery.action).toBe("Crear nueva contraseña");
    expect(emailCopy("en").subjects.signup).toBe("Confirm your VYRA email");
    for (const language of ["pt-BR", "en", "es"] as const) {
      expect(JSON.stringify(emailCopy(language))).not.toMatch(/\[Test\]|Lovable/i);
    }
  });
  it("renders a branded recovery email in Spanish without test tags", async () => {
    const html = await render(React.createElement(RecoveryEmail, { siteName: "VYRA", confirmationUrl: "https://vyramotorsport.com/reset-password", language: "es" }));
    expect(html).toContain('lang="es"');
    expect(html).toContain("Crear nueva contraseña");
    expect(html).not.toMatch(/\[Test\]|Lovable/i);
  });
  it("rejects unsupported locales and defaults to the site language", () => {
    expect(validEmailLanguage("fr")).toBeNull();
    expect(emailLanguage({ url: "not-a-url" })).toBe("pt-BR");
  });
});
