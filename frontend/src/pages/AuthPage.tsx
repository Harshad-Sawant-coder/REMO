import { useState, type FormEvent } from "react";

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  FileText,
  LockKeyhole,
  Mail,
  User,
} from "lucide-react";

import { auth } from "../firebase";
import "./AuthPage.css";

interface AuthPageProps {
  mode: "Sign In" | "Create Account";
  onBack: () => void;
  onSwitch: (page: "Sign In" | "Create Account") => void;
}

function AuthPage({ mode, onBack, onSwitch }: AuthPageProps) {
  const isSignIn = mode === "Sign In";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");
    setLoading(true);

    console.log("REMO: Authentication started");

    try {
      if (isSignIn) {
        console.log("REMO: Signing in with", email.trim());

        const result = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );

        console.log("REMO: Login successful", result.user.email);
      } else {
        console.log("REMO: Creating account");

        const result = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );

        await updateProfile(result.user, {
          displayName: name.trim(),
        });

        console.log("REMO: Account created successfully");
      }

      // App.tsx detects the Firebase authentication state.
    } catch (err: unknown) {
      console.error("REMO FIREBASE AUTH ERROR:", err);

      const firebaseError = err as {
        code?: string;
        message?: string;
      };

      console.error("Firebase Error Code:", firebaseError.code);
      console.error("Firebase Error Message:", firebaseError.message);

      const messages: Record<string, string> = {
        "auth/invalid-email": "Please enter a valid email address.",

        "auth/user-not-found": "No account found with this email address.",

        "auth/wrong-password": "Incorrect password. Please try again.",

        "auth/invalid-credential":
          "Incorrect email or password. Please check your login details.",

        "auth/email-already-in-use":
          "This email is already registered. Please sign in.",

        "auth/weak-password": "Password must contain at least 6 characters.",

        "auth/too-many-requests":
          "Too many login attempts. Please try again later.",

        "auth/network-request-failed":
          "Network error. Please check your internet connection.",

        "auth/operation-not-allowed":
          "Email/password login is disabled in Firebase.",

        "auth/unauthorized-domain":
          "This domain is not authorized in Firebase settings.",

        "auth/user-disabled":
          "This account has been disabled. Please contact support.",
      };

      setError(
        messages[firebaseError.code || ""] ||
          firebaseError.message ||
          "Authentication failed. Please try again.",
      );
    } finally {
      setLoading(false);
      console.log("REMO: Authentication request finished");
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address first.");
      return;
    }

    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());

      setSuccess("Password reset link sent. Please check your email.");
    } catch (err: unknown) {
      console.error("Password reset error:", err);

      const firebaseError = err as { code?: string };

      setError(
        firebaseError.code === "auth/invalid-email"
          ? "Please enter a valid email address."
          : firebaseError.code === "auth/user-not-found"
            ? "No account found with this email."
            : "Unable to send reset email. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="remo-auth-page">
      <div className="remo-auth-background" />

      <button className="remo-auth-back" onClick={onBack} type="button">
        <ArrowLeft size={17} />
        Back to Home
      </button>

      <section className="remo-auth-card">
        <div className="remo-auth-logo">
          <FileText size={27} />
        </div>

        <span className="remo-auth-eyebrow">WELCOME TO REMO</span>

        <h1>{isSignIn ? "Welcome back!" : "Create your account"}</h1>

        <p className="remo-auth-description">
          {isSignIn
            ? "Sign in to continue creating your academic reports."
            : "Start creating professional academic reports with REMO."}
        </p>

        <form onSubmit={handleSubmit}>
          {!isSignIn && (
            <div className="remo-auth-field">
              <label htmlFor="auth-name">Full name</label>

              <div className="remo-auth-input">
                <User size={18} />

                <input
                  id="auth-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
            </div>
          )}

          <div className="remo-auth-field">
            <label htmlFor="auth-email">Email address</label>

            <div className="remo-auth-input">
              <Mail size={18} />

              <input
                id="auth-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="remo-auth-field">
            <label htmlFor="auth-password">Password</label>

            <div className="remo-auth-input">
              <LockKeyhole size={18} />

              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={isSignIn ? "current-password" : "new-password"}
              />

              <button
                type="button"
                className="remo-auth-eye"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {isSignIn && (
            <div className="remo-auth-forgot">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading}
              >
                Forgot password?
              </button>
            </div>
          )}

          {error && (
            <div className="remo-auth-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="remo-auth-success" role="status">
              {success}
            </div>
          )}

          <button type="submit" className="remo-auth-submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isSignIn
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        <div className="remo-auth-switch">
          {isSignIn ? "Don't have an account?" : "Already have an account?"}

          <button
            type="button"
            onClick={() => onSwitch(isSignIn ? "Create Account" : "Sign In")}
            disabled={loading}
          >
            {isSignIn ? "Create Account" : "Sign In"}
          </button>
        </div>

        <div className="remo-auth-footer">
          © 2026 REMO · Academic Report Creation System
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
