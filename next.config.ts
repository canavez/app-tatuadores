import type { NextConfig } from "next";

// Cabeçalhos de segurança em todas as respostas do site:
// - não deixa outro site abrir o Ravenn "escondido" dentro dele (golpe do clique falso);
// - o navegador não tenta adivinhar o tipo de um arquivo (evita rodar arquivo como script);
// - não manda o endereço completo das telas para outros sites;
// - desliga microfone e localização, que o app não usa.
const CABECALHOS_DE_SEGURANCA = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  // Permite abrir o servidor de desenvolvimento pelo celular na rede Wi-Fi de casa
  // (npm run dev:celular). Só vale em desenvolvimento.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  // Não mostra para quem visita que o site é feito com Next.js.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: CABECALHOS_DE_SEGURANCA }];
  },
};

export default nextConfig;
