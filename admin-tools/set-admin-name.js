const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require("./serviceAccountKey.json");

const app = initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth(app);

async function updateAdminName() {
  try {
    const user = await auth.getUserByEmail("latasawant0074@gmail.com");

    await auth.updateUser(user.uid, {
      displayName: "Lata Sawant",
    });

    console.log("SUCCESS: Administrator name updated!");
    console.log("Name: Lata Sawant");
    console.log("Email:", user.email);
    console.log("Admin claims:", user.customClaims);
  } catch (error) {
    console.error("ERROR:", error.message);
  } finally {
    await app.delete();
  }
}

updateAdminName();
