import cabanasImg from '../assets/cabana.jpg'; // Importas la imagen una sola vez

export const cabanas = [
  {
    id: 1,
    nombre: "Cabaña Diamante",
    precio: 350000,
    imagen: cabanasImg, // Usas la misma variable para todas
    descripcion: "Vista panorámica al embalse con jacuzzi privado."
  },
  {
    id: 2,
    nombre: "Cabaña Esmeralda",
    precio: 280000,
    imagen: cabanasImg, // React repetirá la imagen aquí
    descripcion: "Acogedora y privada, ideal para parejas."
  },
  {
    id: 3,
    nombre: "Cabaña Zafiro",
    precio: 420000,
    imagen: cabanasImg, // Y aquí también
    descripcion: "Diseño minimalista rodeada de naturaleza virgen."
  }
];