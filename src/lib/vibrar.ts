// Vibração leve do iPhone (só no app da loja a partir da versão 1.1, que traz o plugin
// nativo). No site e no app 1.0 não faz nada.

let disponivel: boolean | null = null;

/** Um "toque" de confirmação, como quando algo é salvo nos apps da Apple. */
export async function vibrarSucesso() {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (disponivel === null) {
      disponivel = Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("Haptics");
    }
    if (!disponivel) return;
    const { Haptics, NotificationType } = await import("@capacitor/haptics");
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    // Sem vibração não é erro: o balão de aviso continua aparecendo.
  }
}
