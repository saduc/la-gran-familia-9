import { useState } from "react";

export default function JuegoSieteMedio({ volver }) {
  const baraja = [
    { valor: 1, nombre: "A" },
    { valor: 2 }, { valor: 3 }, { valor: 4 },
    { valor: 5 }, { valor: 6 }, { valor: 7 },
    { valor: 0.5, nombre: "J" },
    { valor: 0.5, nombre: "Q" },
    { valor: 0.5, nombre: "K" },
  ];

  const [mano, setMano] = useState([]);
  const [puntaje, setPuntaje] = useState(0);
  const [mensaje, setMensaje] = useState("");

  const sacarCarta = () => {
    const carta = baraja[Math.floor(Math.random() * baraja.length)];
    const nuevaMano = [...mano, carta];
    const nuevoPuntaje = puntaje + carta.valor;

    if (nuevoPuntaje > 7.5) setMensaje("💥 Te pasaste. Pierdes.");
    else if (nuevoPuntaje === 7.5) setMensaje("🎉 ¡Perfecto! Ganaste.");
    else setMensaje("");

    setMano(nuevaMano);
    setPuntaje(nuevoPuntaje);
  };

  const reiniciar = () => {
    setMano([]);
    setPuntaje(0);
    setMensaje("");
  };

  return (
    <div className="juego-cartas">
      <h3>♥ Siete y Medio</h3>
      <p>Puntaje actual: <strong>{puntaje.toFixed(1)}</strong></p>
      <div className="mesa">
        {mano.map((c, i) => (
          <div key={i} className="carta">
            {c.nombre || c.valor}
          </div>
        ))}
      </div>

      <button onClick={sacarCarta} disabled={mensaje}>🃏 Sacar Carta</button>
      {mensaje && <p>{mensaje}</p>}
      <div className="acciones">
        <button onClick={reiniciar}>🔄 Reiniciar</button>
        <button className="volver" onClick={volver}>⬅️ Volver</button>
      </div>
    </div>
  );
}
