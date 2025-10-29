import { useState, useEffect, useCallback } from "react";
import { collection, getDocs, doc, updateDoc, increment, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import "./QuienEsQuien.css";

export default function RetoPistas({ volver, jugadorActivo }) {
  const [secreto, setSecreto] = useState(null);
  const [pistas, setPistas] = useState([]);
  const [indice, setIndice] = useState(0);
  const [mensaje, setMensaje] = useState("");
  const [opciones, setOpciones] = useState([]);

  // ✅ Función que registra resultados (correcto / incorrecto)
  const registrarResultado = async (acierto) => {
    if (!jugadorActivo || !jugadorActivo.id) return;

    try {
      const ref = doc(db, "jugadores", jugadorActivo.id);
      const snap = await getDoc(ref);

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

      if (acierto) data.correctasQuien = increment(1);
      else data.incorrectasQuien = increment(1);

      await updateDoc(ref, data);
      console.log("✅ Resultado registrado correctamente en Firestore");
    } catch (error) {
      console.error("🔥 Error al registrar resultado:", error);
    }
  };

  // ✅ Generar pistas basadas en las características
  const generarPistas = (jugador) => {
    if (!jugador?.caracteristicas) return;
    const c = jugador.caracteristicas;
    const nuevas = [];

    if (c.genero) nuevas.push(`Es de género ${c.genero}.`);
    if (c.usaLentes) nuevas.push("Usa lentes 👓.");
    if (!c.usaLentes) nuevas.push("No usa lentes 👀.");
    if (c.tipoCabello) nuevas.push(`Tiene el cabello ${c.tipoCabello.toLowerCase()}.`);
    if (c.colorCabello) nuevas.push(`Su color de cabello es ${c.colorCabello.toLowerCase()}.`);
    if (c.edad) nuevas.push(`Tiene aproximadamente ${c.edad} años.`);
    if (c.hobby) nuevas.push(`Le gusta ${c.hobby}.`);
    if (c.musicaFavorita) nuevas.push(`Escucha ${c.musicaFavorita}.`);
    if (c.comidaFavorita) nuevas.push(`Su comida favorita es ${c.comidaFavorita}.`);
    if (c.mascota) nuevas.push("Tiene mascota 🐾.");
    if (c.tieneHijos) nuevas.push("Tiene hijos 👶.");
    if (c.amaPlantas) nuevas.push("Ama las plantas 🌿.");

    setPistas(nuevas.sort(() => Math.random() - 0.5));
  };

  // ✅ Elegir jugador secreto aleatorio (con useCallback para evitar warning)
  const elegirSecreto = useCallback(async () => {
    const snap = await getDocs(collection(db, "jugadores"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const filtrados = data.filter((j) => j.caracteristicas);
    if (filtrados.length > 0) {
      const elegido = filtrados[Math.floor(Math.random() * filtrados.length)];
      setSecreto(elegido);
      generarPistas(elegido);
      setOpciones(filtrados.sort(() => Math.random() - 0.5));
    }
  }, []);

  // ✅ Cargar jugadores solo una vez
  useEffect(() => {
    elegirSecreto();
  }, [elegirSecreto]);

  // ✅ Mostrar siguiente pista
  const mostrarSiguientePista = () => {
    if (indice < pistas.length - 1) {
      setIndice(indice + 1);
    } else {
      setMensaje("🧩 Ya viste todas las pistas");
    }
  };

  // ✅ Verificar respuesta del jugador
  const comprobarRespuesta = async (jugador) => {
    if (jugador.id === secreto.id) {
      setMensaje(`✅ ¡Correcto! Era ${secreto.nombre.toUpperCase()}`);
      await registrarResultado(true);
    } else {
      setMensaje(`❌ No, era ${secreto.nombre.toUpperCase()}`);
      await registrarResultado(false);
    }
  };

  if (!secreto) return <p>Cargando jugadores...</p>;

  return (
    <div className="reto-pistas-contenedor">
      <h2>🔍 Modo Adivina con Pistas</h2>

      {jugadorActivo ? (
        <p className="jugando-como">👤 Jugando como: <strong>{jugadorActivo.nombre}</strong></p>
      ) : (
        <p className="jugando-como">🕹️ Jugando como: <strong>Invitado</strong></p>
      )}

      <div className="pista-actual">
        <p>{pistas[indice]}</p>
        <button onClick={mostrarSiguientePista}>➡️ Ver siguiente pista</button>
      </div>

      <h3>¿Quién crees que es?</h3>
      <div className="opciones-jugadores">
        {opciones.map((j) => (
          <div
            key={j.id}
            className="opcion-jugador"
            onClick={() => comprobarRespuesta(j)}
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

      <p className="mensaje">{mensaje}</p>

      <button
        onClick={() => {
          setIndice(0);
          setMensaje("");
          elegirSecreto();
        }}
      >
        🔁 Nuevo Reto
      </button>

      <button onClick={volver}>⬅️ Volver</button>
    </div>
  );
}
