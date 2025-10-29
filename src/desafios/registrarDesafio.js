import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

// 🏆 Registra resultados de los mini desafíos
export const registrarResultadoDesafio = async (jugador, acierto = 0) => {
  if (!jugador || !jugador.id) return;

  try {
    const ref = doc(db, "jugadores", jugador.id);

    const partidasPrevias = jugador.partidasDesafios || 0;
    const aciertosPrevios = jugador.aciertosDesafios || 0;
    const puntosPrevios = jugador.puntos || 0;

    // ✅ Gana puntos por cada acierto
    let puntosGanados = 0;
    if (acierto > 0) {
      puntosGanados = 2; // +2 puntos por desafío completado
    } else {
      puntosGanados = -1; // -1 punto si falla o no completa
    }

    await updateDoc(ref, {
      partidasDesafios: partidasPrevias + 1,
      aciertosDesafios: aciertosPrevios + (acierto > 0 ? 1 : 0),
      ultimaVezDesafios: new Date().toLocaleString(),
      puntos: Math.max(0, puntosPrevios + puntosGanados), // evita negativos
    });
  } catch (error) {
    console.error("❌ Error registrando resultado de desafío:", error);
  }
};
