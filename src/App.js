import { useState, useEffect } from "react";
import "./App.css";
import Desafios from "./desafios/Desafios";
import PerfilFamiliar from "./PerfilFamiliar";
import Jugadores from "./Jugadores";
import CuestionarioFamiliar from "./CuestionarioFamiliar";
import CartasFamiliares from "./CartasFamiliares";
import QuienEsQuien from "./quienEsQuien/QuienEsQuien";
import AdministradorJugadores from "./AdministradorJugadores"; // 🛠️ NUEVO PANEL ADMIN

function App() {
  const [pantalla, setPantalla] = useState("menu");
  const [jugadorActivo, setJugadorActivo] = useState(() => {
    const guardado = localStorage.getItem("jugadorActivo");
    return guardado ? JSON.parse(guardado) : null;
  });

  useEffect(() => {
    if (jugadorActivo) {
      localStorage.setItem("jugadorActivo", JSON.stringify(jugadorActivo));
    } else {
      localStorage.removeItem("jugadorActivo");
    }
  }, [jugadorActivo]);

  const manejarSeleccion = (opcion) => {
    setPantalla(opcion);
  };

  // === MENÚ PRINCIPAL ===
  if (pantalla === "menu") {
    return (
      <div className="menu-contenedor">
        <h1>🎉 La Gran Familia 9 🎉</h1>
        <p>Elige un modo de juego o abre tu perfil:</p>

        <div className="menu-cartas">
          <div className="carta" onClick={() => manejarSeleccion("perfil")}>
            <h3>🏡</h3>
            <h4>Perfil Familiar</h4>
          </div>

          <div className="carta" onClick={() => manejarSeleccion("jugadores")}>
            <h3>👨‍👩‍👧‍👦</h3>
            <h4>Jugadores</h4>
          </div>

          <div className="carta" onClick={() => manejarSeleccion("quiz")}>
            <h3>🧠</h3>
            <h4>Quiz Familiar</h4>
          </div>

          <div className="carta" onClick={() => manejarSeleccion("desafios")}>
            <h3>🎯</h3>
            <h4>Mini Desafíos</h4>
          </div>

          <div className="carta" onClick={() => manejarSeleccion("cartas")}>
            <h3>🃏</h3>
            <h4>Cartas Familiares</h4>
          </div>

          <div className="carta" onClick={() => manejarSeleccion("quienesquien")}>
            <h3>🕵️</h3>
            <h4>Quién es Quién</h4>
          </div>

          <div className="carta" onClick={() => manejarSeleccion("arcade")}>
            <h3>🎮</h3>
            <h4>Arcade Familiar</h4>
          </div>

          {/* 🔐 OPCIÓN SECRETA SOLO PARA ADMIN */}
          <div
            className="carta"
            style={{ opacity: 0.4 }}
            onClick={() => manejarSeleccion("admin")}
          >
            <h3>🛠️</h3>
            <h4>Administrador</h4>
          </div>
        </div>
      </div>
    );
  }

  // === PANTALLAS SECUNDARIAS ===

  if (pantalla === "perfil") {
    return (
      <PerfilFamiliar
        volverAlMenu={() => {
          setJugadorActivo(null);
          localStorage.removeItem("jugadorActivo");
          setPantalla("menu");
        }}
      />
    );
  }

  if (pantalla === "jugadores") {
    return (
      <Jugadores
        volverAlMenu={() => {
          setJugadorActivo(null);
          localStorage.removeItem("jugadorActivo");
          setPantalla("menu");
        }}
        setJugadorActivo={setJugadorActivo}
      />
    );
  }

  if (pantalla === "quiz") {
    return (
      <CuestionarioFamiliar
        volverAlMenu={() => {
          setJugadorActivo(null);
          localStorage.removeItem("jugadorActivo");
          setPantalla("menu");
        }}
        jugadorActivo={jugadorActivo}
        setJugadorActivo={setJugadorActivo}
      />
    );
  }

  if (pantalla === "desafios") {
    return (
      <Desafios
        volverAlMenu={() => {
          setJugadorActivo(null);
          localStorage.removeItem("jugadorActivo");
          setPantalla("menu");
        }}
      />
    );
  }

  if (pantalla === "cartas") {
    return (
      <CartasFamiliares
        volverAlMenu={() => {
          setJugadorActivo(null);
          localStorage.removeItem("jugadorActivo");
          setPantalla("menu");
        }}
      />
    );
  }

  if (pantalla === "quienesquien") {
    return (
      <QuienEsQuien
        volverAlMenu={() => {
          setJugadorActivo(null);
          localStorage.removeItem("jugadorActivo");
          setPantalla("menu");
        }}
        jugadorActivo={jugadorActivo}
        setJugadorActivo={setJugadorActivo}
      />
    );
  }

  if (pantalla === "admin") {
    return (
      <AdministradorJugadores
        volverAlMenu={() => {
          setJugadorActivo(null);
          localStorage.removeItem("jugadorActivo");
          setPantalla("menu");
        }}
      />
    );
  }

  // === Fallback ===
  return (
    <div className="contenedor">
      <h1>🎉 La Gran Familia 9 🎉</h1>
      <p>
        Estás en el modo: <strong>{pantalla}</strong>
      </p>
      <button
        onClick={() => {
          setJugadorActivo(null);
          localStorage.removeItem("jugadorActivo");
          setPantalla("menu");
        }}
      >
        ⬅️ Volver al Menú
      </button>
    </div>
  );
}

export default App;
