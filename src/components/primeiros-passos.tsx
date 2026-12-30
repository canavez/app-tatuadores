"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CalendarPlus, Check, ChevronRight, Link2, UserPlus, type LucideIcon } from "lucide-react";

const CHAVE = "ravenn:primeiros-passos"; // "escondido" depois do "Esconder"
const EVENTO = "ravenn:primeiros-passos";

// Lê do celular se a pessoa escondeu o card (no servidor, fica escondido até carregar).
function inscrever(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  return () => window.removeEventListener(EVENTO, avisar);
}
const lerEscondido = () => localStorage.getItem(CHAVE) === "escondido";

type Passo = { feito: boolean; href: string; Icone: LucideIcon; titulo: string; texto: string };

/**
 * Card "Primeiros passos" na tela Hoje de quem acabou de criar a conta: três tarefas
 * curtas que mostram o app funcionando. Some sozinho quando as três estão feitas
 * (ou quando a pessoa toca em "Esconder").
 */
export function PrimeirosPassos({
  temPagina,
  linkSugerido,
  temCliente,
  temSessao,
}: {
  temPagina: boolean;
  /** Como o link da página vai ficar, ex.: "ravenn.me/lara-tattoo". */
  linkSugerido: string;
  temCliente: boolean;
  temSessao: boolean;
}) {
  const escondido = useSyncExternalStore(inscrever, lerEscondido, () => true);

  const passos: Passo[] = [
    {
      feito: temPagina,
      href: "/conta/pagina",
      Icone: Link2,
      titulo: "Crie seu link de orçamento",
      texto: `${linkSugerido} · clientes pedem orçamento com fotos de referência`,
    },
    {
      feito: temCliente,
      href: "/clientes/novo",
      Icone: UserPlus,
      titulo: "Cadastre um cliente",
      texto: "Nome e WhatsApp bastam. O resto dá para completar depois.",
    },
    {
      feito: temSessao,
      href: "/agenda/nova",
      Icone: CalendarPlus,
      titulo: "Marque uma sessão",
      texto: "O Ravenn lembra você e ajuda a cobrar o sinal.",
    },
  ];
  const feitos = passos.filter((p) => p.feito).length;
  if (escondido || feitos === passos.length) return null;

  return (
    <section className="card flex flex-col gap-3 border-accent/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">Primeiros passos</p>
          <p className="text-sm text-muted">Leva uns 3 minutos para deixar o Ravenn pronto.</p>
        </div>
        <span className="shrink-0 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold tabular-nums text-lavanda">
          {feitos} de {passos.length}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-border" aria-hidden>
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${Math.max(feitos / passos.length, 0.06) * 100}%` }}
        />
      </div>

      <ol className="-mx-4 divide-y divide-border border-y border-border">
        {passos.map(({ feito, href, Icone, titulo, texto }) => (
          <li key={href}>
            {feito ? (
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                  <Check className="size-5" strokeWidth={2.6} />
                </span>
                <span className="text-sm text-muted line-through">{titulo}</span>
              </div>
            ) : (
              <Link href={href} className="flex items-center gap-3 px-4 py-3 active:bg-background">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-lavanda">
                  <Icone className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{titulo}</span>
                  <span className="block text-xs text-muted">{texto}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted" />
              </Link>
            )}
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={() => {
          localStorage.setItem(CHAVE, "escondido");
          window.dispatchEvent(new Event(EVENTO));
        }}
        className="self-center text-xs text-muted underline"
      >
        Já sei usar, esconder
      </button>
    </section>
  );
}
