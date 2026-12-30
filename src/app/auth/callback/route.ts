import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Recebe o link do e-mail (confirmação de conta ou nova senha) e cria a sessão.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const proximo = searchParams.get("proximo");
  // Só aceita telas do próprio app (evita redirecionar para outro site).
  const destino = proximo && /^\/[\w/-]*$/.test(proximo) ? proximo : "/hoje";
  const ehNovaSenha = destino === "/conta/nova-senha";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${destino}`);

    // O link foi aberto em outro navegador (ex.: criou a conta no app do iPhone e tocou
    // no link no app Mail, que abre o Safari). O e-mail JÁ foi confirmado pelo Supabase
    // antes de chegar aqui; só não dá para entrar automaticamente neste navegador.
    if (error.name === "AuthPKCECodeVerifierMissingError") {
      return NextResponse.redirect(`${origin}/login?${ehNovaSenha ? "erro=senha-outro-aparelho" : "confirmado=1"}`);
    }
  }

  // Link de confirmação vencido ou já usado.
  if (searchParams.get("error_code") === "otp_expired") {
    return NextResponse.redirect(`${origin}/login?erro=${ehNovaSenha ? "senha-vencida" : "link-vencido"}`);
  }

  // Login cancelado ou recusado no Google/Apple.
  return NextResponse.redirect(`${origin}/login?erro=login`);
}
