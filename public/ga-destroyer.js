/* The Netlify snippet must not load any other GA or GTM scripts. */
(function () {
  window.sciworkConsentEnabled = true;
  const accepted = document.cookie.split(";").some(function (cookie) {
    return cookie.trim() === "__sciwork_is_cookie_consented=accepted";
  });
  const measurementId = document.currentScript?.dataset.measurementId;
  if (!accepted || !/^G-[A-Z0-9]+$/.test(measurementId || "")) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", measurementId);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);
})();
