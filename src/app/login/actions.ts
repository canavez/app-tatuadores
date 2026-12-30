"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type EstadoLogin =
  | {
      erro?: string;
      mensagem?: string;
      /** E-mail que ainda falta confirmar: mostra a tela "Confirme seu e-mail" ou o botão de reenviar. */
      confirmar?: string;
    }
  | undefined;

function lerCampos(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("senha") ?? ""),
  };
}

export async function entrar(_: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const supabase = await createClient();
  const campos = lerCampos(formData);
  const { error } = await supabase.auth.signInWithPassword(campos);

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        erro: "Falta confirmar seu e-mail. Procure o e-mail do Ravenn na caixa de entrada e no spam.",
        confirmar: campos.email,
      };
    }
    return { erro: "E-mail ou senha incorretos." };
  }
  redirect("/hoje");
}

export async function criarConta(_: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const { email, password } = lerCampos(formData);
  const nome = String(formData.get("nome") ?? "").trim();

  if (!nome) return { erro: "Informe seu nome." };
  if (password.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { nome },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) return { erro: erroDeCadastro(error.code, error.status) };
  if (data.session) redirect("/hoje");
  return { mensagem: "Conta criada! Enviamos um link de confirmação para o seu e-mail.", confirmar: email };
}

/** Manda de novo o e-mail de confirmação da conta. */
export async function reenviarConfirmacao(_: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { erro: "Informe o seu e-mail." };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error?.status === 429 || error?.code === "over_email_send_rate_limit") {
    return { erro: "Acabamos de enviar. Espere 1 minuto antes de pedir de novo.", confirmar: email };
  }
  if (error) return { erro: "Não foi possível reenviar agora. Tente de novo em instantes.", confirmar: email };
  return { mensagem: "Enviamos de novo. Pode levar 1 ou 2 minutos para chegar.", confirmar: email };
}

/** Erros do cadastro em português (o Supabase responde em inglês). */
function erroDeCadastro(codigo: string | undefined, status: number | undefined): string {
  switch (codigo) {
    case "email_address_invalid":
    case "validation_failed":
      return "Esse e-mail não parece válido. Confira e tente de novo.";
    case "weak_password":
      return "Essa senha é fraca demais. Use pelo menos 8 caracteres, misturando letras e números.";
    case "user_already_exists":
    case "email_exists":
      return "Já existe uma conta com esse e-mail. Toque em Entrar ou em Esqueci minha senha.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
    case "signup_disabled":
      return "Os cadastros estão pausados no momento. Tente mais tarde.";
  }
  if (status === 429) return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
  return "Não foi possível criar a conta agora. Tente de novo em instantes.";
}

export async function sair() {
  const supabase = await createClient();
  // "local": sai só deste aparelho (o padrão desloga todos os aparelhos).
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}

export async function pedirNovaSenha(_: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { erro: "Informe o e-mail da sua conta." };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  // O link do e-mail passa pelo /auth/callback, que cria a sessão e leva para a tela de nova senha.
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?proximo=/conta/nova-senha`,
  });
  if (error?.status === 429) return { erro: "Muitos pedidos seguidos. Espere alguns minutos e tente de novo." };

  // Mesmo se o e-mail não existir, a resposta é a mesma (não revela quem tem conta).
  return { mensagem: "Se esse e-mail tiver conta no Ravenn, enviamos um link para criar uma nova senha." };
}

export async function trocarSenha(_: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const senha = String(formData.get("senha") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  if (senha !== confirmacao) return { erro: "As duas senhas não são iguais." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) {
    if (error.code === "same_password") return { erro: "Escolha uma senha diferente da atual." };
    return { erro: "Não foi possível trocar a senha. Tente novamente." };
  }
  redirect("/conta?senha=ok");
}

const PROVEDORES = { google: "Google", apple: "Apple" } as const;

/** Entrar com Google ou Apple: manda a pessoa para o provedor e volta pelo /auth/callback. */
export async function entrarCom(_: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const provedor = formData.get("provedor");
  if (provedor !== "google" && provedor !== "apple") return { erro: "Opção de login inválida." };
  const nome = PROVEDORES[provedor];

  // Confere se o provedor está ativado no Supabase (senão a pessoa cairia numa tela de erro técnica).
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  try {
    const resposta = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: chave }, cache: "no-store" });
    const config = (await resposta.json()) as { external?: Record<string, boolean> };
    if (!config.external?.[provedor]) {
      return { erro: `O login com ${nome} ainda não foi ativado. Entre com e-mail e senha por enquanto.` };
    }
  } catch {
    return { erro: `Não foi possível falar com o ${nome} agora. Tente de novo.` };
  }

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: provedor,
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) return { erro: `Não foi possível entrar com ${nome}. Tente de novo.` };
  redirect(data.url);
}
