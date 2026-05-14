(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var navToggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");
  var form = document.getElementById("contact-form");
  var formMessage = document.getElementById("form-message");
  var yearEl = document.getElementById("year");
  var roofSky = document.getElementById("roof-sky");
  var roofParallax = document.getElementById("roof-parallax");
  var liveWindow = document.getElementById("live-window");
  var podjezd = document.getElementById("podjezd");
  var lightSwitch = document.getElementById("light-switch");
  var buzzer = document.getElementById("buzzer");
  var intercom = document.getElementById("intercom");
  var entranceDoor = document.getElementById("entrance-door");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function setNavOpen(open) {
    if (!navToggle || !nav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
    var label = navToggle.querySelector(".visually-hidden");
    if (label) {
      label.textContent = open ? "Закрыть меню" : "Открыть меню";
    }
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!open);
    });

    nav.querySelectorAll("a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 720px)").matches) {
          setNavOpen(false);
        }
      });
    });
  }

  if (form && formMessage) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      formMessage.hidden = false;
      formMessage.classList.remove("form__message--ok", "form__message--err");

      if (!form.checkValidity()) {
        formMessage.classList.add("form__message--err");
        formMessage.textContent = "Проверьте обязательные поля и согласие на обработку данных.";
        return;
      }

      formMessage.classList.add("form__message--ok");
      formMessage.textContent = "Спасибо! Заявка принята (демо: отправка на сервер не настроена).";
      form.reset();
    });
  }

  /* Parallax header */
  if (!reduceMotion && roofSky && roofParallax) {
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY || 0;
        var skyShift = Math.min(y * 0.15, 40);
        var roofShift = Math.min(y * 0.08, 24);
        roofSky.style.transform = "translateY(" + skyShift * -1 + "px)";
        roofParallax.style.transform = "translateY(" + roofShift * -1 + "px)";
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 3D tilt cards */
  if (!reduceMotion) {
    document.querySelectorAll("[data-tilt-card]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        var rx = (-y * 8).toFixed(2);
        var ry = (x * 10).toFixed(2);
        card.style.transform = "perspective(700px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* Live window open */
  function toggleLiveWindow() {
    if (!liveWindow) return;
    var open = liveWindow.classList.toggle("is-open");
    liveWindow.setAttribute("aria-pressed", open ? "true" : "false");
    var hint = liveWindow.querySelector(".window-live__hint");
    if (hint) {
      hint.textContent = open ? "Клик — закрыть створку" : "Клик — открыть створку";
    }
  }

  if (liveWindow) {
    liveWindow.addEventListener("click", toggleLiveWindow);
    liveWindow.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleLiveWindow();
      }
    });
  }

  /* Podjezd light */
  if (lightSwitch && podjezd) {
    lightSwitch.addEventListener("click", function () {
      var on = lightSwitch.getAttribute("aria-pressed") === "true";
      var next = !on;
      lightSwitch.setAttribute("aria-pressed", next ? "true" : "false");
      podjezd.classList.toggle("podjezd--lit", next);
    });
  }

  /* Buzzer */
  if (buzzer && intercom) {
    buzzer.addEventListener("click", function () {
      intercom.classList.add("is-buzz");
      window.setTimeout(function () {
        intercom.classList.remove("is-buzz");
      }, 450);
    });
  }

  /* Door knock */
  function knockDoor() {
    if (!entranceDoor) return;
    entranceDoor.classList.remove("is-knock");
    void entranceDoor.offsetWidth;
    entranceDoor.classList.add("is-knock");
    window.setTimeout(function () {
      entranceDoor.classList.remove("is-knock");
    }, 500);
  }

  if (entranceDoor) {
    entranceDoor.addEventListener("click", knockDoor);
    entranceDoor.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        knockDoor();
      }
    });
  }

  /* Дым из трубы: ветер от курсора, клик / Enter — плотный выброс */
  var chimney = document.getElementById("chimney");
  var chimneySmoke = document.getElementById("chimney-smoke");

  if (!reduceMotion && chimney && chimneySmoke) {
    var maxPuffs = 16;
    var windPending = false;
    var lastMouseX = window.innerWidth * 0.5;

    function spawnPuff(strong) {
      var puff = document.createElement("span");
      puff.className = "chimney-smoke__puff";
      var w = 12 + Math.random() * 16;
      var drift = (Math.random() - 0.5) * 24;
      var rise = -(78 + Math.random() * 52);
      var dur = 2.6 + Math.random() * 1.8;
      if (strong) {
        w *= 1.2;
        dur *= 0.82;
        rise *= 1.1;
      }
      puff.style.setProperty("--puff-w", w + "px");
      puff.style.setProperty("--drift", drift + "px");
      puff.style.setProperty("--rise", rise + "px");
      puff.style.setProperty("--duration", dur + "s");
      chimneySmoke.appendChild(puff);
      window.setTimeout(function () {
        if (puff.parentNode) {
          puff.remove();
        }
      }, Math.ceil(dur * 1000) + 150);
      while (chimneySmoke.children.length > maxPuffs) {
        chimneySmoke.removeChild(chimneySmoke.firstChild);
      }
    }

    window.setInterval(function () {
      spawnPuff(false);
    }, 340);

    window.addEventListener(
      "mousemove",
      function (e) {
        lastMouseX = e.clientX;
        if (windPending) return;
        windPending = true;
        window.requestAnimationFrame(function () {
          var r = chimneySmoke.getBoundingClientRect();
          var cx = r.left + r.width * 0.5;
          var f = (lastMouseX - cx) / Math.max(window.innerWidth, 1);
          chimneySmoke.style.setProperty("--smoke-wind", f * 80 + "px");
          windPending = false;
        });
      },
      { passive: true }
    );

    function puffBurst() {
      for (var i = 0; i < 12; i++) {
        window.setTimeout(function () {
          spawnPuff(true);
        }, i * 32);
      }
    }

    chimney.addEventListener("click", function (e) {
      e.preventDefault();
      puffBurst();
    });

    chimney.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        puffBurst();
      }
    });
  }
})();
