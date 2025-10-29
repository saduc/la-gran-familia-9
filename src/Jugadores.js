// === IMPORTAR MEDALLAS ===
import maderaIMG from "./assets/medallas/madera.jpg";
import bronceIMG from "./assets/medallas/bronce.jpg";
import oroIMG from "./assets/medallas/oro.jpg";
import diamanteIMG from "./assets/medallas/diamante.jpg";

// === IMPORTS NECESARIOS ===
import { useState, useEffect } from "react";
import "./Jugadores.css";
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebase";
import axios from "axios";

// === COMPONENTE PRINCIPAL ===
function Jugadores({ volverAlMenu, setJugadorActivo }) {
  const [jugadores, setJugadores] = useState([]);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoApodo, setNuevoApodo] = useState("");
  const [color, setColor] = useState("#ffcc80");
  const [password, setPassword] = useState("");
  const [archivoFoto, setArchivoFoto] = useState(null);

  const [jugadorActivoLocal, setJugadorActivoLocal] = useState(null);
  const [cargandoFoto, setCargandoFoto] = useState(false);

  // === Escuchar jugadores en tiempo real ===
  useEffect(() => {
    const q = query(collection(db, "jugadores"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setJugadores(data);
      if (jugadorActivoLocal) {
        const actualizado = data.find((j) => j.id === jugadorActivoLocal.id);
        if (actualizado) setJugadorActivoLocal(actualizado);
      }
    });
    return () => unsub();
  }, [jugadorActivoLocal]);

  // === Subir foto a Cloudinary ===
  const subirFotoCloudinary = async (file) => {
    try {
      setCargandoFoto(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "jugadores_preset");
      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dfw2elza3/image/upload",
        formData
      );
      setCargandoFoto(false);
      return res.data.secure_url;
    } catch (err) {
      console.error("Error subiendo imagen:", err);
      setCargandoFoto(false);
      return null;
    }
  };

  // === Agregar jugador con estadísticas ===
  const agregarJugador = async () => {
    if (!nuevoNombre.trim() || !password.trim()) {
      alert("Por favor, completa el nombre y la contraseña");
      return;
    }

    const nuevoRef = doc(collection(db, "jugadores"));
    const base = {
      nombre: nuevoNombre.trim(),
      apodo: (nuevoApodo || "").trim(),
      color,
      puntos: 0,
      password,
      foto: null,
      createdAt: serverTimestamp(),

      // === Estadísticas ===
      partidasQuiz: 0,
      correctasQuiz: 0,
      incorrectasQuiz: 0,
      ultimaVezQuiz: null,

      partidasMemoria: 0,
      aciertosMemoria: 0,
      ultimaVezMemoria: null,

      partidasDesafios: 0,
      aciertosDesafios: 0,
      ultimaVezDesafios: null,

      partidasQuienEsQuien: 0,
      aciertosQuienEsQuien: 0,
      ultimaVezQuienEsQuien: null,

      // === Características extra ===
      caracteristicas: {
        genero: "",
        usaLentes: false,
        tipoCabello: "",
        colorCabello: "",
        edad: 0,
      },
    };

    await setDoc(nuevoRef, base);

    if (archivoFoto) {
      const url = await subirFotoCloudinary(archivoFoto);
      if (url) await updateDoc(nuevoRef, { foto: url });
    }

    setNuevoNombre("");
    setNuevoApodo("");
    setPassword("");
    setArchivoFoto(null);
  };

  // === Ingreso con contraseña ===
  const intentarAcceso = (jugador) => {
    const pass = prompt(`🔒 Ingresa la contraseña de ${jugador.nombre}:`);
    if (pass === jugador.password) {
      setJugadorActivo(jugador);
      setJugadorActivoLocal(jugador);
      localStorage.setItem("jugadorActivo", JSON.stringify(jugador));
    } else {
      alert("Contraseña incorrecta ❌");
    }
  };

  // === Actualizar campo ===
  const actualizarJugador = async (campo, valor) => {
    if (!jugadorActivoLocal) return;
    const ref = doc(db, "jugadores", jugadorActivoLocal.id);
    await updateDoc(ref, { [campo]: valor });
    setJugadorActivoLocal({ ...jugadorActivoLocal, [campo]: valor });
  };

  // === Ajustar puntos ===
  const ajustarPuntos = async (delta) => {
    if (!jugadorActivoLocal) return;
    const nuevos = (jugadorActivoLocal.puntos || 0) + delta;
    if (nuevos < 0) return;
    await actualizarJugador("puntos", nuevos);
  };

  // === Medallas ===
  const getRango = (puntos) => {
    if (puntos < 5) return { imagen: maderaIMG, nombre: "Madera" };
    if (puntos < 15) return { imagen: bronceIMG, nombre: "Bronce" };
    if (puntos < 30) return { imagen: oroIMG, nombre: "Oro" };
    return { imagen: diamanteIMG, nombre: "Diamante" };
  };

  // === Eliminar jugador ===
  const eliminarJugador = async (jugador) => {
    const pass = prompt(
      `🔒 Ingresa la contraseña de ${jugador.nombre} para eliminarlo:`
    );
    if (pass !== jugador.password) return alert("Contraseña incorrecta ❌");
    await deleteDoc(doc(db, "jugadores", jugador.id));
    setJugadorActivo(null);
    setJugadorActivoLocal(null);
  };

  // === Volver a lista ===
  const volverALista = () => {
    setJugadorActivo(null);
    setJugadorActivoLocal(null);
  };

  // === PERFIL ACTIVO ===
  if (jugadorActivoLocal) {
    return (
      <div className="perfil-contenedor">
        <div
          className="perfil-izquierdo"
          style={{ backgroundColor: jugadorActivoLocal.color + "33" }}
        >
          <div className="foto-y-rango">
            <div className="contenedor-foto">
              <img
                src={
                  jugadorActivoLocal.foto || "https://via.placeholder.com/200"
                }
                alt="foto jugador"
                className="foto-jugador-grande"
              />
            </div>

            <div className="rango-medalla">
              <img
                src={getRango(jugadorActivoLocal.puntos).imagen}
                alt={getRango(jugadorActivoLocal.puntos).nombre}
                className="img-medalla"
              />
              <p className="nombre-rango">
                {getRango(jugadorActivoLocal.puntos).nombre}
              </p>
            </div>
          </div>

          <h2 style={{ color: jugadorActivoLocal.color }}>
            👤 {jugadorActivoLocal.nombre}
          </h2>

          <p>
            <strong>Apodo:</strong> {jugadorActivoLocal.apodo || "Sin apodo"}
          </p>
          <p>
            <strong>Puntos:</strong> {jugadorActivoLocal.puntos || 0}
          </p>

          <div className="editar-perfil">
            <label>🏷️ Apodo:</label>
            <input
              type="text"
              value={jugadorActivoLocal.apodo || ""}
              onChange={(e) => actualizarJugador("apodo", e.target.value)}
            />
          </div>

          <div className="editar-perfil">
            <label>🎨 Color:</label>
            <input
              type="color"
              value={jugadorActivoLocal.color}
              onChange={(e) => actualizarJugador("color", e.target.value)}
            />
          </div>

          <div className="editar-perfil">
            <label>🖼️ Nueva foto:</label>
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const url = await subirFotoCloudinary(file);
                if (url) {
                  await actualizarJugador("foto", url);
                }
              }}
            />
            {cargandoFoto && <p>Cargando foto...</p>}
          </div>

          {/* === BOTONES === */}
          <div className="botones-izquierdo">
            <button onClick={() => ajustarPuntos(1)}>+1 punto</button>
            <button onClick={() => ajustarPuntos(-1)}>-1 punto</button>

            <button
              onClick={() => {
                localStorage.setItem(
                  "jugadorActivo",
                  JSON.stringify(jugadorActivoLocal)
                );
                window.location.reload();
              }}
              className="btn-quiz"
            >
              🧠 Ir al Quiz
            </button>

            <button
              onClick={() => {
                localStorage.setItem(
                  "jugadorActivo",
                  JSON.stringify(jugadorActivoLocal)
                );
                window.location.href = "/cartas";
              }}
              className="btn-cartas"
            >
              🃏 Ir al Juego de Cartas
            </button>

            <button
              onClick={() => {
                localStorage.setItem(
                  "jugadorActivo",
                  JSON.stringify(jugadorActivoLocal)
                );
                window.location.href = "/desafios";
              }}
              className="btn-desafios"
            >
              🎯 Ir a Mini Desafíos
            </button>

            <button
              onClick={() => {
                localStorage.setItem(
                  "jugadorActivo",
                  JSON.stringify(jugadorActivoLocal)
                );
                window.location.href = "/quienesquien";
              }}
              className="btn-quien"
            >
              🕵️ Ir a Quién es Quién
            </button>

            <button
              onClick={() => eliminarJugador(jugadorActivoLocal)}
              className="btn-eliminar"
            >
              🗑️ Eliminar
            </button>
            <button onClick={volverALista} className="btn-volver">
              ⬅️ Volver
            </button>
          </div>
        </div>

        {/* === DERECHA === */}
        <div className="perfil-derecho">
          <h3>📊 Estadísticas</h3>
          <table className="tabla-estadisticas">
            <thead>
              <tr>
                <th>Modo</th>
                <th>Partidas</th>
                <th>Correctas</th>
                <th>Incorrectas</th>
                <th>Última vez</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Quiz Familiar</td>
                <td>{jugadorActivoLocal.partidasQuiz || 0}</td>
                <td>{jugadorActivoLocal.correctasQuiz || 0}</td>
                <td>{jugadorActivoLocal.incorrectasQuiz || 0}</td>
                <td>{jugadorActivoLocal.ultimaVezQuiz || "-"}</td>
              </tr>
              <tr>
                <td>Cartas Familiares</td>
                <td>{jugadorActivoLocal.partidasMemoria || 0}</td>
                <td>{jugadorActivoLocal.aciertosMemoria || 0}</td>
                <td>–</td>
                <td>{jugadorActivoLocal.ultimaVezMemoria || "-"}</td>
              </tr>
              <tr>
                <td>Mini Desafíos</td>
                <td>{jugadorActivoLocal.partidasDesafios || 0}</td>
                <td>{jugadorActivoLocal.aciertosDesafios || 0}</td>
                <td>–</td>
                <td>{jugadorActivoLocal.ultimaVezDesafios || "-"}</td>
              </tr>
              <tr>
                <td>Quién es Quién</td>
                <td>{jugadorActivoLocal.partidasQuienEsQuien || 0}</td>
                <td>{jugadorActivoLocal.aciertosQuienEsQuien || 0}</td>
                <td>–</td>
                <td>{jugadorActivoLocal.ultimaVezQuienEsQuien || "-"}</td>
              </tr>
            </tbody>
          </table>

          <h3>🏅 Logros</h3>
          <div className="logros-grid">
            <div className="logro">🥇 Campeón del Quiz</div>
            <div className="logro">🤣 Rey del Meme</div>
            <div className="logro">🍳 Chef del Domingo</div>
            <div className="logro">💬 Charlista Familiar</div>
            {jugadorActivoLocal.aciertosMemoria >= 10 && (
              <div className="logro">🃏 Maestro de las Cartas</div>
            )}
            {jugadorActivoLocal.aciertosDesafios >= 5 && (
              <div className="logro">🎯 Maestro de los Mini Desafíos</div>
            )}
            {jugadorActivoLocal.aciertosQuienEsQuien >= 5 && (
              <div className="logro">🕵️ Maestro del Quién es Quién</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // === LISTA DE JUGADORES ===
  return (
    <div className="jugadores-contenedor">
      <h2>👨‍👩‍👧‍👦 Integrantes de la Familia</h2>

      <div className="form-nuevo">
        <input
          type="text"
          placeholder="Nombre del integrante"
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
        />
        <input
          type="text"
          placeholder="Apodo (opcional)"
          value={nuevoApodo}
          onChange={(e) => setNuevoApodo(e.target.value)}
        />
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setArchivoFoto(e.target.files[0])}
        />
        <button onClick={agregarJugador}>➕ Agregar</button>
        {cargandoFoto && <p>Cargando foto...</p>}
      </div>

      <div className="lista-jugadores">
        {jugadores.length === 0 ? (
          <p>No hay integrantes aún.</p>
        ) : (
          jugadores.map((j) => (
            <div
              key={j.id}
              className="jugador-card-foto"
              style={{
                backgroundImage: `url(${j.foto || "https://via.placeholder.com/200"})`,
                borderColor: j.color,
              }}
              onClick={() => intentarAcceso(j)}
            >
              <div className="overlay">
                <h3 style={{ color: j.color }}>{j.nombre}</h3>
                <p className="apodo">“{j.apodo || "Sin apodo"}”</p>
              </div>
            </div>
          ))
        )}
      </div>

      <button className="volver-btn" onClick={volverAlMenu}>
        ⬅️ Volver al Menú
      </button>
    </div>
  );
}

export default Jugadores;
