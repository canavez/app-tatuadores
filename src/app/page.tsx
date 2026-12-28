import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BellRing,
  CalendarDays,
  Check,
  FileSignature,
  Inbox,
  MessageCircle,
  Package,
  Smartphone,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { RodapePublico } from "@/components/rodape-publico";
import { APP_STORE_ID, DIAS_GRATIS, LINK_APP_STORE, precoMensal } from "@/lib/empresa";

export const metadata: Metadata = {
  title: "Ravenn · Agenda, clientes e financeiro para tatuadores",
  description:
    "Organize agenda, clientes, orçamentos, anamnese, termo de consentimento, financeiro e estoque do seu estúdio de tatuagem num app só. Baixe na App Store.",
  // Faixa "Abrir na App Store" do Safari no iPhone.
  itunes: { appId: APP_STORE_ID },
};

/** Selo oficial "Baixar na App Store" (arquivo da Apple, sem alterar). */
function SeloAppStore({ className = "h-12 sm:h-14" }: { className?: string }) {
  return (
    <a
      href={LINK_APP_STORE}
      target="_blank"
      rel="noopener"
      aria-label="Baixar o Ravenn na App Store"
      className="inline-block shrink-0 transition hover:opacity-90 active:scale-[0.97]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG oficial, não precisa de otimização */}
      <img src="/selo-app-store.svg" alt="Baixar na App Store" className={`${className} w-auto`} />
    </a>
  );
}

/** Print do app dentro de uma moldura de iPhone. */
function Celular({
  src,
  alt,
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`shrink-0 rounded-[2.4rem] border border-white/10 bg-[#050508] p-[7px] shadow-[0_30px_80px_-20px_rgba(127,121,185,0.45),0_0_0_1px_rgba(0,0,0,0.6)] ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={750}
        height={1624}
        priority={priority}
        sizes="(min-width: 768px) 300px, 70vw"
        className="h-auto w-full rounded-[2rem]"
      />
    </div>
  );
}

const DESTAQUES: { Icone: LucideIcon; texto: string }[] = [
  { Icone: CalendarDays, texto: "Agenda" },
  { Icone: Inbox, texto: "Orçamentos" },
  { Icone: FileSignature, texto: "Anamnese e termo" },
  { Icone: Wallet, texto: "Financeiro" },
  { Icone: Package, texto: "Estoque" },
  { Icone: BellRing, texto: "Lembretes" },
];

type Bloco = {
  Icone: LucideIcon;
  etiqueta: string;
  titulo: string;
  texto: string;
  itens: string[];
  telas: { src: string; alt: string }[];
};

const BLOCOS: Bloco[] = [
  {
    Icone: Inbox,
    etiqueta: "Orçamentos",
    titulo: "Pedidos de orçamento chegam organizados.",
    texto:
      "Você ganha uma página sua, ravenn.me/seunome, para colocar na bio do Instagram. O cliente manda a ideia, o lugar do corpo e as referências. Você responde no WhatsApp com um toque.",
    itens: ["Nada de ideia perdida no meio do direct", "Fotos de referência junto com o pedido", "Cliente que já veio é reconhecido pelo celular"],
    telas: [
      { src: "/telas/pagina.webp", alt: "Página pública de pedido de orçamento do tatuador" },
      { src: "/telas/orcamentos.webp", alt: "Lista de pedidos de orçamento no Ravenn" },
    ],
  },
  {
    Icone: FileSignature,
    etiqueta: "Clientes",
    titulo: "A ficha completa de cada cliente.",
    texto: "Contato, anamnese, termo de consentimento assinado na tela, fotos das tatuagens e quanto já pagou.",
    itens: ["Sem papel e sem pasta", "Histórico de todas as tatuagens e sessões", "Termo em PDF para guardar ou mandar"],
    telas: [{ src: "/telas/cliente.webp", alt: "Ficha de cliente com tatuagens, fotos e total pago" }],
  },
  {
    Icone: MessageCircle,
    etiqueta: "Lembretes",
    titulo: "Lembrete no WhatsApp sem digitar nada.",
    texto:
      "Um toque e a mensagem de lembrete já sai pronta, com dia e horário. No iPhone, o Ravenn ainda te avisa na véspera e 1 hora antes de cada sessão.",
    itens: [
      "Menos cliente esquecendo o horário",
      "Aviso do que ainda falta: sinal, anamnese, termo",
      "Tela Hoje com a próxima sessão e as pendências",
    ],
    telas: [{ src: "/telas/whatsapp.webp", alt: "Mensagem de lembrete pronta no WhatsApp" }],
  },
  {
    Icone: Wallet,
    etiqueta: "Financeiro",
    titulo: "Saiba quanto sobra no fim do mês.",
    texto: "Sinal, pagamentos, taxa da maquininha, comissão do estúdio e despesas. O lucro aparece sozinho.",
    itens: ["Gráfico semana a semana", "Quanto ainda vai receber", "Relatório do mês em PDF"],
    telas: [{ src: "/telas/financeiro.webp", alt: "Tela Financeiro com lucro do mês e gráfico" }],
  },
  {
    Icone: Package,
    etiqueta: "Estoque",
    titulo: "O material avisa antes de acabar.",
    texto: "Cartuchos, luvas, tintas e filme com aviso de mínimo. E a baixa é automática a cada sessão.",
    itens: ["Nunca mais ficar sem agulha no meio da semana", "Veja num relance o que está acabando"],
    telas: [{ src: "/telas/estoque.webp", alt: "Tela Estoque com itens acabando" }],
  },
];

const PERGUNTAS: { p: string; r: string }[] = [
  {
    p: "Funciona no Android ou no computador?",
    r: "Sim. No iPhone, baixe na App Store. No Android e no computador, use direto pelo navegador em ravenn.me, com a mesma conta e os mesmos dados.",
  },
  {
    p: "Preciso de cartão para testar?",
    r: `Não. São ${DIAS_GRATIS} dias grátis com tudo liberado. Só depois disso você decide se quer assinar.`,
  },
  {
    p: "Posso cancelar quando quiser?",
    r: "Pode. Sem multa e sem fidelidade. Pelo iPhone, cancele nos Ajustes da Apple; pelo site, na tela Assinatura.",
  },
  {
    p: "Meus dados e os dos meus clientes ficam seguros?",
    r: "Ficam guardados em servidor no Brasil, com backup diário, e só você vê. Se quiser sair, apaga a conta e tudo some.",
  },
];

/** Página inicial pública (quem já está logado vai direto para o app — ver proxy). */
export default function Inicio() {
  return (
    <div className="relative flex w-full flex-col overflow-x-clip">
      {/* Brilho violeta no fundo do topo */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-18rem] h-[42rem] w-[70rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(127,121,185,0.35),transparent)]"
      />

      <header className="sticky top-0 z-20 border-b border-white/5 bg-background/70 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" aria-label="Ravenn, início">
            <Image src="/logo.png" alt="Ravenn" width={640} height={203} className="h-7 w-auto" priority />
          </Link>
          <nav className="flex items-center gap-2">
            <a href={LINK_APP_STORE} target="_blank" rel="noopener" className="botao gap-1.5 py-1.5 max-sm:hidden">
              <Smartphone className="size-4" />
              Baixar para iPhone
            </a>
            <Link href="/login" className="botao-secundario py-1.5">
              Entrar
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 pb-16 pt-10 md:gap-32 md:pt-16">
        {/* ---------- Topo ---------- */}
        <section className="grid items-center gap-12 md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col items-start gap-6">
            <a
              href={LINK_APP_STORE}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-lavanda transition hover:bg-accent/20"
            >
              <span className="size-1.5 rounded-full bg-lavanda" />
              Já disponível na App Store
            </a>
            <h1 className="text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
              O estúdio inteiro
              <br />
              <span className="bg-gradient-to-r from-lavanda to-accent bg-clip-text text-transparent">no seu bolso.</span>
            </h1>
            <p className="max-w-lg text-lg text-muted">
              Agenda, clientes, orçamentos, termo assinado, financeiro e estoque. Feito para tatuador, do jeito que o
              tatuador trabalha.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <SeloAppStore />
              <Link href="/login?modo=criar" className="botao-secundario h-12 px-5 text-base sm:h-14">
                Usar no navegador
              </Link>
            </div>
            <p className="text-sm text-muted">
              {DIAS_GRATIS} dias grátis, sem cartão. Android e computador: use pelo navegador.
            </p>
          </div>

          <div className="relative mx-auto flex h-[34rem] w-full max-w-md items-center justify-center sm:h-[38rem]">
            <Celular
              src="/telas/financeiro.webp"
              alt="Tela Financeiro do Ravenn"
              className="absolute left-0 top-[12%] w-[44%] -rotate-[8deg] opacity-80 max-sm:hidden"
            />
            <Celular
              src="/telas/orcamentos.webp"
              alt="Tela Orçamentos do Ravenn"
              className="absolute right-0 top-[12%] w-[44%] rotate-[8deg] opacity-80 max-sm:hidden"
            />
            <Celular
              src="/telas/hoje.webp"
              alt="Tela Hoje do Ravenn"
              priority
              className="relative z-10 w-[62%] sm:w-[54%]"
            />
          </div>
        </section>

        {/* ---------- Faixa de recursos ---------- */}
        <section aria-label="O que tem no Ravenn" className="-mt-8 md:-mt-14">
          <ul className="flex flex-wrap justify-center gap-2">
            {DESTAQUES.map(({ Icone, texto }) => (
              <li
                key={texto}
                className="flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-2 text-sm"
              >
                <Icone className="size-4 text-lavanda" />
                {texto}
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Como funciona ---------- */}
        {BLOCOS.map((b, i) => (
          <section
            key={b.etiqueta}
            aria-labelledby={`bloco-${i}`}
            className="surgir grid items-center gap-10 md:grid-cols-2 md:gap-16"
          >
            <div className={`flex flex-col gap-4 ${i % 2 === 1 ? "md:order-2" : ""}`}>
              <p className="flex items-center gap-2 text-sm font-medium text-lavanda">
                <span className="grid size-8 place-items-center rounded-lg bg-accent/15">
                  <b.Icone className="size-4" />
                </span>
                {b.etiqueta}
              </p>
              <h2 id={`bloco-${i}`} className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                {b.titulo}
              </h2>
              <p className="text-lg text-muted">{b.texto}</p>
              <ul className="flex flex-col gap-2">
                {b.itens.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-lavanda" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative flex items-center justify-center gap-4">
              <div
                aria-hidden
                className="absolute inset-0 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(127,121,185,0.22),transparent)]"
              />
              {b.telas.map((t, j) => (
                <Celular
                  key={t.src}
                  src={t.src}
                  alt={t.alt}
                  className={
                    b.telas.length > 1
                      ? `w-[46%] max-w-[260px] ${j === 0 ? "-rotate-3" : "translate-y-8 rotate-3"}`
                      : "w-[64%] max-w-[300px]"
                  }
                />
              ))}
            </div>
          </section>
        ))}

        {/* ---------- Preço ---------- */}
        <section aria-labelledby="preco" className="surgir flex flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-3">
            <h2 id="preco" className="text-3xl font-bold tracking-tight md:text-4xl">
              Um preço só. Tudo liberado.
            </h2>
            <p className="text-lg text-muted">Teste {DIAS_GRATIS} dias de graça antes de decidir.</p>
          </div>
          <div className="card flex w-full max-w-md flex-col gap-5 border-accent/40 bg-gradient-to-b from-surface-alto/60 to-surface p-7 text-left">
            <div>
              <p className="text-lg font-semibold">Ravenn mensal</p>
              <p className="mt-1">
                <span className="text-5xl font-bold">{precoMensal()}</span>
                <span className="text-muted"> por mês</span>
              </p>
            </div>
            <ul className="flex flex-col gap-2 text-sm">
              {[
                `${DIAS_GRATIS} dias grátis para testar tudo, sem cartão`,
                "Todos os recursos, sem limite de clientes",
                "iPhone, Android e computador com a mesma conta",
                "Cancele quando quiser, sem multa",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-lavanda" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              <SeloAppStore className="h-12" />
              <Link href="/login?modo=criar" className="botao-secundario h-12 px-5 text-base">
                Usar no navegador
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- Dúvidas ---------- */}
        <section aria-labelledby="duvidas" className="surgir mx-auto flex w-full max-w-2xl flex-col gap-6">
          <h2 id="duvidas" className="text-center text-3xl font-bold tracking-tight md:text-4xl">
            Dúvidas
          </h2>
          <div className="flex flex-col gap-3">
            {PERGUNTAS.map(({ p, r }) => (
              <details key={p} className="card group p-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold [&::-webkit-details-marker]:hidden">
                  {p}
                  <span className="text-xl leading-none text-lavanda transition group-open:rotate-45">+</span>
                </summary>
                <p className="px-5 pb-5 text-muted">{r}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- Chamada final ---------- */}
        <section className="surgir relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-surface-alto to-surface px-6 py-14 text-center">
          <div
            aria-hidden
            className="absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(127,121,185,0.4),transparent)]"
          />
          <div className="relative flex flex-col items-center gap-5">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Você tatua. O Ravenn cuida do resto.</h2>
            <p className="text-lg text-muted">{DIAS_GRATIS} dias grátis, sem cartão.</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <SeloAppStore />
              <Link href="/login?modo=criar" className="botao-secundario h-12 px-5 text-base sm:h-14">
                Usar no navegador
              </Link>
            </div>
          </div>
        </section>

        <RodapePublico />
      </main>
    </div>
  );
}
