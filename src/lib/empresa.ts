// Dados do Ravenn que aparecem nas páginas públicas (início, termos, privacidade, suporte)
// e na tela de assinatura. Mudou o preço? Muda aqui, crie um preço novo no Stripe (STRIPE_PRICE_ID)
// e mantenha igual ao da App Store. O período grátis também fica na 0014.

export const RESPONSAVEL = "Tadeu Canavez de Souza";
export const CONTATO = "tadeucanavezzz@gmail.com";

export const PRECO_MENSAL = 14.9;
export const DIAS_GRATIS = 30;

export const precoMensal = () =>
  PRECO_MENSAL.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: Number.isInteger(PRECO_MENSAL) ? 0 : 2 });

/** Assinatura mensal na App Store (App Store Connect → Assinaturas → ID do produto). */
export const PRODUTO_APPLE = "me.ravenn.app.mensal";

/** Assinatura mensal no Google Play (Play Console → Monetizar → Assinaturas → ID do produto). */
export const PRODUTO_GOOGLE = "me.ravenn.app.mensal";
/** Plano básico mensal dentro da assinatura do Google Play (ID do plano básico). */
export const PLANO_GOOGLE = "mensal";
