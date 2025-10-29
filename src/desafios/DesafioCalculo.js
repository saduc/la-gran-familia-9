import { useState, useEffect } from "react";
import "./Desafios.css";
import { registrarResultadoDesafio } from "./registrarDesafio";

export default function DesafioCalculo({ jugadorActivo, volver }) {
  const [operacion, setOperacion] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tiempo, setTiempo] = useState(10);
  const [correctas, setCorrectas] = useState(0);
  const [terminado, setTerminado] = useState(false);

  // Generar operación al iniciar
  useEffect(() => {
    generarOperacion();
  }, []);

  // Contador de tiempo
  useEffect(() => {
    if (tiempo <= 0) {
      setMensaje("⏰ ¡Tiempo agotado!");
      setTerminado(true);
      if (jugadorActivo) registrarResultadoDesafio(jugadorActivo, correctas);
      return;
    }

    if (!terminado) {
      const timer = setTimeout(() => setTiempo((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [tiempo, terminado, jugadorActivo, correctas]); // ✅ Dependencias completas

  // Generar operación matemática aleatoria
  const generarOperacion = () => {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const signo = Math.random() > 0.5 ? "+" : "-";
    setOperacion(`${a} ${signo} ${b}`);
    setTiempo(10);
    setMensaje("");
    setRespuesta("");
    setTerminado(false);
  };

  // Verificar respuesta del jugador
  const verificar = async () => {
    if (terminado) return;

    const [a, signo, b] = operacion.split(" ");
    const numA = parseInt(a);
    const numB = parseInt(b);
    let resultado = 0;

    if (signo === "+") resultado = numA + numB;
    else if (signo === "-") resultado = numA - numB;

    if (parseInt(respuesta) === resultado) {
      setMensaje("✅ ¡Correcto!");
      setCorrectas((prev) => prev + 1);
      await registrarResultadoDesafio(jugadorActivo, 1);
      generarOperacion();
    } else {
      setMensaje(`❌ Incorrecto. Era ${resultado}`);
      setTerminado(true);
      await registrarResultadoDesafio(jugadorActivo, 0);
    }
  };

  return (
    <div className="calculo-contenedor">
      <h3>🧮 Desafío de Cálculo Relámpago</h3>
      <p>Resuelve operaciones antes de que se acabe el tiempo ⏱️</p>

      <p className="operacion">{operacion}</p>

      <input
        type="number"
        value={respuesta}
        onChange={(e) => setRespuesta(e.target.value)}
        placeholder="Tu respuesta"
        disabled={terminado}
      />

      <div className="botones">
        <button onClick={verificar} disabled={terminado}>
          Comprobar
        </button>
        <button onClick={generarOperacion}>🔁 Nueva</button>
      </div>

      <p>⏳ Tiempo restante: {tiempo}s</p>
      <p className="mensaje">{mensaje}</p>

      {correctas > 0 && (
        <p className="puntaje">🏆 Aciertos totales: {correctas}</p>
      )}

      <p className="jugador-info">
        👤 Jugador: <strong>{jugadorActivo?.nombre || "Invitado"}</strong>
      </p>

      <button className="volver-btn" onClick={volver}>
        ⬅️ Volver
      </button>
    </div>
  );
}
