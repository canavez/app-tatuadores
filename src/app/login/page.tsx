import { LoginForm } from "./login-form";

/** Quais logins sociais estão ativados no Supabase (os botões só aparecem para esses). */
async function provedoresAtivos(): Promise<{ google: boolean; apple: boolean }> {
  try {
    const resposta = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
      next: { revalidate: 300 },
    });
    const { external } = (await resposta.json()) as { external?: Record<string, boolean> };
    return { google: !!external?.google, apple: !!external?.apple };
  } catch {
    return { google: false, apple: false };
  }
}

const ERROS: Record<string, string> = {
  login: "Não foi possível concluir o login. Tente de novo.",
  "link-vencido":
    "Esse link de confirmação venceu ou já foi usado. Entre com seu e-mail e senha: se precisar, mandamos outro link.",
  "senha-vencida": "Esse link para criar nova senha venceu ou já foi usado. Peça outro em Esqueci minha senha.",
  "senha-outro-aparelho":
    "Abra o link de nova senha no mesmo aparelho e navegador em que você pediu. Ou peça outro em Esqueci minha senha.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { erro, conta, modo, confirmado } = await searchParams;
  const aviso =
    conta === "excluida"
      ? "Sua conta e todos os seus dados foram excluídos."
      : confirmado === "1"
        ? "E-mail confirmado! Agora é só entrar com seu e-mail e senha (aqui ou no app do Ravenn)."
        : undefined;
  return (
    <LoginForm
      provedores={await provedoresAtivos()}
      modoInicial={modo === "criar" ? "criar" : "entrar"}
      aviso={aviso}
      erroRetorno={typeof erro === "string" ? ERROS[erro] : undefined}
    />
  );
}
