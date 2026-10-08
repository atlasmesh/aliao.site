/* Matomo loader moved to external file for CSP compatibility. */
(function scheduleMatomo() {
  function loadMatomo() {
    window._paq = window._paq || [];
    window._paq.push(["trackPageView"]);
    window._paq.push(["enableLinkTracking"]);

    var u = "//tongji.atlasmesh.io/";
    window._paq.push(["setTrackerUrl", u + "matomo.php"]);
    window._paq.push(["setSiteId", "31"]);

    var d = document;
    var g = d.createElement("script");
    var s = d.getElementsByTagName("script")[0];
    g.async = true;
    g.src = u + "matomo.js";
    s.parentNode.insertBefore(g, s);
  }

  function schedule() {
    if ("requestIdleCallback" in window) window.requestIdleCallback(loadMatomo, { timeout: 3000 });
    else window.setTimeout(loadMatomo, 1);
  }

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
})();
