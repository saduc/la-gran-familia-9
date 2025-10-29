import { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  increment,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import "./QuienEsQuien.css";

export default function RetoPreguntas({ volver, jugadorActivo }) {
  const [jugadores, setJugadores] = useState([]);
  const [secreto, setSecreto] = useState(null);
  const [resultado, setResultado] = useState("");
  const [preguntaActiva, setPreguntaActiva] = useState("");
  const [bloqueado, setBloqueado] = useState(false);

  // ✅ Cargar jugadores desde Firestore
  useEffect(() => {
    const cargar = async () => {
      const snap = await getDocs(collection(db, "jugadores"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const filtrados = data.filter((j) => j.caracteristicas);
      setJugadores(filtrados);
      if (filtrados.length > 0) {
        setSecreto(filtrados[Math.floor(Math.random() * filtrados.length)]);
      }
    };
    cargar();
  }, []);

  // ✅ Registrar resultado en Firestore (acierto o fallo)
  const registrarResultado = async (acierto) => {
    if (!jugadorActivo || !jugadorActivo.id) return;

    try {
      const ref = doc(db, "jugadores", jugadorActivo.id);
      const snap = await getDoc(ref);

      // 🔧 Si el documento no existe o está incompleto, inicializarlo
      if (!snap.exists()) {
        await setDoc(ref, {
          partidasQuien: 0,
          correctasQuien: 0,
          incorrectasQuien: 0,
        });
      }

      const data = {
        partidasQuien: increment(1),
        ultimaVezQuien: new Date().toLocaleString(),
      };

      if (acierto) {
        data.correctasQuien = increment(1);
      } else {
        data.incorrectasQuien = increment(1);
      }

      await updateDoc(ref, data);
      console.log("✅ Resultado registrado correctamente en Firestore.");
    } catch (error) {
      console.error("🔥 Error al registrar resultado:", error);
    }
  };

  // ✅ Banco de preguntas
  const preguntas = [
    { texto: "¿Es hombre?", campo: "genero", valor: "Masculino" },
    { texto: "¿Es mujer?", campo: "genero", valor: "Femenino" },
    { texto: "¿Usa lentes?", campo: "usaLentes", valor: true },
    { texto: "¿Tiene mascota?", campo: "mascota", valor: true },
    { texto: "¿Tiene hijos?", campo: "tieneHijos", valor: true },
    { texto: "¿Ama las plantas?", campo: "amaPlantas", valor: true },
    { texto: "¿Le gusta la cumbia?", campo: "musicaFavorita", valor: "cumbia" },
    { texto: "¿Le gusta cocinar?", campo: "hobby", valor: "cocina" },
    { texto: "¿Le gusta bailar?", campo: "hobby", valor: "baila" },
    { texto: "¿Le gusta el salpicón?", campo: "comidaFavorita", valor: "salpicon" },
    { texto: "¿Su contextura es delgada?", campo: "contextura", valor: "delgado" },
    { texto: "¿Es alto?", campo: "altura", valor: "1.70" },
  ];

  const hacerPregunta = (p) => {
    if (!secreto || !secreto.caracteristicas) return;
    setPreguntaActiva(p.texto);
    const val = secreto.caracteristicas[p.campo];

    const respuesta =
      typeof val === "string"
        ? val.toLowerCase().includes(p.valor.toLowerCase())
        : val === p.valor;

    setResultado(respuesta ? "✅ Sí" : "❌ No");
  };

  // ✅ Cuando el jugador selecciona una respuesta
  const elegirJugador = async (jugadorSeleccionado) => {
    if (bloqueado || !secreto) return;
    setBloqueado(true);

    if (jugadorSeleccionado.id === secreto.id) {
      setResultado(`🎉 ¡Correcto! Era ${secreto.nombre}`);
      await registrarResultado(true); // Correcto
    } else {
      setResultado(`❌ No, era ${secreto.nombre}`);
      await registrarResultado(false); // Incorrecto
    }
  };

  if (!secreto) return <p>Cargando jugadores...</p>;

  return (
    <div className="preguntas-contenedor">
      <h2>❓ Modo Preguntas Rápidas</h2>

      {jugadorActivo ? (
        <p className="jugando-como">
          👤 Jugando como: <strong>{jugadorActivo.nombre}</strong>
        </p>
      ) : (
        <p className="jugando-como">
          🕹️ Jugando como: <strong>Invitado</strong>
        </p>
      )}

      <div className="preguntas-botones">
        {preguntas.map((p, i) => (
          <button key={i} className="btn-pregunta" onClick={() => hacerPregunta(p)}>
            {p.texto}
          </button>
        ))}
      </div>

      <p className="pregunta-activa">
        {preguntaActiva && `👉 ${preguntaActiva}`}
      </p>
      <p className="resultado">{resultado}</p>

      <h3>Selecciona quién crees que es:</h3>
      <div className="opciones-jugadores">
        {jugadores.map((j) => (
          <div
            key={j.id}
            className="opcion-jugador"
            onClick={() => elegirJugador(j)}
            style={{
              border:
                resultado.includes(j.nombre) && j.id === secreto.id
                  ? "3px solid #4caf50"
                  : "2px solid #ccc",
            }}
          >
            <img
              src={j.foto || "https://via.placeholder.com/100"}
              alt={j.nombre}
              className="foto-jugador-opcion"
            />
            <p>{j.nombre}</p>
          </div>
        ))}
      </div>

      <p className="mensaje">{resultado}</p>

      <button
        onClick={() => {
          setBloqueado(false);
          setResultado("");
          setPreguntaActiva("");
          setSecreto(jugadores[Math.floor(Math.random() * jugadores.length)]);
        }}
        className="btn-reiniciar"
      >
        🔁 Nuevo Intento
      </button>

      <button onClick={volver} className="btn-volver">
        ⬅️ Volver
      </button>
    </div>
  );
}
