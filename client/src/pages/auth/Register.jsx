import { useState, useContext } from "react";
import api from "../../api/axios";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";

import { useGoogleLogin } from "@react-oauth/google";

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const { saveAuth } = useContext(AuthContext);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const hasGoogleClientId = Boolean(
    googleClientId &&
    googleClientId !== "PROVIDE_YOUR_CLIENT_ID" &&
    !googleClientId.includes("YOUR_") &&
    !googleClientId.includes("dummy")
  );

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setIsGoogleLoading(true);
        const res = await api.post("/api/auth/google", {
          token: tokenResponse.access_token,
          credential: tokenResponse.credential,
        });

        if (res?.data?.success) {
          saveAuth({ user: res.data.user, token: res.data.token });
          navigate("/");
        } else {
          setErrors({ form: res?.data?.message || "Google signup failed" });
        }
      } catch (err) {
        setErrors({
          form: err?.response?.data?.message || "Google signup failed. Please try again.",
        });
      } finally {
        setIsGoogleLoading(false);
      }
    },
    onError: (error) => {
      setIsGoogleLoading(false);
      console.error("Google OAuth error:", error);
      setErrors({ form: "Google signup was closed or failed. Please try again." });
    },
  });

  const handleGoogleSignup = () => {
    if (!hasGoogleClientId) {
      setErrors({
        form: "Google Client ID is missing. Add VITE_GOOGLE_CLIENT_ID to client/.env to enable Google Sign-up.",
      });
      return;
    }
    setErrors({});
    setIsGoogleLoading(true);
    loginWithGoogle();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    }
    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!validateEmail(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    try {
      const res = await api.post("/api/auth/register", { fullName: name.trim(), email, password });
      if (res?.data?.success) {
        saveAuth({ user: res.data.user, token: res.data.token });
        navigate("/");
      } else {
        setErrors({ form: res?.data?.message || "Registration failed" });
      }
    } catch (err) {
      setErrors({ form: err?.response?.data?.message || "Registration failed" });
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(124,58,237,0.16),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(236,72,153,0.14),_transparent_30%),#FAF7FF] px-6 py-10">
      <div className="mx-auto flex max-w-3xl flex-col gap-10 rounded-[2rem] border border-violet-100 bg-white/95 px-8 py-10 shadow-2xl shadow-violet-100/50 backdrop-blur-xl md:px-14 md:py-14">
        <div className="space-y-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-600">
            Join ResearchNest
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Create your account
          </h1>
          <p className="mx-auto max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Start organizing research, generating summaries, and collaborating with your team.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit} noValidate>
          <div className="space-y-3 rounded-3xl border border-slate-200 bg-slate-50/80 p-6">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-slate-700">
                Full name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                aria-invalid={errors.name ? "true" : "false"}
                className="w-full rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
              {errors.name ? (
                <p className="text-sm text-rose-600">{errors.name}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-700">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                aria-invalid={errors.email ? "true" : "false"}
                className="w-full rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
              {errors.email ? (
                <p className="text-sm text-rose-600">{errors.email}</p>
              ) : null}
              {errors.form ? (
                <p className="text-sm text-rose-600">{errors.form}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a password"
                aria-invalid={errors.password ? "true" : "false"}
                className="w-full rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
              {errors.password ? (
                <p className="text-sm text-rose-600">{errors.password}</p>
              ) : null}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-3xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-fuchsia-200/50 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
          >
            Create account
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative bg-white/95 px-4 text-xs font-medium uppercase text-slate-500 backdrop-blur-xl">
            Or continue with
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={isGoogleLoading}
          className="flex w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
        >
          {isGoogleLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-600 border-t-transparent" />
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.36 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.16 0 9.94 0 12s.45 3.84 1.24 5.42l4.04-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
          )}
          <span>{isGoogleLoading ? "Connecting to Google..." : "Sign up with Google"}</span>
        </button>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-violet-600 transition hover:text-violet-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
