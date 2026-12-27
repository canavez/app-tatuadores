import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Ravenn",
  description: "Agenda, clientes e financeiro para tatuadores",
  appleWebApp: { capable: true, title: "Ravenn", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  // "cover" deixa o app ocupar a tela toda no iPhone (respeitando o notch via safe-area).
  viewportFit: "cover",
  themeColor: "#0b0b12",
  colorScheme: "dark",
};

// Navegador antigo demais (iPhone com iOS 15.3 ou anterior, Chrome de 2021): o visual
// do Ravenn usa recursos que ele não entende e as telas saem tortas. Em vez de deixar a
// pessoa achando que o app está quebrado, mostra um aviso com o que fazer. Fica fora do
// Tailwind (estilo direto) porque é justamente o Tailwind que não funciona nesses navegadores.
const AVISO_NAVEGADOR_ANTIGO = `
if (!(window.CSS && CSS.supports && CSS.supports("selector(:has(a))"))) {
  document.addEventListener("DOMContentLoaded", function () {
    var aviso = document.createElement("div");
    aviso.setAttribute("role", "alert");
    aviso.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:9999;padding:14px 16px;" +
      "background:#24223d;color:#eeeef7;font:14px/1.4 -apple-system,system-ui,sans-serif;text-align:center";
    aviso.textContent = "Seu navegador é antigo e o Ravenn pode aparecer com defeitos. " +
      "No iPhone, atualize em Ajustes > Geral > Atualização de Software. No computador, atualize o navegador.";
    document.body.appendChild(aviso);
  });
}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`dark ${dmSans.variable} ${dmMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: AVISO_NAVEGADOR_ANTIGO }} />
        {children}
      </body>
    </html>
  );
}
