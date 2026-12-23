const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

// =========================================
// ENVIRONMENT CONFIGURATION
// =========================================

const isProduction = process.env.NODE_ENV === "production";
const PORT = Number(process.env.PORT) || 5000;

// =========================================
// FIREBASE ADMIN INITIALIZATION
// =========================================

function getFirebaseCredential() {
  // Production: credentials supplied through Render environment variable
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const serviceAccount = JSON.parse(
        process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
      );

      return cert(serviceAccount);
    } catch {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON contains invalid JSON.");
    }
  }

  // Local development: use the private local JSON file
  if (!isProduction) {
    const serviceAccount = require("./serviceAccountKey.json");
    return cert(serviceAccount);
  }

  throw new Error("Firebase credentials are not configured for production.");
}

const firebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: getFirebaseCredential(),
    });

const auth = getAuth(firebaseApp);

// =========================================
// EXPRESS APPLICATION
// =========================================

const app = express();

// Configure trusted proxy only when explicitly required.
// On Render, set TRUST_PROXY_HOPS=1.
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);

if (trustProxyHops > 0) {
  app.set("trust proxy", trustProxyHops);
}

// =========================================
// CORS CONFIGURATION
// =========================================

const allowedOrigins = (
  process.env.CORS_ORIGINS || (isProduction ? "" : "http://localhost:5173")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (isProduction && allowedOrigins.length === 0) {
  throw new Error("CORS_ORIGINS must be configured in production.");
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without browser Origin headers.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    methods: ["GET", "PATCH", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
    credentials: false,
  }),
);

// =========================================
// SECURITY MIDDLEWARE
// =========================================

app.use(helmet());

app.use(
  express.json({
    limit: "10kb",
  }),
);

// =========================================
// API RATE LIMITING
// =========================================

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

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

    const token = authorization.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required.",
      });
    }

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
    console.error("Admin verification failed:", error.code || error.message);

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
    console.error("Unable to fetch users:", error.code || error.message);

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

    if (!uid || uid.length > 128 || typeof disabled !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "A valid user ID and account status are required.",
      });
    }

    // Prevent administrators from changing their own account.
    if (uid === req.admin.uid) {
      return res.status(403).json({
        success: false,
        message: "You cannot change your own admin account status.",
      });
    }

    const targetUser = await auth.getUser(uid);

    // Protect all administrator accounts.
    if (targetUser.customClaims?.admin === true) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be modified here.",
      });
    }

    const updatedUser = await auth.updateUser(uid, {
      disabled,
    });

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
    console.error(
      "Unable to update student account:",
      error.code || error.message,
    );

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
// GENERAL ERROR HANDLER
// =========================================

app.use((error, req, res, next) => {
  console.error("Backend error:", error.message);

  if (res.headersSent) {
    return next(error);
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
});

// =========================================
// START SERVER
// =========================================

app.listen(PORT, () => {
  console.log("----------------------------------");
  console.log("REMO ADMIN BACKEND");
  console.log("----------------------------------");
  console.log(`Server running on port ${PORT}`);
  console.log("Helmet security headers enabled.");
  console.log("API rate limiting enabled.");
  console.log("Firebase admin authentication enabled.");
  console.log("User management endpoints enabled.");
});
