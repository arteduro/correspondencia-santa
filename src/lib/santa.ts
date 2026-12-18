import type { CartaInput } from "./types";

type PlantillaSanta = (datos: CartaInput) => string;

const PLANTILLAS: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre}, ¡qué alegría recibir tu carta desde ${ciudad}! ` +
    `Muchas gracias por tomarte el tiempo de escribirme con tanto cariño. ` +
    `Aquí en el Polo Norte los elfos acaban de leer tus palabras junto a la chimenea mientras terminan de envolver los últimos obsequios. ` +
    `Rodolfo ya está probando el brillo de su nariz roja y preparando el trineo para surcar los cielos rumbo a ${ciudad}. ` +
    `Sigue cultivando esa ilusión y disfruta una Navidad llena de paz y magia.`,

  ({ nombre, ciudad }) =>
    `¡Ho, ho, ho! Estimado/a ${nombre} de ${ciudad}: ` +
    `Tu carta llegó volando hasta mi escritorio nevado y quiero agradecerte de corazón por tus hermosas palabras. ` +
    `Mis elfos carpinteros y pasteleros celebraron con chocolate caliente al saber de ti, y ya anotaron tu ciudad en la ruta principal del trineo. ` +
    `Rodolfo lidera la formación con entusiasmo para asegurarse de que la noche de Navidad brille con luz propia en ${ciudad}. ` +
    `¡Te envío un abrazo enorme desde el taller del Polo Norte!`,

  ({ nombre, ciudad }) =>
    `Hola, ${nombre}. ¡Qué emoción saber cómo se vive la Navidad en ${ciudad}! ` +
    `Agradezco muchísimo tu carta; cada línea me recordó por qué esta época del año es tan especial. ` +
    `Mientras te escribo esta postal, los elfos revisan la lista de deseos y lustran los cascabeles del trineo, ` +
    `y Rodolfo practica sus mejores giros entre las estrellas para llegar puntual a ${ciudad}. ` +
    `No dejes nunca de creer en la magia de compartir y sonreír.`,

  ({ nombre, ciudad }) =>
    `Mi querido/a ${nombre} en ${ciudad}: ` +
    `Gracias por enviarme tu carta al Polo Norte; ha iluminado nuestro taller tanto como el árbol de la plaza central. ` +
    `Los elfos ya guardaron tu mensaje en el archivo dorado de la Navidad y están terminando de cargar el trineo con mucha dedicación. ` +
    `Con Rodolfo guiando el camino entre las nubes de invierno, pronto pasaremos sobre ${ciudad} dejando buenos deseos. ` +
    `¡Que tengas unas fiestas inolvidables junto a tus seres queridos!`,

  ({ nombre, ciudad }) =>
    `¡Saludos festivos hasta ${ciudad}, ${nombre}! ` +
    `Te doy las gracias por esta carta tan especial que acaba de llegar a nuestro buzón polar. ` +
    `Los elfos se pusieron sus gorros de fiesta al leerla y me pidieron que te mande un saludo enorme desde la fábrica de sueños. ` +
    `El trineo ya está casi listo y Rodolfo afina el paso para que nada detenga nuestro viaje nocturno hacia ${ciudad}. ` +
    `¡Feliz Navidad y próspero año lleno de alegría!`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus a partir de los datos de la carta.
 *
 * Diseñada como una función pura y aislada para poder reemplazarse fácilmente
 * en el futuro por una llamada a un modelo de IA (LLM).
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const indice = Math.floor(Math.random() * PLANTILLAS.length);
  const plantilla = PLANTILLAS[indice] ?? PLANTILLAS[0];
  return plantilla({ nombre, ciudad, carta });
}
