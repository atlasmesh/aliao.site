(function () {
  var bar = document.querySelector("[data-scroll-progress-bar]");
  var quickNav = document.querySelector("[data-quicknav]");
  if (!bar || !quickNav) return;

  var links = Array.prototype.slice.call(quickNav.querySelectorAll("a[href^='#'],a[data-target-id]"));
  var sections = links.map(function (link) {
    var id = link.getAttribute("data-target-id");
    if (!id) {
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) === "#") id = href.slice(1);
    }
    var el = id ? document.getElementById(id) : null;
    return el ? { id: id, el: el, link: link } : null;
  }).filter(Boolean);

  function updateProgress() {
    var scrollTop = window.scrollY || window.pageYOffset || 0;
    var total = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    var percent = Math.min(100, Math.max(0, (scrollTop / total) * 100));
    bar.style.width = percent.toFixed(2) + "%";
  }

  function updateActiveLink() {
    var scrollY = (window.scrollY || window.pageYOffset || 0) + (window.innerHeight * 0.32);
    var active = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].el.offsetTop <= scrollY) active = sections[i].id;
    }
    links.forEach(function (link) {
      var id = link.getAttribute("data-target-id");
      if (!id) {
        var href = link.getAttribute("href") || "";
        if (href.charAt(0) === "#") id = href.slice(1);
      }
      link.classList.toggle("is-active", id === active);
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateProgress();
      updateActiveLink();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
