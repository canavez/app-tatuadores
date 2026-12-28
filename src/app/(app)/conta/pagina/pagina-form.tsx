"use client";

import { useActionState, useState } from "react";
import { semLimpar } from "@/lib/formulario";
import { useAvisoDoForm } from "@/components/avisos";
import { limparSlug } from "@/lib/orcamentos";
import { TEMAS } from "@/lib/temas";
import { salvarPagina } from "./actions";

type Props = { slug: string; nome: string; bio: string; aceitando: boolean; tema: string; existe: boolean };

export function PaginaForm({ slug, nome, bio, aceitando, tema, existe }: Props) {
  const [estado, acao, pendente] = useActionState(salvarPagina, undefined);
  useAvisoDoForm(estado);
  const [link, setLink] = useState(slug);

  return (
    <form {...semLimpar(acao)} className="card flex flex-col gap-4">
      <label className="campo">
        Seu link
        <span className="flex items-center rounded-xl border border-border bg-background focus-within:border-accent">
          <span className="pl-3 text-base font-normal text-muted">ravenn.me/</span>
          <input
            name="slug"
            required
            value={link}
            onChange={(e) => setLink(limparSlug(e.target.value))}
            minLength={3}
            maxLength={30}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="seunome"
            className="min-w-0 flex-1 border-0! pl-0.5!"
          />
        </span>
      </label>
      <p className="-mt-2 text-xs text-muted">Letras, números, ponto, hífen ou sublinhado. Ex.: o seu @ do Instagram.</p>

      <label className="campo">
        Nome na página
        <input name="nome" required maxLength={120} defaultValue={nome} placeholder="Ex.: Ana Ravenn Tattoo" />
      </label>

      <label className="campo">
        <span>
          Apresentação <span className="font-normal text-muted">(opcional)</span>
        </span>
        <textarea
          name="bio"
          rows={3}
          maxLength={500}
          defaultValue={bio}
          placeholder="Ex.: Fineline e blackwork · Estúdio em Pinheiros, São Paulo"
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Cores da página</legend>
        <div className="grid grid-cols-3 gap-2">
          {TEMAS.map((t) => (
            <label key={t.id} className="cursor-pointer">
              <input type="radio" name="tema" value={t.id} defaultChecked={t.id === tema} className="peer sr-only" />
              <span className="flex flex-col gap-1.5 rounded-xl border-2 border-transparent p-1 transition peer-checked:border-accent peer-focus-visible:border-accent">
                {/* Miniatura da página: fundo, cartão e botão nas cores da paleta. */}
                <span
                  aria-hidden
                  className="flex aspect-[4/3] flex-col justify-end gap-1 rounded-lg p-2"
                  style={{ background: t.cores.background, border: `1px solid ${t.cores.border}` }}
                >
                  <span className="h-1.5 w-2/3 rounded-full" style={{ background: t.cores.foreground }} />
                  <span className="h-1.5 w-1/2 rounded-full" style={{ background: t.cores.muted }} />
                  <span
                    className="mt-1 flex h-5 items-center justify-center rounded-md"
                    style={{ background: t.cores.surface, border: `1px solid ${t.cores.border}` }}
                  >
                    <span className="h-2.5 w-3/4 rounded" style={{ background: t.cores.accent }} />
                  </span>
                </span>
                <span className="text-center text-xs">{t.nome}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" name="aceitando" defaultChecked={aceitando} className="size-5 accent-[var(--accent)]" />
        Receber pedidos de orçamento
      </label>

      <p className="text-xs text-muted">A foto da página é a mesma da sua Conta.</p>

      {estado?.erro && <p className="aviso-erro">{estado.erro}</p>}
      <button type="submit" className="botao self-end" disabled={pendente}>
        {pendente ? "Salvando..." : existe ? "Salvar" : "Criar minha página"}
      </button>
    </form>
  );
}
