import { useState } from "react";
import "./JuegoCartasVisual.css";

export default function JuegoGuerra({ volver }) {
  const valores = [2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "Q", "K", "A"];
  const palos = ["♥", "♦", "♣", "♠"];
  const baraja = [];

  for (let p of palos) {
    for (let v of valores) {
      baraja.push({ valor: v, palo: p });
    }
  }

  const [carta1, setCarta1] = useState(null);
  const [carta2, setCarta2] = useState(null);
  const [resultado, setResultado] = useState("");
  const [rondas, setRondas] = useState(0);

  const valorNumerico = (v) =>
    typeof v === "number" ? v : v === "J" ? 11 : v === "Q" ? 12 : v === "K" ? 13 : 14;

  const jugar = () => {
    const c1 = baraja[Math.floor(Math.random() * baraja.length)];
    const c2 = baraja[Math.floor(Math.random() * baraja.length)];
    setCarta1(c1);
    setCarta2(c2);
    setRondas(rondas + 1);

    const v1 = valorNumerico(c1.valor);
    const v2 = valorNumerico(c2.valor);

    if (v1 > v2) setResultado("🏆 ¡Jugador 1 gana esta ronda!");
    else if (v2 > v1) setResultado("🏆 ¡Jugador 2 gana esta ronda!");
    else setResultado("🤝 ¡Empate!");
  };

  return (
    <div className="juego-cartas tapete">
      <h3>⚔️ Guerra Familiar</h3>
      <p className="reglas">
        Cada jugador saca una carta. El valor más alto gana la ronda.
      </p>

      <div className="mesa">
        <div className="jugador">
          <h4>Jugador 1</h4>
          <div className="carta visual">
            {carta1 ? `${carta1.valor}${carta1.palo}` : "🂠"}
          </div>
        </div>

        <div className="jugador">
          <h4>Jugador 2</h4>
          <div className="carta visual">
            {carta2 ? `${carta2.valor}${carta2.palo}` : "🂠"}
          </div>
        </div>
      </div>

      <button onClick={jugar}>🃏 Repartir Cartas</button>
      {resultado && <p className="resultado">{resultado}</p>}
      {rondas > 0 && <p className="contador">Rondas jugadas: {rondas}</p>}

      <button className="volver" onClick={volver}>⬅️ Volver</button>
    </div>
  );
}
