import React from "react";
import ReactDOM from "react-dom/client";
import { AuthProvider } from "./contexts/AuthContext";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App";
import { Toaster } from "react-hot-toast";
import { NotificationProvider } from "./contexts/NotificationContext";
import "./index.css";
import { applyAppearance, readAppearance } from "./lib/appearance";

applyAppearance(readAppearance());
window.addEventListener("storage", () => applyAppearance(readAppearance()));

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "dummy-client-id.apps.googleusercontent.com";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <NotificationProvider><App /><Toaster position="bottom-right" toastOptions={{ style: { borderRadius: "12px", fontSize: "0.8125rem", maxWidth: "calc(100vw - 32px)" } }} /></NotificationProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
