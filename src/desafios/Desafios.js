import { useState, useEffect } from "react";
import "./Desafios.css";
import DesafioReflejos from "./DesafioReflejos";
import DesafioCalculo from "./DesafioCalculo";
import DesafioFamiliar from "./DesafioFamiliar";

export default function Desafios({ volverAlMenu }) {
  const [modo, setModo] = useState("menu");
  const [jugador, setJugador] = useState(null);

  // ✅ Leer jugador desde localStorage
  useEffect(() => {
    const guardado = JSON.parse(localStorage.getItem("jugadorActivo"));
    if (guardado) setJugador(guardado);
    else setJugador({ nombre: "Invitado" });
  }, []);

  // ✅ Limpiar sesión al volver
  const salirYVolverAlMenu = () => {
    localStorage.removeItem("jugadorActivo");
    setJugador(null);
    volverAlMenu();
  };

  // 🎯 MENÚ PRINCIPAL
  if (modo === "menu") {
    return (
      <div className="desafios-contenedor">
        <h2>🎯 Mini Desafíos</h2>
        <p>Jugando como: <strong>{jugador?.nombre || "Invitado"}</strong></p>

        <div className="desafios-menu">
          <button onClick={() => setModo("reflejos")}>⚡ Reflejos</button>
          <button onClick={() => setModo("calculo")}>🧮 Cálculo Rápido</button>
          <button onClick={() => setModo("familiar")}>😂 Familiar</button>
        </div>

        <button className="volver" onClick={salirYVolverAlMenu}>⬅️ Volver al Menú</button>
      </div>
    );
  }

  // ⚡ Desafío de Reflejos
  if (modo === "reflejos") {
    return <DesafioReflejos jugadorActivo={jugador} volver={() => setModo("menu")} />;
  }

  // 🧮 Desafío de Cálculo
  if (modo === "calculo") {
    return <DesafioCalculo jugadorActivo={jugador} volver={() => setModo("menu")} />;
  }

  // 😂 Desafío Familiar
  if (modo === "familiar") {
    return <DesafioFamiliar jugadorActivo={jugador} volver={() => setModo("menu")} />;
  }

  return null;
}
