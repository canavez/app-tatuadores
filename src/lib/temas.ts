/**
 * Paletas de cor que o tatuador pode escolher para a página pública (ravenn.me/<link>).
 * Cada uma troca as mesmas variáveis de cor do app (globals.css), então a página inteira
 * (fundo, cartão, campos e botão) muda junto. A lista fica fixa aqui, e não em cores livres,
 * para a página continuar legível qualquer que seja a escolha.
 */
export type Tema = {
  id: string;
  nome: string;
  claro: boolean;
  cores: {
    background: string;
    surface: string;
    "surface-alto": string;
    foreground: string;
    muted: string;
    border: string;
    accent: string;
    lavanda: string;
    "accent-foreground": string;
  };
};

export const TEMAS: Tema[] = [
  {
    id: "ravenn",
    nome: "Ravenn",
    claro: false,
    cores: {
      background: "#0b0b12",
      surface: "#15151f",
      "surface-alto": "#24223d",
      foreground: "#eeeef7",
      muted: "#8e8ea8",
      border: "#24243a",
      accent: "#7f79b9",
      lavanda: "#d4d0ea",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "carvao",
    nome: "Preto e branco",
    claro: false,
    cores: {
      background: "#0a0a0a",
      surface: "#161616",
      "surface-alto": "#262626",
      foreground: "#f5f5f5",
      muted: "#9a9a9a",
      border: "#2a2a2a",
      accent: "#f5f5f5",
      lavanda: "#e5e5e5",
      "accent-foreground": "#0a0a0a",
    },
  },
  {
    id: "sangue",
    nome: "Vermelho",
    claro: false,
    cores: {
      background: "#0e0a0a",
      surface: "#191212",
      "surface-alto": "#2b1c1c",
      foreground: "#f4eded",
      muted: "#a69494",
      border: "#2e2121",
      accent: "#c8372d",
      lavanda: "#f0b4ae",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "ouro",
    nome: "Dourado",
    claro: false,
    cores: {
      background: "#0c0b08",
      surface: "#17150f",
      "surface-alto": "#28241a",
      foreground: "#f4efe4",
      muted: "#a69d88",
      border: "#2b271b",
      accent: "#c9a24a",
      lavanda: "#e9d6a6",
      "accent-foreground": "#0c0b08",
    },
  },
  {
    id: "floresta",
    nome: "Verde",
    claro: false,
    cores: {
      background: "#090f0b",
      surface: "#121a15",
      "surface-alto": "#1d2b22",
      foreground: "#ecf3ee",
      muted: "#90a698",
      border: "#1f2d25",
      accent: "#4f9d69",
      lavanda: "#b5dcc1",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "oceano",
    nome: "Azul",
    claro: false,
    cores: {
      background: "#090d14",
      surface: "#121925",
      "surface-alto": "#1c2839",
      foreground: "#ebf1f8",
      muted: "#8d9db2",
      border: "#1e2b3d",
      accent: "#3b82c4",
      lavanda: "#b3d0ee",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "rosa",
    nome: "Rosa",
    claro: false,
    cores: {
      background: "#120b10",
      surface: "#1d131a",
      "surface-alto": "#2f1e2a",
      foreground: "#f7ecf3",
      muted: "#ab93a2",
      border: "#32212d",
      accent: "#d9668f",
      lavanda: "#f2bdd0",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "papel",
    nome: "Claro",
    claro: true,
    cores: {
      background: "#f6f4f0",
      surface: "#ffffff",
      "surface-alto": "#ebe7e0",
      foreground: "#1b1a17",
      muted: "#6b665d",
      border: "#e0dbd2",
      accent: "#1b1a17",
      lavanda: "#1b1a17",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "areia",
    nome: "Areia",
    claro: true,
    cores: {
      background: "#f4ede3",
      surface: "#fffaf3",
      "surface-alto": "#eadfd0",
      foreground: "#2a211a",
      muted: "#75675a",
      border: "#e2d5c3",
      accent: "#a94f2b",
      lavanda: "#7d3a1f",
      "accent-foreground": "#ffffff",
    },
  },
];

export const TEMA_PADRAO = TEMAS[0];

export function acharTema(id: string | null | undefined): Tema {
  return TEMAS.find((t) => t.id === id) ?? TEMA_PADRAO;
}

/** CSS que troca as cores da página inteira (vale também para o fundo atrás da página). */
export function cssDoTema(tema: Tema): string {
  const variaveis = Object.entries(tema.cores)
    .map(([nome, valor]) => `--${nome}:${valor};`)
    .join("");
  const base = `:root{${variaveis}color-scheme:${tema.claro ? "light" : "dark"};}`;
  // O app é sempre escuro (aviso de erro e logo feitos para fundo escuro): no fundo claro, escurece os dois.
  return tema.claro ? `${base}.aviso-erro{color:#b91c1c}.logo-rodape{filter:brightness(0)}` : base;
}
