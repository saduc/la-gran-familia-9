import { useState } from "react";
import "./Desafios.css";
import { registrarResultadoDesafio } from "./registrarDesafio";

export default function DesafioFamiliar({ jugadorActivo, volver }) {
  const retos = [
    "Imita a otro miembro de la familia 😜",
    "Haz reír al que está al lado 😂",
    "Cuenta un chiste corto 🤣",
    "Baila 10 segundos 🕺",
    "Haz una cara divertida 🤪",
    "Canta una canción por 5 segundos 🎤",
  ];

  const [reto, setReto] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [completado, setCompletado] = useState(false);

  const nuevoReto = () => {
    const elegido = retos[Math.floor(Math.random() * retos.length)];
    setReto(elegido);
    setMensaje("");
    setCompletado(false);
  };

  const marcarCompletado = async () => {
    if (!reto) return;
    setMensaje("✅ ¡Reto completado!");
    setCompletado(true);
    if (jugadorActivo) {
      await registrarResultadoDesafio(jugadorActivo, 1);
    }
  };

  return (
    <div className="familiar-contenedor">
      <h3>😂 Desafío Familiar</h3>

      <p className="reto-texto">
        {reto || "Presiona el botón para obtener un reto divertido 🎲"}
      </p>

      <div className="botones">
        <button onClick={nuevoReto}>🎲 Nuevo Reto</button>
        {reto && !completado && (
          <button onClick={marcarCompletado}>✅ Reto Completado</button>
        )}
      </div>

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <p className="jugador-info">
        👤 Jugador: <strong>{jugadorActivo?.nombre || "Invitado"}</strong>
      </p>

      <button className="volver-btn" onClick={volver}>
        ⬅️ Volver
      </button>
    </div>
  );
}
