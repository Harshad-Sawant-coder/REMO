const express = require("express");
const cors = require("cors");

const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require("./serviceAccountKey.json");

// =========================================
// FIREBASE ADMIN INITIALIZATION
// =========================================

const firebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount),
    });

const auth = getAuth(firebaseApp);

// =========================================
// EXPRESS SERVER
// =========================================

const app = express();
const PORT = 5000;

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

// =========================================
// ADMIN AUTHENTICATION MIDDLEWARE
// =========================================

async function verifyAdmin(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required.",
      });
    }

    const token = authorization.split(" ")[1];

    // Verify token, including revocation status
    const decodedToken = await auth.verifyIdToken(token, true);

    if (decodedToken.admin !== true) {
      return res.status(403).json({
        success: false,
        message: "Admin access denied.",
      });
    }

    req.admin = decodedToken;

    next();
  } catch (error) {
    console.error("Admin verification failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid, expired or revoked authentication token.",
    });
  }
}

// =========================================
// HEALTH CHECK
// =========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "REMO Admin Backend is running!",
  });
});

// =========================================
// GET REGISTERED USERS
// =========================================

app.get("/api/admin/users", verifyAdmin, async (req, res) => {
  try {
    let allUsers = [];
    let pageToken;

    do {
      const result = await auth.listUsers(1000, pageToken);

      allUsers = allUsers.concat(result.users);
      pageToken = result.pageToken;
    } while (pageToken);

    const users = allUsers.map((user) => ({
      uid: user.uid,
      name: user.displayName || "Unnamed Student",
      email: user.email || "No email",
      disabled: user.disabled,
      isAdmin: user.customClaims?.admin === true,
      createdAt: user.metadata.creationTime,
      lastSignIn: user.metadata.lastSignInTime || null,
    }));

    const totalUsers = users.length;

    const disabledUsers = users.filter((user) => user.disabled).length;

    const activeUsers = totalUsers - disabledUsers;

    return res.json({
      success: true,

      stats: {
        totalUsers,
        activeUsers,
        disabledUsers,
      },

      users,
    });
  } catch (error) {
    console.error("Unable to fetch users:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve registered users.",
    });
  }
});

// =========================================
// ENABLE / DISABLE STUDENT ACCOUNT
// =========================================

app.patch("/api/admin/users/:uid/status", verifyAdmin, async (req, res) => {
  try {
    const { uid } = req.params;
    const { disabled } = req.body;

    // Validate request
    if (!uid || typeof disabled !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "A valid user ID and account status are required.",
      });
    }

    // Prevent admin from disabling their own account
    if (uid === req.admin.uid) {
      return res.status(403).json({
        success: false,
        message: "You cannot change your own admin account status.",
      });
    }

    // Find target account
    const targetUser = await auth.getUser(uid);

    // Protect admin accounts
    if (targetUser.customClaims?.admin === true) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be modified here.",
      });
    }

    // Update Firebase Authentication account
    const updatedUser = await auth.updateUser(uid, {
      disabled,
    });

    // Revoke refresh tokens when disabling an account
    if (disabled) {
      await auth.revokeRefreshTokens(uid);
    }

    return res.json({
      success: true,

      message: disabled
        ? "Student account disabled successfully."
        : "Student account enabled successfully.",

      user: {
        uid: updatedUser.uid,
        name: updatedUser.displayName || "Unnamed Student",
        email: updatedUser.email || "No email",
        disabled: updatedUser.disabled,
      },
    });
  } catch (error) {
    console.error("Unable to update student account:", error);

    if (error.code === "auth/user-not-found") {
      return res.status(404).json({
        success: false,
        message: "Student account not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update student account.",
    });
  }
});

// =========================================
// START SERVER
// =========================================

app.listen(PORT, () => {
  console.log("----------------------------------");
  console.log("REMO ADMIN BACKEND");
  console.log("----------------------------------");
  console.log(`Server running at http://localhost:${PORT}`);
  console.log("Admin authentication enabled.");
  console.log("User management endpoints enabled.");
});
