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
      background: "#1c1a2e",
      surface: "#262340",
      "surface-alto": "#332f55",
      foreground: "#f1f0fa",
      muted: "#aeabcc",
      border: "#3a3660",
      accent: "#9b94e0",
      lavanda: "#dcd8f5",
      "accent-foreground": "#1c1a2e",
    },
  },
  {
    id: "carvao",
    nome: "Preto e branco",
    claro: false,
    cores: {
      background: "#141414",
      surface: "#1f1f1f",
      "surface-alto": "#2c2c2c",
      foreground: "#f5f5f5",
      muted: "#a3a3a3",
      border: "#333333",
      accent: "#f5f5f5",
      lavanda: "#e5e5e5",
      "accent-foreground": "#141414",
    },
  },
  {
    id: "sangue",
    nome: "Vinho",
    claro: false,
    cores: {
      background: "#3b1418",
      surface: "#4a1c21",
      "surface-alto": "#5c252b",
      foreground: "#fbecec",
      muted: "#dcadaf",
      border: "#652d33",
      accent: "#d43d33",
      lavanda: "#ffc7c0",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "ouro",
    nome: "Dourado",
    claro: false,
    cores: {
      background: "#2e2416",
      surface: "#3a2e1c",
      "surface-alto": "#4a3b25",
      foreground: "#fbf3e2",
      muted: "#d1bd99",
      border: "#574730",
      accent: "#e3b55a",
      lavanda: "#f3d9a0",
      "accent-foreground": "#2e2416",
    },
  },
  {
    id: "floresta",
    nome: "Verde",
    claro: false,
    cores: {
      background: "#15322a",
      surface: "#1c4035",
      "surface-alto": "#245043",
      foreground: "#eef8f3",
      muted: "#a8cfbf",
      border: "#2d5e4e",
      accent: "#5fd39a",
      lavanda: "#bff0d6",
      "accent-foreground": "#0f2a20",
    },
  },
  {
    id: "oceano",
    nome: "Azul",
    claro: false,
    cores: {
      background: "#142a4a",
      surface: "#1b365c",
      "surface-alto": "#24446f",
      foreground: "#eef4fc",
      muted: "#abc3e2",
      border: "#2e5181",
      accent: "#5aa9ff",
      lavanda: "#c4defc",
      "accent-foreground": "#0d2240",
    },
  },
  {
    id: "rosa",
    nome: "Rosa",
    claro: false,
    cores: {
      background: "#3a1631",
      surface: "#4a1e3f",
      "surface-alto": "#5b284e",
      foreground: "#fdeef7",
      muted: "#e3afcc",
      border: "#673258",
      accent: "#ff7eb6",
      lavanda: "#ffd0e6",
      "accent-foreground": "#3a1631",
    },
  },
  {
    id: "turquesa",
    nome: "Turquesa",
    claro: false,
    cores: {
      background: "#0f3338",
      surface: "#154047",
      "surface-alto": "#1c5058",
      foreground: "#eaf8f8",
      muted: "#a3d0d0",
      border: "#235b63",
      accent: "#3fd0c9",
      lavanda: "#b5efeb",
      "accent-foreground": "#0b2a2e",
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
  {
    id: "lilas",
    nome: "Lilás",
    claro: true,
    cores: {
      background: "#efedfb",
      surface: "#ffffff",
      "surface-alto": "#e2def7",
      foreground: "#221e3d",
      muted: "#686388",
      border: "#dcd7f2",
      accent: "#6c63c9",
      lavanda: "#4a429e",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "algodao",
    nome: "Rosa claro",
    claro: true,
    cores: {
      background: "#fbecf2",
      surface: "#ffffff",
      "surface-alto": "#f5d9e5",
      foreground: "#3a1530",
      muted: "#85596f",
      border: "#f0d2de",
      accent: "#c93d74",
      lavanda: "#a8305e",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "menta",
    nome: "Menta",
    claro: true,
    cores: {
      background: "#e6f4ed",
      surface: "#ffffff",
      "surface-alto": "#d3eadf",
      foreground: "#12302a",
      muted: "#577568",
      border: "#cbe3d6",
      accent: "#1d8456",
      lavanda: "#176a47",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "ceu",
    nome: "Céu",
    claro: true,
    cores: {
      background: "#e9f2fc",
      surface: "#ffffff",
      "surface-alto": "#d6e6f8",
      foreground: "#102440",
      muted: "#566c8c",
      border: "#d0e0f3",
      accent: "#2a74d4",
      lavanda: "#1d5bb0",
      "accent-foreground": "#ffffff",
    },
  },
  {
    id: "pessego",
    nome: "Pêssego",
    claro: true,
    cores: {
      background: "#fcefe5",
      surface: "#ffffff",
      "surface-alto": "#f6ddca",
      foreground: "#3a2216",
      muted: "#835f4c",
      border: "#f1d6c3",
      accent: "#c4561f",
      lavanda: "#9c4316",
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
