// Pedido de avaliação da App Store (a janelinha de estrelas da própria Apple).
// Regras, para não incomodar:
// - só no app da loja a partir da versão 1.1 (no site e no app 1.0 não faz nada);
// - só depois de 7 dias desde o primeiro uso e de 5 coisas que deram certo
//   (sessão salva, pagamento registrado, termo assinado, cliente cadastrado);
// - logo depois de uma dessas coisas, nunca ao abrir o app;
// - no máximo uma vez a cada 120 dias (a Apple ainda limita a 3 vezes por ano e
//   decide sozinha se mostra).

const CHAVE = "ravenn:avaliacao";
const DIA_MS = 86_400_000;
const DIAS_DE_USO = 7;
const ACERTOS_MINIMOS = 5;
const INTERVALO_DIAS = 120;

/** Avisos que mostram que o app ajudou (os de excluir não contam). */
const MOMENTOS_BONS = new Set([
  "Sessão salva",
  "Pagamento registrado",
  "Termo assinado",
  "Cliente cadastrado",
  "Cliente salvo",
]);

type Estado = { inicio: number; acertos: number; ultimoPedido?: number };

function ler(agora: number): Estado {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as Estado | null;
    if (salvo && typeof salvo.inicio === "number") return salvo;
  } catch {}
  return { inicio: agora, acertos: 0 };
}

function gravar(estado: Estado) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {}
}

/** Chamado a cada balão de aviso. Conta os momentos bons e, na hora certa, pede a avaliação. */
export async function talvezPedirAvaliacao(aviso: string) {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable("InAppReview")) return;

    const agora = Date.now();
    const estado = ler(agora);
    if (MOMENTOS_BONS.has(aviso)) estado.acertos += 1;
    gravar(estado);

    const usouTempoSuficiente = agora - estado.inicio >= DIAS_DE_USO * DIA_MS;
    const longeDoUltimo = !estado.ultimoPedido || agora - estado.ultimoPedido >= INTERVALO_DIAS * DIA_MS;
    if (!MOMENTOS_BONS.has(aviso) || !usouTempoSuficiente || estado.acertos < ACERTOS_MINIMOS || !longeDoUltimo) {
      return;
    }

    gravar({ ...estado, ultimoPedido: agora });
    // Espera o balão de "salvo" aparecer antes da janela da Apple.
    await new Promise((r) => setTimeout(r, 1500));
    const { InAppReview } = await import("@capacitor-community/in-app-review");
    await InAppReview.requestReview();
  } catch {
    // Se não der para pedir, segue a vida: não é erro para o tatuador.
  }
}
