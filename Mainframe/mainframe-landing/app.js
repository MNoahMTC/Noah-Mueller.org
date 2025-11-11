document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("accessForm");
  const usernameField = document.getElementById("username");
  const passwordField = document.getElementById("password");
  const statusMessage = document.getElementById("statusMessage");
  const modeLabel = document.querySelector(".terminal__mode");
  const terminalChrome = document.querySelector(".terminal__chrome");
  const terminalSection = document.querySelector(".terminal");
  const loginView = document.getElementById("loginView");
  const portalView = document.getElementById("profileView");
  const portalGreeting = document.getElementById("portalGreeting");
  const logoutBtn = document.getElementById("logoutBtn");
  const yearElement = document.getElementById("currentYear");
  const rootStyle = document.documentElement.style;
  let cachedPortalOffset = 0;
  const AUTH_KEY = "mainframeAuth";
  const defaultGreeting =
    "The Marketing portfolio has been successfully unlocked for you.";

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear().toString();
  }

  const credentials = [
    {
      username: "gundula_glowka",
      password: "1q2w3e",
      label: "Partner link established.",
      detail: "Campaign access is ready.",
      realName: "Gundula Glowka"
    },
    {
      username: "noahm",
      password: "12345",
      label: "Marketing link established.",
      detail: "Portfolio streams are ready for review.",
      realName: "Noah Müller"
    }
  ];

  form?.addEventListener("submit", (event) => {
    event.preventDefault();

    const typedHandle = usernameField?.value.trim();
    const username = typedHandle?.toLowerCase();
    const password = passwordField?.value.trim();

    if (!username || !password) {
      setStatus("Please enter both username and password.", "is-warning");
      return;
    }

    const match = credentials.find(
      (entry) => entry.username === username && entry.password === password
    );

    if (!match) {
      setStatus("Signal rejected. Contact Noah for updated clearance.", "is-error");
      resetToLock({ setFocus: true });
      return;
    }

    const displayName = resolveDisplayName(match, typedHandle);
    const welcome = displayName ? `Welcome, ${displayName}. ` : "";
    setStatus(`${match.label} ${welcome}${match.detail}`, "is-success");
    updatePortalGreeting(displayName);
    updateMode("status: connected", true);
    terminalChrome?.classList.add("is-online");
    grantAccessToken();
    revealPortal();
    form.reset();
  });

  logoutBtn?.addEventListener("click", () => {
    resetToLock({ clearStatus: true, setFocus: true });
    form?.reset();
  });

  function updateMode(text, isOnline = false) {
    if (modeLabel) {
      modeLabel.textContent = text;
      modeLabel.classList.toggle("is-online", isOnline);
    }
  }

  function setStatus(message, stateClass) {
    if (!statusMessage) {
      return;
    }
    statusMessage.textContent = message;
    statusMessage.classList.remove("is-success", "is-warning", "is-error");
    if (stateClass) {
      statusMessage.classList.add(stateClass);
    }
  }

  function resolveDisplayName(entry, typedHandle) {
    if (typedHandle) {
      return typedHandle;
    }
    return entry?.username ?? "";
  }

  function updatePortalGreeting(displayName) {
    if (!portalGreeting) {
      return;
    }
    const prefix = displayName ? `Welcome, ${displayName}. ` : "";
    portalGreeting.textContent = `${prefix}${defaultGreeting}`;
  }

  function revealPortal() {
    syncPortalOffset();
    portalView?.removeAttribute("hidden");
    portalView?.setAttribute("aria-hidden", "false");
    loginView?.setAttribute("aria-hidden", "true");
    loginView?.setAttribute("hidden", "");
    document.body.classList.add("is-connected");
    window.requestAnimationFrame(() => {
      portalView?.focus();
    });
  }

  function resetToLock({ clearStatus = false, setFocus = false } = {}) {
    document.body.classList.remove("is-connected");
    terminalChrome?.classList.remove("is-online");
    updateMode("status: locked", false);
    revokeAccessToken();
    portalView?.setAttribute("hidden", "true");
    portalView?.setAttribute("aria-hidden", "true");
    loginView?.removeAttribute("hidden");
    loginView?.removeAttribute("aria-hidden");
    window.requestAnimationFrame(syncPortalOffset);
    if (clearStatus) {
      setStatus("", null);
    }
    if (setFocus) {
      usernameField?.focus();
    }
  }

  resetToLock({ clearStatus: true });
  usernameField?.focus();
  window.requestAnimationFrame(syncPortalOffset);

  window.addEventListener("resize", () => {
    if (loginView?.hasAttribute("hidden")) {
      rootStyle.setProperty("--portal-offset", `${cachedPortalOffset}px`);
      return;
    }
    syncPortalOffset();
  });

  function syncPortalOffset() {
    if (!loginView || !terminalSection) {
      return;
    }
    const loginRect = loginView.getBoundingClientRect();
    const terminalRect = terminalSection.getBoundingClientRect();
    const offset = Math.max(0, terminalRect.top - loginRect.top);
    cachedPortalOffset = offset;
    rootStyle.setProperty("--portal-offset", `${offset}px`);
  }

  function grantAccessToken() {
    try {
      sessionStorage.setItem(AUTH_KEY, "granted");
    } catch (error) {
      console.warn("Unable to persist session token.", error);
    }
  }

  function revokeAccessToken() {
    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch (error) {
      console.warn("Unable to clear session token.", error);
    }
  }
});
