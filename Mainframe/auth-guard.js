(() => {
  const AUTH_KEY = "mainframeAuth";
  const OPEN_PATH_PATTERNS = [/CampusKinowebnew/i];

  const isOpenPath = () => {
    const path = window.location.pathname;
    return OPEN_PATH_PATTERNS.some((pattern) => pattern.test(path));
  };

  if (isOpenPath()) {
    return;
  }

  try {
    if (sessionStorage.getItem(AUTH_KEY) === "granted") {
      return;
    }
  } catch (error) {
    console.warn("Session storage inaccessible, forcing landing redirect.", error);
  }

  const current = window.location.href;
  const mainframeIndex = current.indexOf("Mainframe/");
  const base =
    mainframeIndex !== -1
      ? current.substring(0, mainframeIndex)
      : current.substring(0, current.lastIndexOf("/") + 1);
  window.location.replace(`${base}index.html`);
})();
