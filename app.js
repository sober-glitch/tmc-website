/* The Modern Collaboratory — interactions.
   - sticky header + mobile nav
   - reveal-on-scroll
   - package buttons pre-fill the contact form
   - contact form: Netlify Forms when live on Netlify, mailto fallback elsewhere */
(function () {
  "use strict";

  /* Year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Header state */
  var header = document.querySelector(".site-header");
  var stickyBar = document.getElementById("sticky-bar");
  function onScroll() {
    var y = window.scrollY || 0;
    header.classList.toggle("scrolled", y > 8);
    if (stickyBar) {
      var show = y > 480;
      stickyBar.classList.toggle("show", show);
      stickyBar.setAttribute("aria-hidden", show ? "false" : "true");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("main-nav");
  function closeNav() {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Package buttons → pre-fill contact form */
  var pkgSelect = document.getElementById("package");
  var formCard = document.getElementById("form-card");
  document.querySelectorAll("[data-package]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (pkgSelect) pkgSelect.value = btn.getAttribute("data-package");
      var contact = document.getElementById("contact");
      if (contact) contact.scrollIntoView({ behavior: "smooth" });
      if (formCard) {
        formCard.classList.add("flash");
        setTimeout(function () { formCard.classList.remove("flash"); }, 1800);
      }
      var nameField = document.getElementById("f-name");
      setTimeout(function () { if (nameField) nameField.focus({ preventScroll: true }); }, 650);
    });
  });

  /* Contact form */
  var form = document.getElementById("contact-form");
  var success = document.getElementById("form-success");

  function isNetlify() {
    return /netlify\.(app|com)$/.test(location.hostname) ||
           document.documentElement.getAttribute("data-deploy") === "netlify";
  }

  function showSuccess() {
    if (form) form.hidden = true;
    if (success) { success.hidden = false; success.focus(); }
  }

  function mailtoFallback(data) {
    var lines = [
      "Name: " + (data.get("name") || ""),
      "Business: " + (data.get("business") || "-"),
      "Email: " + (data.get("email") || ""),
      "Phone/WhatsApp: " + (data.get("phone") || "-"),
      "Package: " + (data.get("package") || "unsure"),
      "",
      "Message:",
      (data.get("message") || "")
    ];
    var subject = "Website inquiry — " + (data.get("business") || data.get("name") || "New lead");
    var href = "mailto:themoderncollaboratory@gmail.com?subject=" +
      encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    window.location.href = href;
    if (success) {
      success.hidden = false;
      success.querySelector("h3").textContent = "Opening your email app…";
      success.querySelector("p").textContent =
        "If nothing opens, email us directly at themoderncollaboratory@gmail.com — we reply within 24 hours.";
      success.focus();
    }
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      /* honeypot */
      var hp = form.querySelector('[name="bot-field"]');
      if (hp && hp.value) { showSuccess(); return; }
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = new FormData(form);
      if (isNetlify()) {
        fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(data).toString()
        }).then(function (res) {
          if (res.ok) { showSuccess(); } else { mailtoFallback(data); }
        }).catch(function () { mailtoFallback(data); });
      } else {
        /* Local preview / non-Netlify hosting: hand off to the email client */
        mailtoFallback(data);
      }
    });
  }
})();
