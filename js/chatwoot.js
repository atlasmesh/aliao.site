(function (document) {
  "use strict";

  if (window.__aliaoChatwootLoaded) return;
  window.__aliaoChatwootLoaded = true;
  if (window.navigator && window.navigator.webdriver) return;

  var baseUrl = "https://desk.relaynet.io";
  window.chatwootSettings = {
    position: "right",
    type: "standard",
    launcherTitle: ""
  };

  var script = document.createElement("script");
  script.src = baseUrl + "/packs/js/sdk.js";
  script.async = true;
  script.onload = function () {
    window.chatwootSDK.run({
      websiteToken: "V3AK5EC3uvL6joSR1hwJFW1f",
      baseUrl: baseUrl
    });
  };
  document.head.appendChild(script);
})(document);
