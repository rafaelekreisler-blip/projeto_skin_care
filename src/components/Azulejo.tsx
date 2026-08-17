/**
 * Textura assinatura: azulejo molhado no canto superior direito.
 * Aparece em toda tela do app, sempre como acento secundário — nunca cobrindo
 * o fundo inteiro.
 */
export function Azulejo({ quantidade = 20 }: { quantidade?: number }) {
  return (
    <div className="tile-field" aria-hidden="true">
      {Array.from({ length: quantidade }, (_, i) => (
        <div className="tile" key={i} />
      ))}
    </div>
  );
}
