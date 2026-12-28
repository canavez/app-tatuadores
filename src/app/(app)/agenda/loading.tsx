import { Caixa, CardsEsqueleto, TopoEsqueleto } from "@/components/esqueleto";

export default function Carregando() {
  return (
    <div aria-busy="true" aria-label="Carregando">
      <TopoEsqueleto subtitulo={false} />
      <div className="grid grid-cols-7 gap-x-2 gap-y-3">
        {Array.from({ length: 35 }, (_, i) => (
          <Caixa key={i} className="mx-auto size-9 rounded-full" />
        ))}
      </div>
      <Caixa className="mb-3 mt-6 h-4 w-48 rounded-md" />
      <CardsEsqueleto quantos={3} altura="h-20" />
    </div>
  );
}
