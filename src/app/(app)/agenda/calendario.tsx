"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import type { StatusSessao } from "@/lib/agenda";

export type DiaDoMes = {
  data: string;
  numero: number;
  rotulo: string; // "segunda-feira, 28 de dezembro"
  doMes: boolean; // false para os dias do mês anterior/seguinte que completam a grade
  pontos: StatusSessao[]; // status das sessões do dia, em ordem de horário
};

const NOMES = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];

// Cor da bolinha de cada sessão, a mesma da barrinha do card.
const PONTO: Record<StatusSessao, string> = {
  agendado: "bg-amber-500",
  confirmado: "bg-accent",
  realizado: "bg-green-500",
  faltou: "bg-red-500",
  cancelado: "bg-zinc-400",
};

// Se a semana do dia escolhido já passou para baixo do topo (a pessoa rolou a lista).
const Semana = createContext<{
  fixa: boolean;
  setFixa: (fixa: boolean) => void;
} | null>(null);

export function ProvedorDoCalendario({ children }: { children: ReactNode }) {
  const [fixa, setFixa] = useState(false);
  return <Semana.Provider value={{ fixa, setFixa }}>{children}</Semana.Provider>;
}

function NomesDosDias() {
  return (
    <div className="grid grid-cols-7" aria-hidden>
      {NOMES.map((n) => (
        <span key={n} className="text-center text-[11px] font-medium uppercase tracking-wide text-muted">
          {n}
        </span>
      ))}
    </div>
  );
}

function Dia({ d, dia, hoje }: { d: DiaDoMes; dia: string; hoje: string }) {
  const selecionado = d.data === dia;
  const ehHoje = d.data === hoje;
  const sessoes = d.pontos.length;
  return (
    <Link
      href={`/agenda?dia=${d.data}`}
      prefetch={false}
      aria-label={sessoes ? `${d.rotulo}, ${sessoes} ${sessoes === 1 ? "sessão" : "sessões"}` : d.rotulo}
      aria-current={selecionado ? "date" : undefined}
      className="flex h-12 flex-col items-center gap-1 rounded-2xl pt-0.5 transition active:scale-90"
    >
      <span
        className={`flex size-9 items-center justify-center rounded-full text-base font-semibold tabular-nums transition-colors ${
          selecionado
            ? "bg-accent text-accent-foreground"
            : ehHoje
              ? "text-lavanda ring-[1.5px] ring-inset ring-accent"
              : d.doMes
                ? "hover:bg-surface"
                : "font-normal text-muted hover:bg-surface"
        }`}
      >
        {d.numero}
      </span>
      <span className="flex h-1.5 gap-0.5">
        {d.pontos.slice(0, 3).map((status, i) => (
          <span key={i} className={`size-1.5 rounded-full ${PONTO[status]}`} />
        ))}
      </span>
    </Link>
  );
}

/**
 * O mês inteiro, com uma bolinha por sessão (na cor do status). Quando a lista rola e a
 * semana do dia escolhido passa para baixo do topo, avisa a `SemanaFixa` para aparecer.
 */
export function GradeDoMes({ dias, dia, hoje }: { dias: DiaDoMes[]; dia: string; hoje: string }) {
  const semanaDoDia = useRef<HTMLDivElement>(null);
  const setFixa = useContext(Semana)?.setFixa;
  const semanas = Array.from({ length: dias.length / 7 }, (_, i) => dias.slice(i * 7, i * 7 + 7));

  useEffect(() => {
    const linha = semanaDoDia.current;
    const rolagem = linha?.closest("main");
    const topo = document.querySelector("[data-topo]");
    if (!linha || !rolagem || !topo || !setFixa) return;
    const ver = () =>
      setFixa(linha.getBoundingClientRect().bottom < topo.getBoundingClientRect().bottom + 4);
    ver();
    rolagem.addEventListener("scroll", ver, { passive: true });
    return () => {
      rolagem.removeEventListener("scroll", ver);
      setFixa(false);
    };
  }, [dia, setFixa]);

  return (
    <div className="flex flex-col gap-1">
      <NomesDosDias />
      {semanas.map((semana) => {
        const temDia = semana.some((d) => d.data === dia);
        return (
          <div key={semana[0].data} ref={temDia ? semanaDoDia : undefined} className="grid grid-cols-7">
            {semana.map((d) => (
              <Dia key={d.data} d={d} dia={dia} hoje={hoje} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

/** Só a semana do dia escolhido, colada embaixo do topo enquanto a lista rola (celular). */
export function SemanaFixa({ dias, dia, hoje }: { dias: DiaDoMes[]; dia: string; hoje: string }) {
  const fixa = useContext(Semana)?.fixa;
  if (!fixa) return null;
  const i = dias.findIndex((d) => d.data === dia);
  const semana = dias.slice(i - (i % 7), i - (i % 7) + 7);
  return (
    <div className="semana-fixa absolute inset-x-0 top-full flex flex-col gap-1 border-b border-border bg-background px-4 pb-1 pt-2 md:hidden print:hidden">
      <NomesDosDias />
      <div className="grid grid-cols-7">
        {semana.map((d) => (
          <Dia key={d.data} d={d} dia={dia} hoje={hoje} />
        ))}
      </div>
    </div>
  );
}
