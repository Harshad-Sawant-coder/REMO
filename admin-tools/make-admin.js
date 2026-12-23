const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require("./serviceAccountKey.json");

const app = initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth(app);

const uid = "MTQSTCP3CDNEqioiU6fzxoBN8C33";

async function makeAdmin() {
  try {
    await auth.setCustomUserClaims(uid, {
      admin: true,
    });

    console.log("SUCCESS: Admin permission assigned!");

    const user = await auth.getUser(uid);

    console.log("Admin email:", user.email);
    console.log("Custom claims:", user.customClaims);
  } catch (error) {
    console.error("ERROR:", error);
  } finally {
    await app.delete();
  }
}

makeAdmin();
