(() => {
  const loadAnalytics = () => {
    const script = document.createElement("script");
    script.src = "https://hm.baidu.com/hm.js?2c12e796e943c7a64d54380c1d2eee99";
    script.async = true;
    document.head.append(script);
  };

  const scheduleAnalytics = () => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(loadAnalytics, { timeout: 3000 });
    else window.setTimeout(loadAnalytics, 1);
  };

  window._hmt = window._hmt || [];
  if (document.readyState === "complete") scheduleAnalytics();
  else window.addEventListener("load", scheduleAnalytics, { once: true });
})();
