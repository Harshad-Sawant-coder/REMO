const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require("./serviceAccountKey.json");

const app = initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth(app);

async function checkAdmin() {
  try {
    const user = await auth.getUserByEmail("latasawant0074@gmail.com");

    console.log("ADMIN ACCOUNT CHECK");
    console.log("-------------------");
    console.log("Email:", user.email);
    console.log("Display Name:", user.displayName);
    console.log("Custom Claims:", user.customClaims);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await app.delete();
  }
}

checkAdmin();
