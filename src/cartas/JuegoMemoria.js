import { useState, useEffect, useMemo, useCallback } from "react";
import "./JuegoCartasVisual.css";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase"; // ✅ ruta corregida

export default function JuegoMemoria({ volver, jugadorActivo }) {
  const [cartas, setCartas] = useState([]);
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [pares, setPares] = useState([]);
  const [turno, setTurno] = useState(1);
  const [puntos, setPuntos] = useState({ 1: 0, 2: 0 });
  const [mostrarTodo, setMostrarTodo] = useState(true);
  const [juegoIniciado, setJuegoIniciado] = useState(false);
  const [dificultad, setDificultad] = useState(null);
  const [jugador2IA, setJugador2IA] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);

  const configDificultad = useMemo(
    () => ({
      facil: { pares: 6, columnas: 4 },
      medio: { pares: 8, columnas: 4 },
      dificil: { pares: 10, columnas: 5 },
    }),
    []
  );

  // 🎲 Generar nuevas cartas
  const generarCartas = () => {
    if (!dificultad) return;
    const baseEmojis = ["🍎", "🍌", "🍇", "🍓", "🍉", "🍒", "🥝", "🥥", "🍍", "🍑"];
    const { pares } = configDificultad[dificultad];
    const seleccion = baseEmojis.slice(0, pares);
    const mezcladas = [...seleccion, ...seleccion]
      .sort(() => Math.random() - 0.5)
      .map((valor, i) => ({ id: i, valor }));

    setCartas(mezcladas);
    setSeleccionadas([]);
    setPares([]);
    setPuntos({ 1: 0, 2: 0 });
    setTurno(1);
    setMostrarTodo(true);
    setJuegoIniciado(true);
    setBloqueado(false);

    setTimeout(() => setMostrarTodo(false), 5000);
  };

  // 🧠 Lógica de selección de cartas
  const elegir = useCallback(
    (carta) => {
      if (mostrarTodo || bloqueado || seleccionadas.includes(carta.id)) return;

      const nuevas = [...seleccionadas, carta.id];
      setSeleccionadas(nuevas);

      if (nuevas.length === 2) {
        setBloqueado(true);
        const [a, b] = nuevas.map((id) => cartas.find((c) => c.id === id));
        const acierto = a.valor === b.valor;

        setTimeout(() => {
          if (acierto) {
            setPares((prev) => [...prev, a.valor]);
            setPuntos((prev) => ({
              ...prev,
              [turno]: prev[turno] + 1,
            }));
          }
          setSeleccionadas([]);
          setBloqueado(false);
          setTurno((prev) => (prev === 1 ? 2 : 1));
        }, 1000);
      }
    },
    [mostrarTodo, seleccionadas, cartas, turno, bloqueado]
  );

  // 🤖 Lógica de la IA
  useEffect(() => {
    if (!jugador2IA || turno !== 2 || mostrarTodo || bloqueado) return;

    const jugarIA = async () => {
      setBloqueado(true);
      const noEncontradas = cartas.filter((c) => !pares.includes(c.valor));
      if (noEncontradas.length < 2) {
        setTurno(1);
        setBloqueado(false);
        return;
      }

      const [c1, c2] = noEncontradas.sort(() => Math.random() - 0.5).slice(0, 2);
      setSeleccionadas([c1.id]);
      await new Promise((r) => setTimeout(r, 800));
      setSeleccionadas([c1.id, c2.id]);
      await new Promise((r) => setTimeout(r, 1000));

      const acierto = c1.valor === c2.valor;
      if (acierto) {
        setPares((prev) => [...prev, c1.valor]);
        setPuntos((prev) => ({
          ...prev,
          2: prev[2] + 1,
        }));
      }

      setSeleccionadas([]);
      await new Promise((r) => setTimeout(r, 400));
      setTurno(1);
      setBloqueado(false);
    };

    jugarIA();
  }, [turno, jugador2IA, mostrarTodo, cartas, pares, bloqueado]);

  // 🏁 Detectar fin del juego
  const totalPares = dificultad ? configDificultad[dificultad].pares : 0;
  const ganado = pares.length === totalPares;

  // 🏆 Actualizar estadísticas del jugador solo si está logueado
  useEffect(() => {
    if (!ganado || !jugadorActivo) return;

    const actualizarEstadisticas = async () => {
      try {
        const ref = doc(db, "jugadores", jugadorActivo.id);

        const partidasPrevias = jugadorActivo.partidasMemoria || 0;
        const aciertosPrevios = jugadorActivo.aciertosMemoria || 0;
        const puntosPrevios = jugadorActivo.puntos || 0;

        let puntosGanados = 0;
        if (puntos[1] > puntos[2]) puntosGanados = 3;
        else if (puntos[1] === puntos[2]) puntosGanados = 1;

        await updateDoc(ref, {
          partidasMemoria: partidasPrevias + 1,
          aciertosMemoria: aciertosPrevios + puntos[1],
          ultimaVezMemoria: new Date().toLocaleString(),
          puntos: puntosPrevios + puntosGanados,
        });
      } catch (error) {
        console.error("Error actualizando estadísticas del jugador:", error);
      }
    };

    actualizarEstadisticas();
  }, [ganado, jugadorActivo, puntos]);

  // 🎮 Interfaz
  if (!juegoIniciado) {
    return (
      <div className="tapete">
        <h3>🧠 Memoria Familiar</h3>
        <p>
          🎭 Jugando como:{" "}
          <strong>{jugadorActivo ? jugadorActivo.nombre || jugadorActivo.apodo : "Invitado (Jugador 1)"}</strong>
        </p>
        <p><strong>Selecciona dificultad:</strong></p>

        <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
          <button onClick={() => setDificultad("facil")}>🟢 Fácil</button>
          <button onClick={() => setDificultad("medio")}>🟠 Medio</button>
          <button onClick={() => setDificultad("dificil")}>🔴 Difícil</button>
        </div>

        <div style={{ marginTop: "15px" }}>
          <label style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            <input
              type="checkbox"
              checked={jugador2IA}
              onChange={(e) => setJugador2IA(e.target.checked)}
            />
            🤖 Jugar contra la máquina
          </label>
        </div>

        <div className="acciones">
          <button onClick={generarCartas}>▶️ Iniciar partida</button>
          <button className="volver" onClick={volver}>⬅️ Volver</button>
        </div>
      </div>
    );
  }

  const columnas = dificultad ? configDificultad[dificultad].columnas : 4;

  return (
    <div className="tapete">
      <h3>🧠 Memoria Familiar</h3>
      <p>
        🎭 Jugando como:{" "}
        <strong>{jugadorActivo ? jugadorActivo.nombre || jugadorActivo.apodo : "Invitado (Jugador 1)"}</strong>
      </p>

      <p className="turno">
        🎯 Turno actual:{" "}
        <strong style={{ color: turno === 1 ? "#4fc3f7" : "#ff7043" }}>
          {turno === 1
            ? (jugadorActivo?.nombre || jugadorActivo?.apodo || "Jugador 1")
            : (jugador2IA ? "🤖 Máquina" : "Jugador 2")}
        </strong>
      </p>

      {jugador2IA && turno === 2 && (
        <p style={{ color: "#ffcc80" }}>🤖 La máquina está pensando...</p>
      )}

      {mostrarTodo && (
        <div className="barra-progreso">
          <div className="progreso"></div>
        </div>
      )}

      <div
        className="memoria-grid"
        style={{ gridTemplateColumns: `repeat(${columnas}, 90px)` }}
      >
        {cartas.map((c) => {
          const volteada =
            mostrarTodo || seleccionadas.includes(c.id) || pares.includes(c.valor);
          return (
            <div
              key={c.id}
              className={`memoria-carta visual ${volteada ? "activa" : ""}`}
              data-value={c.valor}
              onClick={() => !bloqueado && elegir(c)}
            />
          );
        })}
      </div>

      <div className="marcador">
        <p>{jugadorActivo?.apodo || "Jugador 1"}: {puntos[1]} pts</p>
        <p>{jugador2IA ? "🤖 Máquina" : "Jugador 2"}: {puntos[2]} pts</p>
      </div>

      {ganado && (
        <p className="resultado">🎉 ¡Fin de la partida!</p>
      )}

      <div className="acciones">
        <button onClick={generarCartas}>🔁 Reiniciar</button>
        <button className="volver" onClick={volver}>⬅️ Volver</button>
      </div>
    </div>
  );
}
