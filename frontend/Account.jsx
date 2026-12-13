import React, { useState } from "react";
import ArrowRight from "lucide-react/icons/arrow-right";
import Mail from "lucide-react/icons/mail";
import LockKeyhole from "lucide-react/icons/lock-keyhole";
import Eye from "lucide-react/icons/eye";
import EyeOff from "lucide-react/icons/eye-off";
import UserRound from "lucide-react/icons/user-round";
import Search from "lucide-react/icons/search";
import X from "lucide-react/icons/x";
import Tickets from "lucide-react/icons/tickets";
import Compass from "lucide-react/icons/compass";
import CalendarDays from "lucide-react/icons/calendar-days";
import ChevronDown from "lucide-react/icons/chevron-down";
import LogOut from "lucide-react/icons/log-out";
import { api } from "./client";

function Brand() {
  return (
    <div className="brand">
      <img src="/seatmela.svg" width="44" height="44" alt="" />
      <span className="wordmark">
        <span>
          Seat<span className="brand-accent">Mela</span>
        </span>
        <small>Discover events. Book memories.</small>
      </span>
    </div>
  );
}

export function Account({ onLogin, notice, run, clear, close }) {
  const dialog = React.useRef(null);
  React.useEffect(() => {
    dialog.current.showModal();
  }, []);
  const [signup, setSignup] = useState(false);
  const [visible, show] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    await run(async () => {
      if (signup) await api("/auth/register", "POST", body);
      const { email, password } = body;
      const session = await api("/auth/login", "POST", { email, password });
      sessionStorage.setItem("token", session.access_token);
      onLogin(await api("/me"));
    });
    setBusy(false);
  }
  return (
    <dialog
      ref={dialog}
      aria-label="SeatMela account"
      className="login-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <section className="credentials">
        <button className="close-login icon" onClick={close} aria-label="Close">
          <X />
        </button>
        <Brand />
        <h1>{signup ? "Create an account" : "Welcome back"}</h1>
        <p>
          {signup
            ? "Start exploring events with SeatMela."
            : "Sign in to discover events and book tickets."}
        </p>
        {notice && (
          <div role="alert" className="notice">
            {notice}
          </div>
        )}
        <form onSubmit={submit}>
          {signup && (
            <label>
              Full name
              <div className="field">
                <UserRound />
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Your full name"
                  maxLength={100}
                  pattern=".*\S.*"
                  required
                />
              </div>
            </label>
          )}
          <label>
            Email address
            <div className="field">
              <Mail />
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
            </div>
          </label>
          <label htmlFor="password">Password</label>
          <div className="field">
            <LockKeyhole />
            <input
              id="password"
              name="password"
              required
              minLength={8}
              autoComplete={signup ? "new-password" : "current-password"}
              type={visible ? "text" : "password"}
              placeholder={
                signup ? "At least 8 characters" : "Enter your password"
              }
            />
            <button
              type="button"
              aria-label={visible ? "Hide characters" : "Show characters"}
              className="icon"
              onClick={() => show(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
          <button disabled={busy}>
            {busy ? "Please wait…" : signup ? "Register" : "Sign in"}
            <ArrowRight />
          </button>
        </form>
        <div className="switch">
          {signup ? "Already registered?" : "New to SeatMela?"}{" "}
          <button
            className="link"
            onClick={() => {
              setSignup(!signup);
              clear();
              show(false);
            }}
          >
            {signup ? "Back to sign in" : "Create account"}
          </button>
        </div>
      </section>
    </dialog>
  );
}

function Profile({ user, logout }) {
  const profile = React.useRef(null);
  const name = user.name || user.email.split("@")[0];
  const words = name.split(/\s+/);
  const initials = words.slice(0, 2).map((word) => Array.from(word)[0]).join("");

  React.useEffect(() => {
    function dismiss(event) {
      if (profile.current && !profile.current.contains(event.target)) profile.current.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  return (
    <details
      className="profile"
      ref={profile}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          profile.current.open = false;
          profile.current.querySelector("summary").focus();
        }
      }}
    >
      <summary aria-label={"Profile for " + name}>
        <span className="avatar">{initials.toUpperCase()}</span>
        <span className="first-name">{words[0]}</span>
        <ChevronDown size={16} />
      </summary>
      <div className="profile-panel">
        <strong>{name}</strong>
        <span>{user.email}</span>
        {user.admin && <small>Admin</small>}
        <button onClick={logout}><LogOut size={17} /> Sign out</button>
      </div>
    </details>
  );
}

export function Header({
  user,
  tab,
  select,
  logout,
  login,
  term,
  setTerm,
  goHome,
}) {
  const pages = [
    ["Explore", Compass],
    ["My bookings", Tickets],
  ];
  if (user?.admin) pages.push(["Manage events", CalendarDays]);
  return (
    <header>
      <div className="bar">
        <button className="home" aria-label="SeatMela home" onClick={goHome}>
          <Brand />
        </button>
        <form
          className="lookup"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            select("Explore");
            requestAnimationFrame(() =>
              document.getElementById("listing")?.scrollIntoView(),
            );
          }}
        >
          <Search />
          <input
            type="search"
            aria-label="Search events and venues"
            placeholder="Search events, venues and categories"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              if (tab !== "Explore") select("Explore");
            }}
          />
        </form>
        {user ? (
          <Profile user={user} logout={logout} />
        ) : (
          <button className="login" onClick={login}>
            <UserRound />
            Login
          </button>
        )}
      </div>
      <nav className="navigation">
        {pages.map(([name, Icon]) => (
          <button
            key={name}
            aria-current={tab === name ? "page" : undefined}
            onClick={() => {
              if (name === "Explore") return goHome();
              if (name === "My bookings" && !user) return login();
              select(name);
            }}
          >
            <Icon />
            {name}
          </button>
        ))}
      </nav>
    </header>
  );
}
