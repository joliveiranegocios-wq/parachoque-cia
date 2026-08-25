import rateLimit from "express-rate-limit";

// Limite para rotas públicas sensíveis (formulários de orçamento/contato):
// evita spam e abuso sem exigir CAPTCHA.
export const publicFormRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." },
});

// Limite mais rígido para login, contra força bruta.
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Muitas tentativas de login. Aguarde alguns minutos." },
});
