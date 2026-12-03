import { HelmetOptions } from 'helmet';
import { env } from '@infrastructure/config/env';

const isProduction = env.NODE_ENV === 'production';

// Cabeçalhos de segurança HTTP, com os nomes de opção do Helmet 8
export const helmetOptions: HelmetOptions = {
  // Remove o "X-Powered-By: Express" (não revela a tecnologia do servidor)
  xPoweredBy: true,

  // Força HTTPS por 1 ano (o navegador ignora em HTTP local)
  strictTransportSecurity: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },

  // Proíbe abrir a API dentro de <iframe> de outros sites (anti-clickjacking)
  xFrameOptions: { action: 'deny' },

  // O navegador respeita o Content-Type (bloqueia "MIME sniffing")
  xContentTypeOptions: true,

  // CSP liberando apenas o necessário para o Swagger UI funcionar
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      // Em produção (HTTPS) mantém; local (HTTP) desliga para não quebrar o Swagger
      upgradeInsecureRequests: isProduction ? [] : null,
    },
  },
};
