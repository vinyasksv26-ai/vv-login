import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import type { ApiResponse, DeleteAccountBody, LoginBody } from "../../../shared/types";
import { apiUrl, readApiResponse } from "../api";

const rememberedEmailKey = "vvRememberedEmail";
const themeKey = "vvLoginTheme";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState(() => localStorage.getItem(rememberedEmailKey) ?? "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(() => Boolean(localStorage.getItem(rememberedEmailKey)));
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [darkTheme, setDarkTheme] = useState(() => localStorage.getItem(themeKey) === "dark");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteEmail, setDeleteEmail] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    document.body.classList.add("login-page");
    document.body.dataset.theme = darkTheme ? "dark" : "light";
    return () => {
      document.body.classList.remove("login-page");
      delete document.body.dataset.theme;
    };
  }, [darkTheme]);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("accountDeleted") === "1") {
      setMessage("Your account and profile data have been permanently deleted.");
      setIsSuccess(true);
    }
  }, [location.search]);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    const body: LoginBody = { email: email.trim(), password };
    try {
      const response = await fetch(apiUrl("/api/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await readApiResponse(response);
      if (!response.ok) {
        setMessage(result.message);
        setIsSuccess(false);
        return;
      }
      if (!result.user) {
        setMessage("The server did not return account details.");
        setIsSuccess(false);
        return;
      }

      localStorage.setItem("vvUser", JSON.stringify({
        ...result.user,
        resume: undefined,
        studentIdCard: undefined,
      }));
      if (remember) {
        localStorage.setItem(rememberedEmailKey, body.email);
      } else {
        localStorage.removeItem(rememberedEmailKey);
      }
      setMessage(result.message);
      setIsSuccess(true);
      window.setTimeout(() => navigate("/dashboard.html", { state: { user: result.user } }), 600);
    } catch {
      setMessage("Could not reach the server. Please try again.");
      setIsSuccess(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDeleting(true);
    setDeleteMessage("");
    const body: DeleteAccountBody = { email: deleteEmail.trim(), password: deletePassword };

    try {
      const response = await fetch(apiUrl("/api/account"), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result: ApiResponse = await readApiResponse(response);
      if (!response.ok) {
        setDeleteMessage(result.message || "Could not delete the account. Please try again.");
        return;
      }
      localStorage.removeItem("vvUser");
      localStorage.removeItem(rememberedEmailKey);
      deleteDialog.current?.close();
      navigate("/index.html?accountDeleted=1");
    } catch {
      setDeleteMessage("The connection failed before deletion could be confirmed. Check whether the account still exists before retrying.");
    } finally {
      setDeleting(false);
      setDeletePassword("");
    }
  }

  function openDeleteDialog() {
    setDeleteEmail(email.trim());
    setDeletePassword("");
    setDeleteMessage("");
    deleteDialog.current?.showModal();
  }

  return (
    <main className="login-shell">
      <button
        className="theme-toggle"
        type="button"
        aria-label={`Switch to ${darkTheme ? "light" : "dark"} theme`}
        aria-pressed={darkTheme}
        onClick={() => {
          const next = !darkTheme;
          setDarkTheme(next);
          localStorage.setItem(themeKey, next ? "dark" : "light");
        }}
      >
        <svg className="moon-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.6A8.5 8.5 0 0 1 8.4 3.8 8.6 8.6 0 1 0 20.2 15.6Z" /></svg>
        <svg className="sun-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
      </button>

      <div className="login-brand-mark" aria-hidden="true">
        <svg viewBox="0 0 120 140">
          <path className="flame-light" d="M64 8C50 26 78 34 78 52c0 11-8 17-17 19 9-16-16-22-21-40C27 46 27 61 39 74c10 11 28 17 27 34 0 8-4 14-10 20 24-9 37-27 36-49C91 53 60 41 64 8Z" />
          <path className="flame-mid" d="M39 32c-3 16 18 24 21 38 2 9-3 15-10 19 7-14-14-17-21-34-12 15-13 28-5 41 7 11 22 17 23 30 1 7-2 12-6 17 23-8 37-24 36-44-1-26-31-39-38-67Z" />
          <path className="flame-dark" d="M22 57c-10 14-10 27-4 39 6 12 20 19 20 32 0 5-2 9-5 13 19-5 32-19 32-36 0-19-20-26-27-48-7 11-8 20-5 29-8-7-11-17-11-29Z" />
        </svg>
      </div>

      <header className="login-intro">
        <h1>Welcome Back....</h1>
        <p>Sign in to continue</p>
      </header>

      <form className="login-form" onSubmit={submitLogin}>
        <label className="login-input">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.25" /><path d="M5 20v-1.5a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5V20H5Z" /></svg>
          <span className="visually-hidden">Username or email</span>
          <input type="email" autoComplete="username" placeholder="Username or Email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="login-input">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3" /><circle cx="12" cy="14" r=".7" className="icon-fill" /></svg>
          <span className="visually-hidden">Password</span>
          <input type={passwordVisible ? "text" : "password"} autoComplete="current-password" placeholder="Password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          <button className="password-toggle" type="button" aria-label={`${passwordVisible ? "Hide" : "Show"} password`} aria-pressed={passwordVisible} onClick={() => setPasswordVisible((visible) => !visible)}>
            <svg className="eye-open" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></svg>
            <svg className="eye-closed" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c6.1 0 9.5 6 9.5 6a16 16 0 0 1-3.2 3.7M6.2 6.3C3.8 7.8 2.5 12 2.5 12s3.4 6 9.5 6c1 0 1.9-.2 2.7-.5" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
          </button>
        </label>

        <div className="login-options">
          <label className="remember-option">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            <span className="custom-checkbox" aria-hidden="true"></span><span>Remember Me</span>
          </label>
          <button className="forgot-password" type="button" onClick={() => { setMessage("Password reset is not available yet. Please contact your portal administrator."); setIsSuccess(false); }}>Forgot Password?</button>
        </div>

        <button className="login-submit" type="submit" disabled={submitting}>
          <span>{submitting ? "Signing in..." : "Login"}</span>
          <span className="submit-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></span>
        </button>
      </form>

      <p className={`login-message${isSuccess ? " success" : " error"}`} role="status" aria-live="polite">{message}</p>
      <div className="social-divider" aria-hidden="true"><span></span><p>OR CONTINUE WITH</p><span></span></div>
      <div className="social-options" aria-label="Social sign-in options">
        {["Google", "Discord", "Facebook"].map((provider) => (
          <button key={provider} className="social-button" type="button" aria-label={`Continue with ${provider}`} onClick={() => { setMessage(`${provider} sign-in is not configured for this portal. Please use your email and password.`); setIsSuccess(false); }}>
            {provider === "Google" ? (
              <svg className="google-icon" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
                <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4h-6.8v5.2A20 20 0 0 0 24 44Z" />
                <path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.8a20 20 0 0 0 0 17.8l6.8-5.2Z" />
                <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.2C14.2 15.6 18.7 12 24 12Z" />
              </svg>
            ) : provider === "Discord" ? (
              <svg className="discord-icon" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M38.8 11.2A35 35 0 0 0 30 8.5l-1.1 2.2a32 32 0 0 0-9.8 0L18 8.5a35 35 0 0 0-8.8 2.7C3.6 19.5 2 27.6 2.8 35.6a35 35 0 0 0 10.8 5.5l2.3-3.7-3.6-1.8.9-.7a25 25 0 0 0 21.6 0l.9.7-3.6 1.8 2.3 3.7a35 35 0 0 0 10.8-5.5c1-9.3-1.6-17.3-6.4-24.4ZM17.6 30c-2.1 0-3.8-1.9-3.8-4.2s1.7-4.2 3.8-4.2 3.8 1.9 3.8 4.2-1.7 4.2-3.8 4.2Zm12.8 0c-2.1 0-3.8-1.9-3.8-4.2s1.7-4.2 3.8-4.2 3.8 1.9 3.8 4.2-1.7 4.2-3.8 4.2Z" />
              </svg>
            ) : (
              <svg className="facebook-icon" viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="21" />
                <path d="M27.2 41V26.2h5l.8-5.8h-5.8v-3.7c0-1.7.5-2.8 2.9-2.8h3.1V8.7c-.5-.1-2.4-.2-4.6-.2-4.6 0-7.7 2.8-7.7 8v3.9h-5.2v5.8h5.2V41h6.3Z" />
              </svg>
            )}
          </button>
        ))}
      </div>
      <p className="login-tagline">PLAY <span>•</span> COMPETE <span>•</span> GROW TOGETHER</p>
      <p className="login-signup">New to the portal? <Link to="/register.html">Create an account</Link></p>
      <button className="login-delete" type="button" onClick={openDeleteDialog}>Delete account</button>

      <dialog ref={deleteDialog} className="confirmation-dialog" aria-labelledby="deleteDialogTitle" aria-describedby="deleteDialogDescription">
        <form className="dialog-content" onSubmit={submitDelete}>
          <p className="eyebrow">Permanent action</p>
          <h2 id="deleteDialogTitle">Delete your account?</h2>
          <p id="deleteDialogDescription">Your account and all stored profile data will be permanently deleted from the portal. This cannot be undone. Enter your email address and current password to confirm.</p>
          <div className="form-field"><label htmlFor="deleteEmail">Email address</label><input id="deleteEmail" type="email" autoComplete="username" required value={deleteEmail} onChange={(event) => setDeleteEmail(event.target.value)} /></div>
          <div className="form-field"><label htmlFor="deletePassword">Current password</label><input id="deletePassword" type="password" autoComplete="current-password" required value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} /></div>
          <p className="status-message error" role="alert" aria-live="assertive">{deleteMessage}</p>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={() => deleteDialog.current?.close()}>Cancel</button>
            <button className="button button-danger" type="submit" disabled={deleting}>{deleting ? "Deleting..." : "Delete account"}</button>
          </div>
        </form>
      </dialog>
    </main>
  );
}
