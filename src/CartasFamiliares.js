import { useState, useEffect } from "react";
import "./CartasFamiliares.css";
import JuegoGuerra from "./cartas/JuegoGuerra";
import JuegoMemoria from "./cartas/JuegoMemoria";
import JuegoSieteMedio from "./cartas/JuegoSieteMedio";

export default function CartasFamiliares({ volverAlMenu }) {
  const [modo, setModo] = useState("menu");
  const [jugador, setJugador] = useState(null);

  // ✅ Leer jugador desde localStorage una sola vez al entrar
  useEffect(() => {
    const jugadorGuardado = JSON.parse(localStorage.getItem("jugadorActivo"));
    if (jugadorGuardado) {
      setJugador(jugadorGuardado);
    } else {
      setJugador(null); // invitado
    }
  }, []);

  // ✅ Cuando el usuario sale del menú de cartas, limpiar el jugador
  const salirYVolverAlMenu = () => {
    // Limpia jugador activo para que no quede guardado
    localStorage.removeItem("jugadorActivo");
    setJugador(null);
    volverAlMenu();
  };

  // 🧩 Menú principal
  if (modo === "menu") {
    return (
      <div className="cartas-familiares">
        <h2>🃏 Cartas Familiares</h2>

        <p>
          🎭 Jugando como:{" "}
          <strong>{jugador ? jugador.nombre || jugador.apodo : "Invitado"}</strong>
        </p>

        <p>Elige un juego para disfrutar en familia:</p>

        <div className="cartas-menu">
          <button onClick={() => setModo("guerra")}>⚔️ Guerra Familiar</button>
          <button onClick={() => setModo("memoria")}>🧠 Memoria</button>
          <button onClick={() => setModo("siete")}>♥ Siete y Medio</button>
        </div>

        <button className="volver" onClick={salirYVolverAlMenu}>
          ⬅️ Volver al Menú
        </button>
      </div>
    );
  }

  // ⚔️ Guerra Familiar
  if (modo === "guerra") {
    return (
      <JuegoGuerra
        jugadorActivo={jugador}
        volver={() => setModo("menu")}
      />
    );
  }

  // 🧠 Memoria Familiar
  if (modo === "memoria") {
    return (
      <JuegoMemoria
        jugadorActivo={jugador}
        volver={() => setModo("menu")}
      />
    );
  }

  // ♥ Siete y Medio
  if (modo === "siete") {
    return (
      <JuegoSieteMedio
        jugadorActivo={jugador}
        volver={() => setModo("menu")}
      />
    );
  }

  return null;
}
