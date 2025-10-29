import { useState, useEffect } from "react";
import "./Desafios.css";
import { registrarResultadoDesafio } from "./registrarDesafio";

export default function DesafioReflejos({ jugadorActivo, volver }) {
  const [color, setColor] = useState("red");
  const [mensaje, setMensaje] = useState("⏳ Espera a que el círculo cambie de color...");
  const [bloqueado, setBloqueado] = useState(true);
  const [inicio, setInicio] = useState(0);
  const [tiempo, setTiempo] = useState(null);
  const [resultadoRegistrado, setResultadoRegistrado] = useState(false);

  useEffect(() => {
    // El color cambia aleatoriamente entre 2 y 5 segundos
    const t = setTimeout(() => {
      setColor("green");
      setMensaje("💥 ¡Haz clic ahora!");
      setBloqueado(false);
      setInicio(performance.now());
    }, 2000 + Math.random() * 3000);

    return () => clearTimeout(t);
  }, []);

  const manejarClick = async () => {
    if (bloqueado) {
      setMensaje("😅 ¡Demasiado pronto! Espera el color verde.");
      setColor("gray");
    } else {
      const fin = performance.now();
      const resultado = (fin - inicio).toFixed(0);
      setTiempo(resultado);
      setColor("blue");
      setBloqueado(true);

      if (!resultadoRegistrado && jugadorActivo) {
        // Registrar partida y acierto
        await registrarResultadoDesafio(jugadorActivo, 1);
        setResultadoRegistrado(true);
      }

      if (resultado < 200) {
        setMensaje(`⚡ Increíble reflejo (${resultado} ms)`);
      } else if (resultado < 400) {
        setMensaje(`🔥 Muy rápido (${resultado} ms)`);
      } else {
        setMensaje(`⏱️ Tu tiempo: ${resultado} ms`);
      }
    }
  };

  return (
    <div className="reflejos-contenedor">
      <h3>⚡ Desafío de Reflejos</h3>
      <p>{mensaje}</p>

      <div
        className="circulo"
        style={{
          backgroundColor: color,
          transition: "background-color 0.2s ease",
        }}
        onClick={manejarClick}
      />

      {tiempo && (
        <p className="resultado">
          🎭 Jugador: <strong>{jugadorActivo?.nombre || "Invitado"}</strong>
        </p>
      )}

      <button className="volver-btn" onClick={volver}>
        ⬅️ Volver
      </button>
    </div>
  );
}
