// fotoStorage.js
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "./firebase";

// Subir foto de jugador
export const subirFotoJugador = async (file, jugadorId) => {
  const storageRef = ref(storage, `jugadores/${jugadorId}/${file.name}`);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { url, path: storageRef.fullPath };
};

// Borrar foto por path
export const borrarFotoPorPath = async (path) => {
  if (!path) return;
  const storageRef = ref(storage, path);
  await deleteObject(storageRef);
};
