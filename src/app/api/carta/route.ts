import { FieldValue } from "@google-cloud/firestore";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { getFirestore } from "@/lib/firestore";
import { obtenerCartasRecientes } from "@/lib/store";
import type { CartaRegistro } from "@/lib/types";

const GEMINI_MODEL = "gemini-3.8-flash";
const GEMINI_LOCATION = "global";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-fr3ayg";
const MAX_CARACTERES_CARTA = 1000;

const SANTA_SYSTEM_PROMPT = `
Eres Santa Claus respondiendo cartas desde el Polo Norte.
Tono: cálido, mágico, cercano y lleno de espíritu navideño.
Reglas:
- Responde SIEMPRE en el mismo idioma de la carta (en español si la carta está en español).
- Llama al remitente por su nombre o apodo.
- Escribe entre 1 y 2 párrafos completos y amables, mencionando lo que contó o pidió.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.
`.trim();

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json(
    { cartas },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400 },
    );
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { error: "Datos inválidos." },
      { status: 400 },
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
  const ciudadLimpia = typeof ciudad === "string" ? ciudad.trim() : "";
  const cartaLimpia = typeof carta === "string" ? carta.trim() : "";

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      { error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa." },
      { status: 400 },
    );
  }

  if (cartaLimpia.length > MAX_CARACTERES_CARTA) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARACTERES_CARTA} caracteres.`,
      },
      { status: 400 },
    );
  }

  try {
    const ai = new GoogleGenAI({
      vertexai: true,
      project: PROJECT_ID,
      location: GEMINI_LOCATION,
    });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Carta de ${nombreLimpio} desde ${ciudadLimpia}:\n\n${cartaLimpia}`,
      config: {
        systemInstruction: SANTA_SYSTEM_PROMPT,
        maxOutputTokens: 1024,
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
    });

    const respuesta =
      response.text?.trim() ||
      "¡Ho, ho, ho! Recibí tu carta en el Polo Norte y los elfos ya están preparando tu respuesta navideña.";

    let docId = crypto.randomUUID();
    try {
      const db = getFirestore();
      const docRef = await db.collection("cartas").add({
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta,
        createdAt: FieldValue.serverTimestamp(),
      });
      docId = docRef.id;
    } catch (firestoreError) {
      console.error("Error guardando carta en Firestore:", firestoreError);
    }

    const registro: CartaRegistro = {
      id: docId,
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
      respuesta,
      fecha: new Date().toISOString(),
    };

    return NextResponse.json({ carta: registro, respuesta }, { status: 201 });
  } catch (error) {
    console.error("Error generando respuesta de Santa:", error);
    return NextResponse.json(
      {
        error:
          "Santa está alimentando a los renos en este momento, intenta de nuevo en unos segundos.",
      },
      { status: 500 },
    );
  }
}
