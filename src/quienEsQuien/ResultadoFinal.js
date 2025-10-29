import "./QuienEsQuien.css";

export default function ResultadoFinal({ jugador, puntos, volver }) {
  return (
    <div className="resultado-final">
      <h3>🏁 Resultado Final</h3>
      <p>Jugador: <strong>{jugador.nombre}</strong></p>
      <p>Puntaje ganado: <strong>{puntos}</strong></p>
      <p>🔥 Sigue participando para subir de medalla</p>
      <button onClick={volver}>⬅️ Volver</button>
    </div>
  );
}
