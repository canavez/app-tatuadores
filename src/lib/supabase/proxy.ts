import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LIVRES_SEM_ASSINATURA, situacaoDa } from "@/lib/assinatura-regras";
import { ROTAS_RESERVADAS } from "@/lib/orcamentos";

// Abertas sem login: páginas que as lojas de apps e o Stripe conferem (política,
// termos, suporte), o aviso automático do Stripe (webhook, que confere a própria
// assinatura) e a página inicial "/" (só ela, não tudo que começa com "/").
const ROTAS_PUBLICAS = ["/login", "/auth", "/privacidade", "/termos", "/suporte", "/api/stripe/webhook", "/api/apple/notificacoes"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // Não coloque código entre createServerClient e getClaims.
  // getClaims confere a assinatura do login aqui mesmo (chaves ES256 do Supabase), sem
  // ir ao servidor de login a cada tela: é a verificação que o Supabase recomenda no proxy.
  // Se o login venceu, ele renova a sessão (e grava os cookies novos) como o getUser fazia.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims?.sub ? { id: data.claims.sub } : null;

  const { pathname } = request.nextUrl;
  // Página de orçamento do tatuador (ravenn.me/<link>): um só pedaço que não é do app.
  const pedacos = pathname.split("/").filter(Boolean);
  const paginaDoTatuador = pedacos.length === 1 && !ROTAS_RESERVADAS.includes(pedacos[0]);
  const publica = pathname === "/" || paginaDoTatuador || ROTAS_PUBLICAS.some((r) => pathname.startsWith(r));

  if (!user && !publica) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Logado não vê a página inicial nem o login: vai direto para o app.
  if (user && (pathname === "/login" || pathname === "/")) {
    const url = request.nextUrl.clone();
    url.pathname = "/hoje";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Assinatura vencida: só ficam abertas a tela de assinar, a Conta e o relatório
  // (a pessoa nunca perde acesso aos próprios dados nem à exclusão da conta).
  const livre = LIVRES_SEM_ASSINATURA.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  if (user && !publica && !livre) {
    const { data: linha } = await supabase
      .from("assinaturas")
      .select("teste_ate, pago_ate, origem")
      .maybeSingle();
    if (linha && situacaoDa(linha).situacao === "vencida") {
      const url = request.nextUrl.clone();
      url.pathname = "/assinatura";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return response;
}
