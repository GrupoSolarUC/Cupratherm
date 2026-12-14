const dashboardUrl = window.CUPRATHERM_DASHBOARD_URL;
if (dashboardUrl) {
  try {
    const url = new URL(dashboardUrl, document.baseURI);
    const sameOrigin = url.origin === window.location.origin;
    if (url.protocol === "https:" || (sameOrigin && url.protocol === "http:")) {
      const frame = document.querySelector("#dashboard-frame");
      const link = document.querySelector("#dashboard-link");
      frame.src = url.href;
      frame.hidden = false;
      link.href = url.href;
      link.hidden = false;
      document.querySelector("#dashboard-status").hidden = true;
    }
  } catch (error) {
    console.error("La URL configurada para el dashboard no es válida.", error);
  }
}
