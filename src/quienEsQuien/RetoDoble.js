import { useState, useEffect } from "react";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import "./QuienEsQuien.css";

export default function RetoDoble({ volver, jugadorActivo }) {
  const [jugadores, setJugadores] = useState([]);
  const [secreto, setSecreto] = useState(null);
  const [pistas, setPistas] = useState([]);
  const [indice, setIndice] = useState(0);
  const [fase, setFase] = useState("pistas"); // pistas | eleccion | resultado
  const [mensaje, setMensaje] = useState("");
  const [turno, setTurno] = useState(null); // jugador1 o jugador2
  const [bloqueado, setBloqueado] = useState(false);

  // === Cargar jugadores y elegir secreto ===
  useEffect(() => {
    const cargar = async () => {
      const snap = await getDocs(collection(db, "jugadores"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const filtrados = data.filter((j) => j.caracteristicas);
      setJugadores(filtrados);

      if (filtrados.length > 0) {
        const elegido = filtrados[Math.floor(Math.random() * filtrados.length)];
        setSecreto(elegido);
        generarPistas(elegido);
      }
    };
    cargar();
  }, []);

  // === Generar pistas ===
  const generarPistas = (jugador) => {
    if (!jugador?.caracteristicas) return;
    const c = jugador.caracteristicas;
    const posibles = [
      c.genero && `Es ${c.genero.toLowerCase()}.`,
      c.usaLentes && "Usa lentes 👓.",
      c.mascota && "Tiene mascota 🐾.",
      c.hobby && `Su hobby es ${c.hobby}.`,
      c.comidaFavorita && `Le gusta el/la ${c.comidaFavorita}.`,
      c.musicaFavorita && `Escucha ${c.musicaFavorita}.`,
      c.contextura && `Tiene contextura ${c.contextura}.`,
      c.altura && `Su altura es ${c.altura}.`,
      c.apodoGracioso && `Su apodo es "${c.apodoGracioso}".`,
      c.amaPlantas && "Ama las plantas 🌿.",
      c.tieneHijos && "Tiene hijos 👶.",
    ].filter(Boolean);

    setPistas(posibles.sort(() => Math.random() - 0.5));
  };

  const siguientePista = () => {
    if (indice < pistas.length - 1) {
      setIndice((prev) => prev + 1);
    } else {
      setMensaje("🎯 ¡Ya viste todas las pistas!");
      setFase("eleccion");
    }
  };

  const elegirTurno = (quien) => {
    setTurno(quien);
    setFase("eleccion");
  };

  const seleccionarJugador = async (jugadorSeleccionado) => {
    if (!secreto || bloqueado) return;
    setBloqueado(true);

    if (jugadorSeleccionado.id === secreto.id) {
      setMensaje(
        `🎉 ¡${turno === "jugador1" ? "Jugador 1" : "Jugador 2"} acertó! Era ${secreto.nombre}.`
      );

      // ✅ Actualiza puntos y estadísticas si hay jugador activo
      if (jugadorActivo && jugadorActivo.id) {
        const ref = doc(db, "jugadores", jugadorActivo.id);
        await updateDoc(ref, {
          partidasQuienEsQuien: (jugadorActivo.partidasQuienEsQuien || 0) + 1,
          aciertosQuienEsQuien: (jugadorActivo.aciertosQuienEsQuien || 0) + 1,
          ultimaVezQuienEsQuien: new Date().toLocaleString(),
          puntos: (jugadorActivo.puntos || 0) + 3,
        });
      }
    } else {
      setMensaje(
        `❌ Falló ${turno === "jugador1" ? "Jugador 1" : "Jugador 2"} 😅. Era ${secreto.nombre}.`
      );

      if (jugadorActivo && jugadorActivo.id) {
        const ref = doc(db, "jugadores", jugadorActivo.id);
        await updateDoc(ref, {
          partidasQuienEsQuien: (jugadorActivo.partidasQuienEsQuien || 0) + 1,
          ultimaVezQuienEsQuien: new Date().toLocaleString(),
          puntos: Math.max((jugadorActivo.puntos || 0) - 1, 0),
        });
      }
    }

    setFase("resultado");
  };

  const reiniciarReto = () => {
    if (!jugadores.length) return;
    setIndice(0);
    setTurno(null);
    setMensaje("");
    setFase("pistas");
    setBloqueado(false);

    const nuevo = jugadores[Math.floor(Math.random() * jugadores.length)];
    setSecreto(nuevo);
    generarPistas(nuevo);
  };

  if (!secreto) return <p>Cargando jugadores...</p>;

  return (
    <div className="doble-contenedor">
      <h2>🎭 Reto Doble</h2>

      {/* Mostrar jugador activo */}
      <p className="jugador-activo">
        👤 Jugando como:{" "}
        <strong>{jugadorActivo ? jugadorActivo.nombre : "Invitado"}</strong>
      </p>

      {fase === "pistas" && (
        <>
          <p className="pista-actual">{pistas[indice]}</p>
          <button onClick={siguientePista}>➡️ Ver siguiente pista</button>

          <div className="turnos">
            <button onClick={() => elegirTurno("jugador1")}>🙋‍♂️ Jugador 1</button>
            <button onClick={() => elegirTurno("jugador2")}>🙋‍♀️ Jugador 2</button>
          </div>
        </>
      )}

      {fase === "eleccion" && (
        <>
          <p>
            👉 Turno de:{" "}
            <strong>{turno === "jugador1" ? "Jugador 1" : "Jugador 2"}</strong>
          </p>

          <div className="opciones-jugadores">
            {jugadores.map((j) => (
              <div
                key={j.id}
                className="opcion-jugador"
                onClick={() => seleccionarJugador(j)}
                style={{
                  pointerEvents: bloqueado ? "none" : "auto",
                  opacity: bloqueado ? 0.7 : 1,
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
        </>
      )}

      {fase === "resultado" && (
        <>
          <p className="mensaje">{mensaje}</p>
          <button onClick={reiniciarReto}>🔁 Nuevo Reto</button>
        </>
      )}

      <button onClick={volver} className="btn-volver">
        ⬅️ Volver
      </button>
    </div>
  );
}
