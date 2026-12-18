import { Firestore } from "@google-cloud/firestore";

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-fr3ayg";

let firestoreInstance: Firestore | null = null;

/**
 * Devuelve una instancia compartida de Firestore usando Application Default Credentials (ADC).
 */
export function getFirestore(): Firestore {
  if (!firestoreInstance) {
    firestoreInstance = new Firestore({
      projectId: PROJECT_ID,
    });
  }
  return firestoreInstance;
}
