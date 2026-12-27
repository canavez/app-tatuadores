"use client";

import { useState } from "react";
import { FileDown, ImageDown, Share2 } from "lucide-react";

type Tipo = "pdf" | "imagem";

const FUNDO = "#0b0b12";

const DICA_PADRAO =
  'No computador, escolha "Salvar como PDF" como impressora. No celular, o arquivo abre no ' +
  "Compartilhar: dá para salvar em Arquivos, nas Fotos ou mandar no WhatsApp.";

/** No celular (e no app do iPhone) o arquivo vai pelo "Compartilhar" do sistema. */
function podeCompartilhar(arquivo: File) {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [arquivo] }) &&
    window.matchMedia("(pointer: coarse)").matches
  );
}

/** No app do iPhone, window.print() e <a download> não fazem nada; o Compartilhar funciona. */
function celularComCompartilhar() {
  if (typeof window === "undefined") return false;
  const teste = new File([""], "teste.png", { type: "image/png" });
  return podeCompartilhar(teste);
}

async function gerarPng(relatorio: HTMLElement) {
  const { toBlob } = await import("html-to-image");
  const opcoes = { pixelRatio: 2, backgroundColor: FUNDO, cacheBust: true };
  // No Safari/iPhone a primeira geração às vezes sai sem as imagens (logo, fontes):
  // uma passada antes "aquece" e a segunda sai completa.
  if (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent)) {
    await toBlob(relatorio, opcoes).catch(() => null);
  }
  const blob = await toBlob(relatorio, opcoes);
  if (!blob) throw new Error("imagem");
  return blob;
}

/** PDF A4 com a imagem do relatório; se for mais alta que uma folha, continua nas próximas. */
async function gerarPdf(relatorio: HTMLElement) {
  const png = await gerarPng(relatorio);
  const url = URL.createObjectURL(png);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const margem = 12;
    // Tamanho de leitura de um papel (1 px da tela ≈ 0,3 mm), centralizado na folha:
    // esticar a tela do celular até a largura do A4 deixaria tudo enorme.
    const largura = Math.min(210 - margem * 2, (img.width / 2) * 0.3);
    const esquerda = (210 - largura) / 2;
    const alturaPagina = 297;
    const altura = (img.height * largura) / img.width;
    const util = alturaPagina - margem * 2;
    const dados = new Uint8Array(await png.arrayBuffer());
    for (let topo = 0, pagina = 0; topo < altura; topo += util, pagina++) {
      if (pagina > 0) pdf.addPage();
      pdf.setFillColor(FUNDO);
      pdf.rect(0, 0, 210, alturaPagina, "F");
      pdf.addImage(dados, "PNG", esquerda, margem - topo, largura, altura, "relatorio", "FAST");
      // Tampa o que vaza nas margens de cima e de baixo (o pedaço das outras páginas).
      pdf.rect(0, 0, 210, margem, "F");
      pdf.rect(0, alturaPagina - margem, 210, margem, "F");
    }
    return pdf.output("blob");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function baixar(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Computador: "Baixar PDF" abre a impressão do navegador (onde se escolhe "Salvar como PDF")
 * e "Salvar imagem" baixa um PNG.
 * Celular e app do iPhone: os dois geram o arquivo e abrem o Compartilhar do sistema
 * (Salvar em Arquivos, Salvar imagem, WhatsApp...).
 */
export function Exportar({
  nomeArquivo,
  alvo = "relatorio",
  dica = DICA_PADRAO,
}: {
  nomeArquivo: string;
  /** id do elemento da página que vira PDF/imagem. */
  alvo?: string;
  dica?: string;
}) {
  const [gerando, setGerando] = useState<Tipo | null>(null);
  const [erro, setErro] = useState(false);
  // Se o iPhone não deixar abrir o Compartilhar logo depois de gerar (demorou demais
  // desde o toque), o arquivo fica pronto e um novo toque abre o Compartilhar.
  const [pronto, setPronto] = useState<File | null>(null);

  async function compartilhar(arquivo: File) {
    try {
      await navigator.share({ files: [arquivo] });
      setPronto(null);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") {
        setPronto(null); // a pessoa fechou o Compartilhar
      } else if (e instanceof DOMException && e.name === "NotAllowedError") {
        setPronto(arquivo);
      } else {
        throw e;
      }
    }
  }

  async function exportar(tipo: Tipo) {
    const celular = celularComCompartilhar();
    if (tipo === "pdf" && !celular) {
      window.print();
      return;
    }
    const relatorio = document.getElementById(alvo);
    if (!relatorio) return;
    setGerando(tipo);
    setErro(false);
    setPronto(null);
    try {
      const blob = tipo === "pdf" ? await gerarPdf(relatorio) : await gerarPng(relatorio);
      const nome = `${nomeArquivo}.${tipo === "pdf" ? "pdf" : "png"}`;
      const arquivo = new File([blob], nome, { type: tipo === "pdf" ? "application/pdf" : "image/png" });
      if (celular && podeCompartilhar(arquivo)) await compartilhar(arquivo);
      else baixar(blob, nome);
    } catch {
      setErro(true);
    } finally {
      setGerando(null);
    }
  }

  return (
    <div className="flex flex-col gap-2 print:hidden">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => exportar("pdf")} disabled={gerando !== null} className="botao gap-2 py-2.5">
          <FileDown className="size-4" />
          {gerando === "pdf" ? "Gerando..." : "Baixar PDF"}
        </button>
        <button type="button" onClick={() => exportar("imagem")} disabled={gerando !== null} className="botao-secundario gap-2 py-2.5">
          <ImageDown className="size-4" />
          {gerando === "imagem" ? "Gerando..." : "Salvar imagem"}
        </button>
      </div>
      {pronto && (
        <button type="button" onClick={() => compartilhar(pronto).catch(() => setErro(true))} className="botao gap-2 py-2.5">
          <Share2 className="size-4" />
          {pronto.type === "application/pdf" ? "PDF pronto: toque para enviar" : "Imagem pronta: toque para enviar"}
        </button>
      )}
      {erro && <p className="aviso-erro">Não foi possível gerar o arquivo. Tente de novo.</p>}
      <p className="text-xs text-muted">{dica}</p>
    </div>
  );
}
