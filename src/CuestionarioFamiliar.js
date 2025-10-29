import { useMemo, useState, useEffect } from "react";
import "./CuestionarioFamiliar.css";
import { db } from "./firebase";
import { doc, updateDoc } from "firebase/firestore";

export default function CuestionarioFamiliar({ volverAlMenu }) {
  const [jugador, setJugador] = useState(null);

  // ✅ Leer jugador desde localStorage al entrar
  useEffect(() => {
    const guardado = JSON.parse(localStorage.getItem("jugadorActivo"));
    if (guardado) {
      setJugador(guardado);
    } else {
      // Si no hay sesión, modo invitado
      setJugador({ nombre: "Invitado", apodo: "Invitado" });
    }
  }, []);

  // ✅ Salir y limpiar sesión
  const salirYVolverAlMenu = () => {
    localStorage.removeItem("jugadorActivo");
    setJugador(null);
    volverAlMenu();
  };

  const bancoPreguntas = useMemo(
    () => [
      { id: 1, texto: "¿Quién cocina mejor en la familia?", opciones: ["Mamá", "Papá", "Abuelo", "Hermano/a"], respuesta: "Mamá" },
      { id: 2, texto: "¿Quién se levanta más temprano?", opciones: ["Papá", "Mamá", "Hijo mayor", "Hija menor"], respuesta: "Papá" },
      { id: 3, texto: "¿Qué día suelen reunirse?", opciones: ["Viernes", "Sábado", "Domingo", "Miércoles"], respuesta: "Domingo" },
      { id: 4, texto: "¿Quién cuenta más chistes?", opciones: ["Abuelo", "Mamá", "Hermano/a", "Papá"], respuesta: "Abuelo" },
      { id: 5, texto: "¿Comida favorita en familia?", opciones: ["Sopa", "Pizza", "Ensalada", "Tacos"], respuesta: "Pizza" },
      { id: 6, texto: "¿Actividad favorita?", opciones: ["Ver películas", "Salir a pasear", "Jugar juegos", "Cocinar juntos"], respuesta: "Ver películas" },
    ],
    []
  );

  const [disponibles, setDisponibles] = useState(bancoPreguntas.map((p) => p.id));
  const [pregunta, setPregunta] = useState(null);
  const [girando, setGirando] = useState(false);
  const [correctas, setCorrectas] = useState(0);
  const [incorrectas, setIncorrectas] = useState(0);
  const [finalizado, setFinalizado] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // === Girar ruleta ===
  const girarRuleta = () => {
    if (girando || disponibles.length === 0) return;
    setGirando(true);
    setFeedback(null);

    setTimeout(() => {
      const idx = Math.floor(Math.random() * disponibles.length);
      const idElegido = disponibles[idx];
      const p = bancoPreguntas.find((x) => x.id === idElegido);
      setPregunta(p);
      setDisponibles((prev) => prev.filter((id) => id !== idElegido));
      setGirando(false);
    }, 1500);
  };

  // === Responder pregunta ===
  const responder = async (opcion) => {
    if (!pregunta) return;
    const esCorrecta = opcion === pregunta.respuesta;
    setFeedback(esCorrecta ? "correcto" : "incorrecto");

    // Si el jugador es invitado, no actualizamos Firebase
    if (!jugador?.id) {
      if (esCorrecta) setCorrectas((c) => c + 1);
      else setIncorrectas((c) => c + 1);
      setPregunta(null);
      return;
    }

    const ref = doc(db, "jugadores", jugador.id);
    try {
      if (esCorrecta) {
        setCorrectas((c) => c + 1);
        await updateDoc(ref, {
          puntos: (jugador.puntos || 0) + 1,
          correctasQuiz: (jugador.correctasQuiz || 0) + 1,
        });
      } else {
        setIncorrectas((c) => c + 1);
        await updateDoc(ref, {
          incorrectasQuiz: (jugador.incorrectasQuiz || 0) + 1,
        });
      }
    } catch (e) {
      console.error("Error al actualizar Firebase:", e);
    }

    setPregunta(null);
  };

  // === Terminar juego ===
  const terminar = async () => {
    setFinalizado(true);
    if (!jugador?.id) return;

    try {
      const ref = doc(db, "jugadores", jugador.id);
      await updateDoc(ref, {
        partidasQuiz: (jugador.partidasQuiz || 0) + 1,
        ultimaVezQuiz: new Date().toLocaleDateString("es-ES"),
      });
    } catch (e) {
      console.error("No se pudo guardar la partida:", e);
    }
  };

  // === Reiniciar quiz ===
  const reiniciar = () => {
    setDisponibles(bancoPreguntas.map((p) => p.id));
    setPregunta(null);
    setGirando(false);
    setCorrectas(0);
    setIncorrectas(0);
    setFinalizado(false);
    setFeedback(null);
  };

  // === Render principal ===
  return (
    <div className="quiz-contenedor">
      <h2 style={{ color: jugador?.color || "#333" }}>
        🧠 Quiz Familiar — Turno de {jugador?.nombre || "Invitado"}
      </h2>

      {/* 🔹 Mostrar la foto solo si NO es invitado */}
      {jugador?.id && jugador?.foto && (
        <img
          src={jugador.foto}
          alt="foto jugador"
          className="foto-jugador-quiz"
        />
      )}

      {!finalizado ? (
        <>
          <div className={`ruleta ${girando ? "girando" : ""}`}>
            {girando ? "🎡 Girando..." : "🎯 Listo para girar"}
          </div>

          {!pregunta ? (
            <button
              className="girar-btn"
              onClick={girarRuleta}
              disabled={girando || disponibles.length === 0}
            >
              {disponibles.length > 0
                ? "🎲 Girar Ruleta"
                : "✅ Sin preguntas disponibles"}
            </button>
          ) : (
            <>
              <p className="pregunta">{pregunta.texto}</p>
              <div className="opciones">
                {pregunta.opciones.map((op, i) => (
                  <button key={i} onClick={() => responder(op)}>
                    {op}
                  </button>
                ))}
              </div>
            </>
          )}

          <p className="marcador">
            ✅ Correctas: {correctas} &nbsp;|&nbsp; ❌ Incorrectas: {incorrectas}
          </p>

          {feedback === "correcto" && (
            <p className="feedback ok">¡Bien! +1 punto 🎉</p>
          )}
          {feedback === "incorrecto" && (
            <p className="feedback bad">¡Casi! 😅</p>
          )}

          <div className="acciones">
            <button className="finalizar-btn" onClick={terminar}>
              🚩 Terminar
            </button>
            <button onClick={salirYVolverAlMenu}>⬅️ Menú</button>
          </div>
        </>
      ) : (
        <div className="resultado">
          <h3>🎉 ¡Partida terminada!</h3>
          <p>
            Jugador: <strong>{jugador?.nombre || "Invitado"}</strong>
          </p>
          <p>
            ✅ Correctas: {correctas} &nbsp;|&nbsp; ❌ Incorrectas: {incorrectas}
          </p>
          <div className="acciones">
            <button onClick={reiniciar}>🔄 Jugar de nuevo</button>
            <button onClick={salirYVolverAlMenu}>⬅️ Menú</button>
          </div>
        </div>
      )}
    </div>
  );
}
