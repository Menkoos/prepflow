import { config } from "dotenv";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { SEED_SUBJECTS } from "../src/lib/seed-data";

config({ path: ".env.local" });

if (getApps().length === 0) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

const db = getFirestore();

async function seed() {
  console.log(`Seeding ${SEED_SUBJECTS.length} examSubjects...`);
  const batch = db.batch();
  for (const s of SEED_SUBJECTS) {
    const ref = db.collection("examSubjects").doc();
    batch.set(ref, { ...s, createdAt: new Date().toISOString() });
  }
  await batch.commit();
  console.log("Done.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
