import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Manda um e-mail para o dono do Ravenn a cada conta nova criada.
 * Roda DEPOIS da resposta do cadastro (via `after`): se falhar, a pessoa nem percebe.
 *
 * Precisa na Vercel:
 *  - RESEND_API_KEY: chave da API do Resend (o mesmo serviço dos e-mails de cadastro)
 *  - AVISO_CADASTRO_PARA: e-mail que recebe o aviso
 * Sem essas duas, não faz nada.
 */
export async function avisarCadastroNovo(dados: { nome: string; email: string }) {
  const chave = process.env.RESEND_API_KEY;
  const para = process.env.AVISO_CADASTRO_PARA;
  if (!chave || !para) return;

  try {
    const total = await contarContas();
    const quando = new Date().toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      dateStyle: "short",
      timeStyle: "short",
    });
    const teste = ehContaDeTeste(dados.email, para);
    const assunto = `${teste ? "[teste] " : ""}Novo cadastro no Ravenn: ${dados.nome}`;

    const linhas = [
      ["Nome", dados.nome],
      ["E-mail", dados.email],
      ["Quando", `${quando} (horário de Brasília)`],
      ...(total ? [["Total de contas", String(total)]] : []),
    ];

    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Ravenn <nao-responda@ravenn.me>",
        to: [para],
        subject: assunto,
        text: linhas.map(([k, v]) => `${k}: ${v}`).join("\n"),
        html: montarHtml(linhas, teste),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!resposta.ok) console.error("aviso de cadastro: Resend respondeu", resposta.status, await resposta.text());
  } catch (erro) {
    console.error("aviso de cadastro falhou", erro);
  }
}

/** Quantas contas existem no total (só para mostrar no aviso; se falhar, fica de fora). */
async function contarContas(): Promise<number | null> {
  try {
    const { data, error } = await createAdminClient().auth.admin.listUsers({ page: 1, perPage: 1 });
    if (error) return null;
    return (data as { total?: number }).total ?? null;
  } catch {
    return null;
  }
}

/** Contas do próprio dono (ex.: fulano+teste@gmail.com) aparecem marcadas como teste. */
function ehContaDeTeste(email: string, dono: string): boolean {
  const base = (e: string) => {
    const [usuario, dominio] = e.toLowerCase().split("@");
    return `${usuario.split("+")[0]}@${dominio}`;
  };
  return base(email) === base(dono);
}

function escapar(texto: string) {
  return texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function montarHtml(linhas: string[][], teste: boolean) {
  const tabela = linhas
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#888">${escapar(k)}</td><td style="padding:6px 0;font-weight:600">${escapar(v)}</td></tr>`,
    )
    .join("");
  return `<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;color:#111">
<p style="font-size:18px;font-weight:700;margin:0 0 12px">${teste ? "Cadastro de teste" : "Alguém criou uma conta no Ravenn 🎉"}</p>
<table style="border-collapse:collapse">${tabela}</table>
<p style="color:#888;font-size:13px;margin-top:16px">A pessoa ainda precisa confirmar o e-mail para entrar.</p>
</div>`;
}
