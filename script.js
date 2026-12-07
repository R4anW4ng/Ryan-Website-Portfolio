// Ryan Wang · Portfolio. Progressive enhancement only: every section reads fine without JS.
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function isTyping(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  /* ---------------- section spy for the running header ---------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.runhead-nav a[href^="#"]'));
  if ("IntersectionObserver" in window && navLinks.length) {
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
        if (map[e.target.id]) map[e.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var targets = document.querySelectorAll(".log-entry, .note, .numbered li, .ledger, .index, .pull, .about-body");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (t) { t.classList.add("reveal"); io.observe(t); });
  }

  /* ---------------- terminal ---------------- */
  var out = document.getElementById("term-out");
  var form = document.getElementById("term-form");
  var input = document.getElementById("term-input");
  var state = document.getElementById("term-state");
  var history = [];
  var hIndex = -1;
  var busy = false;

  var DATA = {
    whoami: [
      "ryan.wang",
      "Year 2, Diploma in Enterprise Cloud Computing & Management, Republic Polytechnic",
      "Higher Nitec in Cyber & Network Security, ITE",
      "Based in Singapore · English, Mandarin (basic)"
    ],
    experience: [
      ["2025.11 → now    ", "IT Support · Hustle"],
      ["2024.10 → 2025.04", "Cybersecurity Freelance · TC Acoustic"],
      ["2024.04 → 2024.09", "Cybersecurity Specialist (intern) · TC Acoustic"],
      ["2022.11 → 2024.04", "Retail Salesworker · TC Acoustic"]
    ],
    ports: [
      ["22/tcp  ", "linux-admin       ", "RHEL · Red Hat SA I & II"],
      ["53/tcp  ", "networking        ", "Cisco CCNA · DevNet"],
      ["443/tcp ", "cloud             ", "AWS Cloud Foundations"],
      ["8080/tcp", "ci-cd             ", "Docker · Jenkins · Ansible"],
      ["8443/tcp", "endpoint-defense  ", "Bitdefender GravityZone"],
      ["9000/tcp", "security-awareness", "KnowBe4 · PhishER"],
      ["5432/tcp", "data              ", "SQL · MongoDB · Python"]
    ]
  };

  function line(parts, cls) {
    var p = document.createElement("p");
    if (cls) p.className = cls;
    (Array.isArray(parts) ? parts : [parts]).forEach(function (part) {
      if (typeof part === "string") { p.appendChild(document.createTextNode(part)); return; }
      var el = document.createElement(part.href ? "a" : "span");
      if (part.cls) el.className = part.cls;
      if (part.href) {
        el.href = part.href;
        if (/^https?:/.test(part.href)) { el.target = "_blank"; el.rel = "noopener noreferrer"; }
      }
      el.textContent = part.text;
      p.appendChild(el);
    });
    out.appendChild(p);
    return p;
  }
  function gap() { var d = document.createElement("div"); d.className = "gap"; out.appendChild(d); }
  function scrollDown() { out.scrollTop = out.scrollHeight; }
  function setState(s) {
    if (!state) return;
    state.textContent = s;
    state.classList.toggle("busy", s !== "idle");
  }

  function certsFor(issuer) {
    var items = Array.prototype.slice.call(document.querySelectorAll("#cert-list li"));
    return items.filter(function (li) { return !issuer || li.getAttribute("data-issuer") === issuer; })
      .map(function (li) {
        return [li.querySelector(".y").textContent, li.querySelector(".t").textContent, li.querySelector(".i").textContent];
      });
  }

  var ISSUERS = { cisco: "cisco", redhat: "redhat", "red-hat": "redhat", aws: "aws", google: "google", other: "other" };

  var COMMANDS = {
    help: function () {
      [["whoami", "who this is"], ["experience", "work history"], ["nmap skills", "scan for open skills"],
       ["certs [issuer]", "list certs · cisco, redhat, aws, google, other"], ["education", "schools"],
       ["contact", "how to reach me"], ["clear", "clear the screen"]].forEach(function (r) {
        line([{ text: (r[0] + "                ").slice(0, 16), cls: "ok" }, r[1]]);
      });
    },
    whoami: function () { DATA.whoami.forEach(function (l) { line(l); }); },
    experience: function () {
      DATA.experience.forEach(function (r) { line([{ text: r[0] + "  ", cls: "dim" }, r[1]]); });
      line([{ text: "→ full log: ", cls: "dim" }, { text: "#work", href: "#work" }]);
    },
    education: function () {
      line([{ text: "2025–28  ", cls: "dim" }, "Diploma, Enterprise Cloud Computing & Mgmt · Republic Polytechnic"]);
      line([{ text: "2023–25  ", cls: "dim" }, "Higher Nitec, Cyber & Network Security · ITE"]);
      line([{ text: "2019–22  ", cls: "dim" }, "N Levels · St Andrew's Secondary School"]);
    },
    certs: function (args) {
      var key = (args[0] || "").toLowerCase();
      if (key && !ISSUERS[key]) {
        line("certs: unknown issuer '" + args[0] + "'. Try cisco, redhat, aws, google or other.", "err");
        return;
      }
      var list = certsFor(ISSUERS[key]);
      list.forEach(function (c) { line([{ text: c[0] + "  ", cls: "dim" }, c[1], { text: "  · " + c[2], cls: "dim" }]); });
      line({ text: list.length + " result" + (list.length === 1 ? "" : "s"), cls: "dim" });
    },
    contact: function () {
      line(["email     ", { text: "ryanwangsw@gmail.com", href: "mailto:ryanwangsw@gmail.com" }]);
      line(["linkedin  ", { text: "linkedin.com/in/ryan-wang-10b439295", href: "https://www.linkedin.com/in/ryan-wang-10b439295" }]);
    },
    nmap: function (args, done) {
      var target = args.join(" ") || "skills";
      if (target !== "skills") {
        line("nmap: this shell only scans 'skills'. Try: nmap skills", "err");
        return;
      }
      line({ text: "Starting Nmap scan against skills.ryan.wang ...", cls: "dim" });
      var loading = line([{ text: "", cls: "skeleton" }]);
      scrollDown();
      setState("scanning");
      setTimeout(function () {
        loading.remove();
        line({ text: "PORT      SERVICE             EVIDENCE", cls: "dim" });
        DATA.ports.forEach(function (r) { line([r[0] + "  ", { text: "open ", cls: "ok" }, r[1] + "  ", { text: r[2], cls: "dim" }]); });
        line({ text: "Nmap done: 1 host up, " + DATA.ports.length + " open ports.", cls: "dim" });
        done();
      }, reduceMotion ? 50 : 900);
      return true; // async
    },
    sudo: function () { line("ryan is not in the sudoers file. This incident will be reported.", "err"); },
    ls: function () { line("about.txt  experience.log  certs/  contact.txt"); },
    clear: function () { out.textContent = ""; }
  };
  COMMANDS.skills = function () { return COMMANDS.nmap(["skills"], finish); };
  COMMANDS.exit = function () { line({ text: "Use Esc to leave the shell.", cls: "dim" }); };

  function finish() { busy = false; setState("idle"); gap(); scrollDown(); }

  function run(raw) {
    var cmdline = raw.trim();
    if (!cmdline || busy) return;
    history.unshift(cmdline);
    hIndex = -1;
    line([{ text: "$ ", cls: "p" }, cmdline]);
    var parts = cmdline.split(/\s+/);
    var name = parts[0].toLowerCase();
    var fn = COMMANDS[name];
    if (!fn) {
      line(name + ": command not found. Type help for the list.", "err");
      finish();
      return;
    }
    busy = true;
    var isAsync = fn(parts.slice(1), finish);
    if (!isAsync) {
      if (name === "clear") { busy = false; setState("idle"); return; }
      finish();
    }
  }

  if (out && form && input) {
    root.classList.remove("no-js");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      run(input.value);
      input.value = "";
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" && history.length) {
        e.preventDefault();
        hIndex = Math.min(hIndex + 1, history.length - 1);
        input.value = history[hIndex];
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        hIndex = Math.max(hIndex - 1, -1);
        input.value = hIndex === -1 ? "" : history[hIndex];
      } else if (e.key === "Escape") {
        input.blur();
      }
    });
    document.querySelectorAll(".cmd-suggest button").forEach(function (b) {
      b.addEventListener("click", function () { run(b.getAttribute("data-cmd")); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !isTyping(document.activeElement) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        document.getElementById("terminal").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        input.focus({ preventScroll: true });
      }
    });
  }

  /* ---------------- certifications: filter + search + empty state ---------------- */
  var certSection = document.getElementById("certifications");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var certs = Array.prototype.slice.call(document.querySelectorAll("#cert-list li"));
  var search = document.getElementById("cert-search");
  var countEl = document.getElementById("cert-count");
  var empty = document.getElementById("cert-empty");
  var list = document.getElementById("cert-list");
  var qEl = document.getElementById("cert-q");
  var filter = "all";

  certs.forEach(function (li) { var t = li.querySelector(".t"); t.setAttribute("data-label", t.textContent); });

  function highlight(el, q) {
    var label = el.getAttribute("data-label");
    el.textContent = "";
    if (!q) { el.textContent = label; return; }
    var i = label.toLowerCase().indexOf(q);
    if (i < 0) { el.textContent = label; return; }
    el.appendChild(document.createTextNode(label.slice(0, i)));
    var m = document.createElement("mark");
    m.textContent = label.slice(i, i + q.length);
    el.appendChild(m);
    el.appendChild(document.createTextNode(label.slice(i + q.length)));
  }

  function applyCerts() {
    var q = (search && search.value || "").trim().toLowerCase();
    var shown = 0;
    certs.forEach(function (li) {
      var t = li.querySelector(".t");
      var hay = (t.getAttribute("data-label") + " " + li.querySelector(".i").textContent + " " + li.querySelector(".y").textContent).toLowerCase();
      var ok = (filter === "all" || li.getAttribute("data-issuer") === filter) && (!q || hay.indexOf(q) !== -1);
      li.hidden = !ok;
      highlight(t, ok ? q : "");
      if (ok) shown++;
    });
    if (countEl) countEl.textContent = shown + " of " + certs.length;
    if (empty && list) {
      empty.hidden = shown !== 0;
      list.hidden = shown === 0;
      if (qEl) qEl.textContent = q || filter;
    }
  }

  function setFilter(f) {
    filter = f;
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-filter") === f)); });
    applyCerts();
  }

  chips.forEach(function (c) { c.addEventListener("click", function () { setFilter(c.getAttribute("data-filter")); }); });
  if (search) search.addEventListener("input", applyCerts);
  var reset = document.getElementById("cert-reset");
  if (reset) reset.addEventListener("click", function () { if (search) search.value = ""; setFilter("all"); if (search) search.focus(); });

  // keys 1–6 switch filters while focus or the viewport centre is inside the section
  document.addEventListener("keydown", function (e) {
    if (!certSection || isTyping(document.activeElement) || e.metaKey || e.ctrlKey || e.altKey) return;
    var n = parseInt(e.key, 10);
    if (!(n >= 1 && n <= chips.length)) return;
    var r = certSection.getBoundingClientRect();
    var mid = window.innerHeight / 2;
    if (certSection.contains(document.activeElement) || (r.top < mid && r.bottom > mid)) {
      setFilter(chips[n - 1].getAttribute("data-filter"));
    }
  });

  /* ---------------- StegoSprint decode demo ---------------- */
  var stego = document.getElementById("stego");
  var stegoBtn = document.getElementById("stego-btn");
  var stegoOut = document.getElementById("stego-result");
  if (stego && stegoBtn) {
    stegoBtn.addEventListener("click", function () {
      var on = !stego.classList.contains("decoded");
      stego.classList.toggle("decoded", on);
      stegoBtn.setAttribute("aria-pressed", String(on));
      stegoBtn.textContent = on ? "Hide it again" : "Decode this line";
      if (stegoOut) {
        var word = Array.prototype.map.call(stego.querySelectorAll("span"), function (s) { return s.textContent.charAt(0); }).join("");
        stegoOut.textContent = on ? "first letters → " + word + " · flag{acrostic_" + word.toLowerCase() + "}" : "";
      }
    });
  }

  /* ---------------- copy email ---------------- */
  var copyBtn = document.getElementById("copy-email");
  var copyStatus = document.getElementById("copy-status");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      function ok() {
        copyBtn.textContent = "Copied";
        if (copyStatus) copyStatus.textContent = "Address copied to clipboard.";
        setTimeout(function () { copyBtn.textContent = "Copy"; if (copyStatus) copyStatus.textContent = ""; }, 2200);
      }
      function fail() {
        if (copyStatus) copyStatus.textContent = "Couldn’t copy. Select the address instead.";
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(ok, fail);
      } else {
        fail();
      }
    });
  }
})();
