import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  dataValida,
  hoje,
  inicioDaSemana,
  linhaDoTempo,
  mesAno,
  nomeDoDia,
  paraInstante,
  partesLocais,
  somarDias,
  type StatusSessao,
} from "@/lib/agenda";
import { Topo } from "@/components/topo";
import { BotaoFlutuante } from "@/components/botao-flutuante";
import { CardSessao } from "@/components/card-sessao";
import {
  GradeDoMes,
  ProvedorDoCalendario,
  SemanaFixa,
  type DiaDoMes,
} from "./calendario";
import { buscarConfiguracoes } from "@/lib/configuracoes";
import { SELECT_SESSAO_COMPLETA, type SessaoCompleta } from "./dados";

// Quantos dias a lista mostra, a partir do dia escolhido.
const DIAS_NA_LISTA = 14;

/** Primeiro dia do mês, `n` meses depois do mês da data ("2026-12-28", 1 → "2027-01-01"). */
function primeiroDoMes(data: string, n = 0): string {
  const d = new Date(`${data.slice(0, 7)}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}

function duracao(minutos: number): string {
  if (minutos < 60) return `${minutos} min`;
  const resto = minutos % 60;
  return `${Math.floor(minutos / 60)} h${resto ? ` ${resto} min` : ""}`;
}

export default async function AgendaPage({
  searchParams,
}: PageProps<"/agenda">) {
  const { dia: diaParam } = await searchParams;
  const diaHoje = hoje();
  const dia = dataValida(diaParam) ? diaParam : diaHoje;

  // Grade do mês do dia escolhido, de segunda a domingo (completa com dias dos meses vizinhos).
  const primeiro = primeiroDoMes(dia);
  const ultimo = somarDias(primeiroDoMes(dia, 1), -1);
  const inicioGrade = inicioDaSemana(primeiro);
  const fimGrade = somarDias(inicioDaSemana(ultimo), 7); // exclusivo
  const fimLista = somarDias(dia, DIAS_NA_LISTA); // exclusivo

  // Sessões completas dos dias da lista, e só horário e status das do mês (para as bolinhas).
  const supabase = await createClient();
  const [{ data, error }, { data: doMes }, config] = await Promise.all([
    supabase
      .from("sessoes")
      .select(SELECT_SESSAO_COMPLETA)
      .gte("inicio", paraInstante(dia, "00:00"))
      .lt("inicio", paraInstante(fimLista, "00:00"))
      .order("inicio"),
    supabase
      .from("sessoes")
      .select("inicio, status")
      .neq("status", "cancelado")
      .gte("inicio", paraInstante(inicioGrade, "00:00"))
      .lt("inicio", paraInstante(fimGrade, "00:00"))
      .order("inicio"),
    buscarConfiguracoes(),
  ]);
  const sessoes = (data ?? []) as unknown as SessaoCompleta[];

  const pontos = new Map<string, StatusSessao[]>();
  for (const s of (doMes ?? []) as { inicio: string; status: StatusSessao }[]) {
    const d = partesLocais(s.inicio).data;
    pontos.set(d, [...(pontos.get(d) ?? []), s.status]);
  }
  const grade: DiaDoMes[] = [];
  for (let d = inicioGrade; d < fimGrade; d = somarDias(d, 1)) {
    grade.push({
      data: d,
      numero: Number(d.slice(8)),
      rotulo: nomeDoDia(d),
      doMes: d.slice(0, 7) === dia.slice(0, 7),
      pontos: pontos.get(d) ?? [],
    });
  }

  // Setas do mês: o mês de hoje abre em hoje; os outros, no dia 1.
  const irParaMes = (n: number) => {
    const alvo = primeiroDoMes(dia, n);
    return alvo.slice(0, 7) === diaHoje.slice(0, 7) ? "/agenda" : `/agenda?dia=${alvo}`;
  };
  const botaoSeta =
    "flex size-9 items-center justify-center rounded-full text-muted transition hover:bg-surface active:scale-90";

  const porDia = new Map<string, SessaoCompleta[]>();
  for (const s of sessoes) {
    const d = partesLocais(s.inicio).data;
    porDia.set(d, [...(porDia.get(d) ?? []), s]);
  }
  const diasDaLista = Array.from({ length: DIAS_NA_LISTA }, (_, i) => somarDias(dia, i));

  return (
    <ProvedorDoCalendario>
      <Topo
        titulo={mesAno(dia).replace(/^./, (c) => c.toUpperCase())}
        acoes={
          <>
            {dia !== diaHoje && (
              <Link href="/agenda" className="botao-secundario mr-1 py-1.5">
                Hoje
              </Link>
            )}
            <Link href={irParaMes(-1)} aria-label="Mês anterior" className={botaoSeta}>
              <ChevronLeft className="size-5" />
            </Link>
            <Link href={irParaMes(1)} aria-label="Próximo mês" className={botaoSeta}>
              <ChevronRight className="size-5" />
            </Link>
          </>
        }
        abaixo={<SemanaFixa dias={grade} dia={dia} hoje={diaHoje} />}
      />

      <GradeDoMes dias={grade} dia={dia} hoje={diaHoje} />

      {error && <p className="aviso-erro mt-4">Erro ao carregar a agenda.</p>}

      {!error &&
        diasDaLista.map((d) => (
          <DiaNaLista
            key={d}
            dia={d}
            diaHoje={diaHoje}
            sessoes={porDia.get(d) ?? []}
            horario={{ inicio: config.hora_inicio, fim: config.hora_fim }}
          />
        ))}

      {!error && (
        <Link
          href={`/agenda?dia=${fimLista}`}
          className="botao-secundario mt-6 w-full gap-2 py-3"
        >
          Ver os próximos dias
          <ChevronRight className="size-4" />
        </Link>
      )}

      <BotaoFlutuante href={`/agenda/nova?data=${dia}`} rotulo="Nova sessão" />
    </ProvedorDoCalendario>
  );
}

/** Um dia da lista: título com o resumo, as sessões e os horários livres entre elas. */
function DiaNaLista({
  dia,
  diaHoje,
  sessoes,
  horario,
}: {
  dia: string;
  diaHoje: string;
  sessoes: SessaoCompleta[];
  horario: { inicio: string; fim: string };
}) {
  const linha = linhaDoTempo(sessoes, dia, horario);
  const canceladas = sessoes.filter((s) => s.status === "cancelado");
  const ativas = sessoes.length - canceladas.length;
  const minutosLivres = linha.reduce((t, i) => (i.tipo === "livre" ? t + i.minutos : t), 0);
  const prefixo = dia === diaHoje ? "Hoje · " : dia === somarDias(diaHoje, 1) ? "Amanhã · " : "";

  return (
    <section aria-labelledby={`dia-${dia}`} className="mt-6 flex flex-col gap-2">
      <h2 id={`dia-${dia}`} className="text-sm font-semibold">
        <span className={`first-letter:uppercase ${dia === diaHoje ? "text-lavanda" : ""}`}>
          {prefixo}
          {nomeDoDia(dia).replace("-feira", "")}
        </span>
        <span className="font-normal text-muted">
          {ativas > 0 && ` · ${ativas} ${ativas === 1 ? "sessão" : "sessões"}`}
          {minutosLivres > 0 && ` · ${duracao(minutosLivres)} livres`}
        </span>
      </h2>

      {linha.length === 0 && canceladas.length === 0 && (
        <p className="px-1 text-sm text-muted">
          {dia < diaHoje ? "Nenhuma sessão neste dia." : "Sem horário livre neste dia."}
        </p>
      )}

      {/* Linha do tempo: sessões com altura pela duração e os horários livres entre elas. */}
      <ul className="flex flex-col gap-2">
        {linha.map((item) =>
          item.tipo === "sessao" ? (
            <li key={item.sessao.id}>
              <CardSessao sessao={item.sessao} minutos={item.minutos} />
            </li>
          ) : (
            <li key={`livre-${item.inicio}`}>
              <Link
                href={`/agenda/nova?data=${dia}&inicio=${item.inicio}&fim=${item.fim}`}
                className="flex items-center gap-3 rounded-2xl border border-dashed border-border px-4 py-3 text-sm text-muted transition hover:border-accent/50 hover:text-foreground active:scale-[0.99]"
              >
                <Plus className="size-4 shrink-0" />
                <span>
                  Livre ·{" "}
                  <span className="tabular-nums">
                    {item.inicio} – {item.fim}
                  </span>
                </span>
              </Link>
            </li>
          ),
        )}
        {canceladas.map((s) => (
          <li key={s.id}>
            <CardSessao sessao={s} />
          </li>
        ))}
      </ul>
    </section>
  );
}
