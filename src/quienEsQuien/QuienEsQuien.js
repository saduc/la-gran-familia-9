import { useState } from "react";
import RetoPistas from "./RetoPistas";
import RetoPreguntas from "./RetoPreguntas";
import RetoDoble from "./RetoDoble";
import "./QuienEsQuien.css";

export default function QuienEsQuien({ volverAlMenu, jugadorActivo }) {
  const [modo, setModo] = useState(null);

  // --- Pantalla inicial ---
  if (!modo) {
    return (
      <div className="quien-contenedor">
        <h2>🕵️ Quién es Quién</h2>

        {jugadorActivo ? (
          <p className="jugador-activo">
            👤 Jugando como: <strong>{jugadorActivo.nombre}</strong>
          </p>
        ) : (
          <p className="jugador-activo invitado">
            ⚪ Modo invitado (no se guardarán puntos)
          </p>
        )}

        <div className="modos-quien">
          <button onClick={() => setModo("pistas")}>🔍 Adivina con Pistas</button>
          <button onClick={() => setModo("preguntas")}>
            ❓ Preguntas Rápidas
          </button>
          <button onClick={() => setModo("doble")}>🎭 Reto Doble (2 jugadores)</button>
        </div>

        <button className="btn-volver" onClick={volverAlMenu}>
          ⬅️ Volver al Menú
        </button>
      </div>
    );
  }

  // --- Submodos ---
  if (modo === "pistas") {
    return (
      <RetoPistas
        volver={() => setModo(null)}
        jugadorActivo={jugadorActivo}
      />
    );
  }

  if (modo === "preguntas") {
    return (
      <RetoPreguntas
        volver={() => setModo(null)}
        jugadorActivo={jugadorActivo}
      />
    );
  }

  if (modo === "doble") {
    return (
      <RetoDoble
        volver={() => setModo(null)}
        jugadorActivo={jugadorActivo}
      />
    );
  }

  return null;
}
