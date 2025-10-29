import { useState, useEffect } from "react";
import "./PerfilFamiliar.css";

function PerfilFamiliar({ volverAlMenu }) {
  // Cargar perfil guardado si existe
  const [perfil, setPerfil] = useState(() => {
    const guardado = localStorage.getItem("perfilFamiliar");
    return guardado
      ? JSON.parse(guardado)
      : { nombre: "", color: "#ffcc80", puntos: 0 };
  });

  const [nombreTemp, setNombreTemp] = useState(perfil.nombre);

  // Guardar perfil automáticamente cuando cambia
  useEffect(() => {
    localStorage.setItem("perfilFamiliar", JSON.stringify(perfil));
  }, [perfil]);

  const guardarNombre = () => {
    if (nombreTemp.trim() === "") return;
    setPerfil({ ...perfil, nombre: nombreTemp });
  };

  const cambiarColor = (e) => {
    setPerfil({ ...perfil, color: e.target.value });
  };

  const reiniciarPuntos = () => {
    if (window.confirm("¿Reiniciar los puntos?")) {
      setPerfil({ ...perfil, puntos: 0 });
    }
  };

  return (
    <div className="perfil-contenedor" style={{ borderColor: perfil.color }}>
      <h2 style={{ color: perfil.color }}>🏡 Perfil Familiar</h2>

      <label>Nombre de la familia:</label>
      <div className="perfil-nombre">
        <input
          type="text"
          placeholder="Ej: Familia Pérez"
          value={nombreTemp}
          onChange={(e) => setNombreTemp(e.target.value)}
        />
        <button onClick={guardarNombre}>💾 Guardar</button>
      </div>

      <div className="perfil-color">
        <label>Color representativo:</label>
        <input type="color" value={perfil.color} onChange={cambiarColor} />
      </div>

      <div className="perfil-puntos">
        <h3>Puntos acumulados: {perfil.puntos}</h3>
        <button onClick={reiniciarPuntos}>🔄 Reiniciar puntos</button>
      </div>

      <div className="perfil-botones">
        <button onClick={volverAlMenu}>⬅️ Volver al Menú</button>
      </div>
    </div>
  );
}

export default PerfilFamiliar;
