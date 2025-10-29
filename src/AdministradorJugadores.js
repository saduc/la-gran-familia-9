import { useState } from "react";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "./firebase";
import "./AdministradorJugadores.css";

export default function AdministradorJugadores({ volverAlMenu }) {
  const [jugadores, setJugadores] = useState([]);
  const [cargando, setCargando] = useState(false);

  // === Cargar jugadores ===
  const cargarJugadores = async () => {
    setCargando(true);
    const snap = await getDocs(collection(db, "jugadores"));
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setJugadores(data);
    setCargando(false);
  };

  const handleCambio = (id, campo, valor) => {
    setJugadores((prev) =>
      prev.map((j) =>
        j.id === id
          ? {
              ...j,
              caracteristicas: {
                ...j.caracteristicas,
                [campo]: valor,
              },
            }
          : j
      )
    );
  };

  const guardarCambios = async (jugador) => {
    const ref = doc(db, "jugadores", jugador.id);
    await updateDoc(ref, {
      caracteristicas: jugador.caracteristicas,
    });
    alert(`✅ Características de ${jugador.nombre} actualizadas`);
  };

  return (
    <div className="admin-contenedor">
      <h2>🛠️ Panel de Administración</h2>
      <p>Edita las características de los jugadores</p>

      <button className="btn-cargar" onClick={cargarJugadores}>
        🔄 Cargar jugadores
      </button>

      {cargando && <p>Cargando...</p>}

      {jugadores.map((j) => (
        <div key={j.id} className="admin-jugador-card">
          <h3 style={{ color: "#ff9800" }}>{j.nombre.toUpperCase()}</h3>

          <label>🧍‍♂️ Género:</label>
          <select
            value={j.caracteristicas?.genero || ""}
            onChange={(e) => handleCambio(j.id, "genero", e.target.value)}
          >
            <option value="">Seleccionar...</option>
            <option>Masculino</option>
            <option>Femenino</option>
          </select>

          <label>👓 Usa lentes:</label>
          <select
            value={j.caracteristicas?.usaLentes ? "Sí" : "No"}
            onChange={(e) =>
              handleCambio(j.id, "usaLentes", e.target.value === "Sí")
            }
          >
            <option>No</option>
            <option>Sí</option>
          </select>

          <label>💇‍♂️ Tipo de cabello:</label>
          <input
            type="text"
            value={j.caracteristicas?.tipoCabello || ""}
            onChange={(e) => handleCambio(j.id, "tipoCabello", e.target.value)}
          />

          <label>🌈 Color de cabello:</label>
          <input
            type="text"
            value={j.caracteristicas?.colorCabello || ""}
            onChange={(e) => handleCambio(j.id, "colorCabello", e.target.value)}
          />

          {/* NUEVOS CAMPOS */}
          <label>🎭 Hobby:</label>
          <input
            type="text"
            placeholder="Ej: Baila, cocina, juega vóley..."
            value={j.caracteristicas?.hobby || ""}
            onChange={(e) => handleCambio(j.id, "hobby", e.target.value)}
          />

          <label>🐾 ¿Tiene mascota?:</label>
          <select
            value={j.caracteristicas?.mascota ? "Sí" : "No"}
            onChange={(e) =>
              handleCambio(j.id, "mascota", e.target.value === "Sí")
            }
          >
            <option>No</option>
            <option>Sí</option>
          </select>

          <label>🍛 Comida favorita:</label>
          <input
            type="text"
            placeholder="Ej: Salpicón"
            value={j.caracteristicas?.comidaFavorita || ""}
            onChange={(e) =>
              handleCambio(j.id, "comidaFavorita", e.target.value)
            }
          />

          <label>🎵 Música favorita:</label>
          <input
            type="text"
            placeholder="Ej: Cumbia"
            value={j.caracteristicas?.musicaFavorita || ""}
            onChange={(e) =>
              handleCambio(j.id, "musicaFavorita", e.target.value)
            }
          />

          <label>🏋️ Contextura física:</label>
          <input
            type="text"
            placeholder="Ej: Delgado, atlético, robusto..."
            value={j.caracteristicas?.contextura || ""}
            onChange={(e) => handleCambio(j.id, "contextura", e.target.value)}
          />

          <label>📏 Altura aproximada:</label>
          <input
            type="text"
            placeholder="Ej: 1.70m"
            value={j.caracteristicas?.altura || ""}
            onChange={(e) => handleCambio(j.id, "altura", e.target.value)}
          />

          <label>🤣 Apodo gracioso:</label>
          <input
            type="text"
            placeholder="Ej: El dormilón"
            value={j.caracteristicas?.apodoGracioso || ""}
            onChange={(e) =>
              handleCambio(j.id, "apodoGracioso", e.target.value)
            }
          />

          <label>🌿 Ama a las plantas:</label>
          <select
            value={j.caracteristicas?.amaPlantas ? "Sí" : "No"}
            onChange={(e) =>
              handleCambio(j.id, "amaPlantas", e.target.value === "Sí")
            }
          >
            <option>No</option>
            <option>Sí</option>
          </select>

          <label>👶 ¿Tiene hijos?:</label>
          <select
            value={j.caracteristicas?.tieneHijos ? "Sí" : "No"}
            onChange={(e) =>
              handleCambio(j.id, "tieneHijos", e.target.value === "Sí")
            }
          >
            <option>No</option>
            <option>Sí</option>
          </select>

          <button
            className="btn-guardar"
            onClick={() => guardarCambios(j)}
          >
            💾 Guardar cambios
          </button>
        </div>
      ))}

      <button onClick={volverAlMenu} className="btn-volver">
        ⬅️ Volver al Menú
      </button>
    </div>
  );
}
