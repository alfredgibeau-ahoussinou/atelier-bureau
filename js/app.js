(function () {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

  const store = {
    key: "atelier.v1",
    read() {
      try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; }
    },
    write(patch) {
      const next = Object.assign(this.read(), patch);
      try { localStorage.setItem(this.key, JSON.stringify(next)); } catch (e) {}
      return next;
    }
  };

  const saved = store.read();
  const state = {
    route: "home",
    theme: saved.theme || "light",
    mailTab: saved.mailTab || "all",
    selected: null,
    tasks: saved.tasks || DB.tasks.map((t) => Object.assign({}, t)),
    mails: DB.mails.map((m) => Object.assign({}, m)),
    readIds: saved.readIds || [],
    starred: saved.starred || [],
    archived: saved.archived || []
  };

  state.mails.forEach((m) => {
    if (state.readIds.indexOf(m.id) > -1) m.unread = false;
    if (state.starred.indexOf(m.id) > -1) m.starred = true;
  });

  /* ---------- helpers ---------- */
  const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const DOW = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  function today() { return new Date(); }
  function dateFor(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d;
  }
  function longDate(d) {
    return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
  }
  function initials(name) {
    return String(name).split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  }
  function inbox() {
    return state.mails.filter((m) => state.archived.indexOf(m.id) === -1);
  }
  function unreadCount() { return inbox().filter((m) => m.unread).length; }
  function todayTasks() { return state.tasks.filter((t) => t.col === "today"); }
  function toast(msg) {
    const box = $("#toasts");
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 320); }, 2600);
  }
  function persist() {
    store.write({ theme: state.theme, mailTab: state.mailTab, tasks: state.tasks, readIds: state.readIds, starred: state.starred, archived: state.archived });
  }

  /* ---------- chrome ---------- */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#0E0E0F" : "#F2EEE6");
  }

  function paintChrome() {
    const route = state.route;
    $$(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.route === route));
    $("#unreadBadge").textContent = unreadCount();
    $("#taskBadge").textContent = todayTasks().length;
    $("#unreadBadge").style.display = unreadCount() ? "" : "none";
    $("#clock").textContent = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }

  /* ---------- views ---------- */
  const views = {};

  views.home = function () {
    const d = today();
    const unread = inbox().filter((m) => m.unread);
    const pro = inbox().filter((m) => m.account === "pro").length;
    const perso = inbox().length - pro;
    const eventsToday = DB.events.filter((e) => e.day === 0);
    const soon = inbox().slice(0, 4);

    return `
      <section class="hero">
        <div>
          <p class="date">${esc(longDate(d))} — ${esc(DB.user.city)}</p>
          <h1>Bonjour Alfred. Voici où en est votre journée.</h1>
          <p class="lede">Deux comptes mail, un agenda, des tâches et un suivi de trésorerie, réunis dans une seule vue. Rien à ouvrir ailleurs.</p>
        </div>
        <div class="hero-side">
          <span class="big">${unread.length} message${unread.length > 1 ? "s" : ""} à lire</span>
          <span class="mono muted">${todayTasks().length} tâches prévues aujourd'hui</span>
        </div>
      </section>

      <div class="grid cols-4">
        <article class="card tap" data-go="#/mail">
          <div class="card-top"><span class="eyebrow">Boîte unifiée</span><span class="delta up">${pro} pro</span></div>
          <p class="stat-num">${unread.length}<small>non lus</small></p>
          <p class="muted" style="margin:10px 0 0;font-size:13px">${perso} perso · ${pro} professionnel</p>
        </article>
        <article class="card tap" data-go="#/tasks">
          <div class="card-top"><span class="eyebrow">Tâches</span><span class="delta">${state.tasks.filter((t) => t.col !== "later").length} ouvertes</span></div>
          <p class="stat-num">${todayTasks().length}<small>aujourd'hui</small></p>
          <p class="muted" style="margin:10px 0 0;font-size:13px">${state.tasks.filter((t) => t.col === "today").slice(0, 1).map((t) => esc(t.title)).join("") || "Rien d'urgent"}</p>
        </article>
        <article class="card tap" data-go="#/money">
          <div class="card-top"><span class="eyebrow">Trésorerie</span><span class="delta down">déc.</span></div>
          <p class="stat-num">${money(DB.balancePro)}<small>PRODAY</small></p>
          <p class="muted" style="margin:10px 0 0;font-size:13px">Compte courant ${money(DB.balance)}</p>
        </article>
        <article class="card tap" data-go="#/jobs">
          <div class="card-top"><span class="eyebrow">Candidatures</span><span class="delta up">1 retour</span></div>
          <p class="stat-num">${DB.jobs.length}<small>suivies</small></p>
          <p class="muted" style="margin:10px 0 0;font-size:13px">Manpower Réau attend votre appel</p>
        </article>
      </div>

      <div class="split section-gap">
        <section class="card">
          <div class="card-top"><h2>À traiter</h2><a class="btn ghost small" href="#/mail">Tout voir</a></div>
          ${soon.length ? `<div class="rows">${soon.map((m) => rowHTML(m)).join("")}</div>` : `<p class="empty">Boîte vide.</p>`}
        </section>
        <div class="grid" style="gap:16px">
          <section class="card">
            <div class="card-top"><h2 style="font-size:17px">Aujourd'hui</h2><span class="mono muted">${eventsToday.length} événements</span></div>
            <ul class="timeline">
              ${eventsToday.sort((a, b) => a.start.localeCompare(b.start)).map((e) => `
                <li><span class="when">${esc(e.start)}</span><span>${esc(e.title)}<br><small class="muted">${esc(e.place)}</small></span></li>`).join("")}
            </ul>
            <a class="btn ghost small" href="#/agenda" style="margin-top:14px">Ouvrir l'agenda</a>
          </section>
          <section class="card">
            <div class="card-top"><h2 style="font-size:17px">Activité du compte pro</h2><span class="mono muted">6 mois</span></div>
            ${sparkline([320, 480, 410, 690, 540, 916], 220, 56)}
            <p class="muted" style="font-size:12.5px;margin:6px 0 0">Solde 915,73 € après le prélèvement LegalPlace.</p>
          </section>
        </div>
      </div>
    `;
  };

  function rowHTML(m) {
    const account = m.account === "pro" ? "PRODAY" : "Personnel";
    return `
      <article class="row ${m.unread ? "unread" : ""}" data-mail="${esc(m.id)}">
        <span class="bullet"></span>
        <div>
          <p class="r-title">${esc(m.from)} <span class="chip ${m.account === "pro" ? "pro" : "perso"}">${account}</span></p>
          <p class="r-sub">${esc(m.subject)} — ${esc(m.preview)}</p>
        </div>
        <span class="r-time">${esc(m.time)}</span>
      </article>`;
  }

  views.mail = function () {
    const tabs = [["all", "Tout"], ["unread", "Non lus"], ["pro", "PRODAY"], ["perso", "Personnel"], ["starred", "Suivis"]];
    let list = inbox();
    if (state.mailTab === "unread") list = list.filter((m) => m.unread);
    if (state.mailTab === "pro") list = list.filter((m) => m.account === "pro");
    if (state.mailTab === "perso") list = list.filter((m) => m.account === "perso");
    if (state.mailTab === "starred") list = list.filter((m) => m.starred);
    const current = list.find((m) => m.id === state.selected) || list[0];

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Boîte unifiée</p>
          <h1>Deux adresses, un seul fil.</h1>
        </div>
        <div class="actions">
          <a class="btn" href="#/accounts">Gérer les comptes</a>
          <button class="btn primary" data-compose>Écrire</button>
        </div>
      </div>
      <div class="mail-layout ${current ? "reading" : ""}">
        <div class="mail-list">
          <div class="mail-tools">
            ${tabs.map(([id, label]) => `<button class="tab ${state.mailTab === id ? "on" : ""}" data-tab="${id}">${label}</button>`).join("")}
          </div>
          <div class="mail-rows">
            ${list.length ? list.map((m) => `
              <article class="row ${m.unread ? "unread" : ""} ${current && current.id === m.id ? "selected" : ""}" data-mail="${esc(m.id)}">
                <span class="bullet"></span>
                <div>
                  <p class="r-title">${esc(m.from)} ${m.starred ? '<span class="mono" style="color:var(--accent)">suivi</span>' : ""}</p>
                  <p class="r-sub">${esc(m.subject)}</p>
                </div>
                <span class="r-time">${esc(m.time)}</span>
              </article>`).join("") : `<p class="empty">Aucun message dans cette vue.</p>`}
          </div>
        </div>
        <div class="reader">
          ${current ? readerHTML(current) : `<p class="empty">Sélectionnez un message.</p>`}
        </div>
      </div>
    `;
  };

  function readerHTML(m) {
    return `
      <div class="from">
        <div class="monogram">${esc(initials(m.from))}</div>
        <div>
          <p style="margin:0;font-size:14px">${esc(m.from)}</p>
          <p class="muted" style="margin:0;font-size:12px">${esc(m.mail)} · ${esc(m.time)}</p>
        </div>
        <span class="chip ${m.account === "pro" ? "pro" : "perso"}" style="margin-left:auto">${m.account === "pro" ? "PRODAY" : "Personnel"}</span>
      </div>
      <h2>${esc(m.subject)}</h2>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${m.labels.map((l) => `<span class="chip">${esc(l)}</span>`).join("")}</div>
      <div class="body">${esc(m.body)}</div>
      <div class="reader-actions">
        <button class="btn small" data-reply="${esc(m.id)}">Répondre</button>
        <button class="btn small" data-star="${esc(m.id)}">${m.starred ? "Ne plus suivre" : "Suivre"}</button>
        <button class="btn small" data-archive="${esc(m.id)}">Archiver</button>
      </div>
    `;
  }

  views.agenda = function () {
    const start = today();
    const days = Array.from({ length: 7 }, (_, i) => dateFor(i));
    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Agenda</p>
          <h1>Sept jours, deux vies.</h1>
          <p class="lede">Les événements personnels et professionnels sont distingués par la couleur du trait, jamais par une étiquette.</p>
        </div>
        <div class="actions"><button class="btn primary" data-newevent>Ajouter un événement</button></div>
      </div>
      <div class="week">
        ${days.map((d, i) => {
          const evs = DB.events.filter((e) => e.day === i).sort((a, b) => a.start.localeCompare(b.start));
          return `
            <div class="day ${i === 0 ? "today" : ""}">
              <div class="day-h"><span class="dow">${DOW[(d.getDay() + 6) % 7]}</span><span class="num">${d.getDate()}</span></div>
              ${evs.length ? evs.map((e) => `
                <div class="ev ${e.kind}" data-event="${esc(e.id)}">
                  <span class="t">${esc(e.start)} – ${esc(e.end)}</span>${esc(e.title)}
                </div>`).join("") : `<p class="muted" style="font-size:11.5px;margin:6px 0 0">Libre</p>`}
            </div>`;
        }).join("")}
      </div>
    `;
  };

  views.tasks = function () {
    const cols = [["today", "Aujourd'hui"], ["week", "Cette semaine"], ["later", "Plus tard"]];
    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Tâches</p>
          <h1>Ce qui reste à faire.</h1>
          <p class="lede">Glissez une carte d'une colonne à l'autre : l'ordre est conservé sur cet appareil.</p>
        </div>
        <div class="actions"><button class="btn primary" data-newtask>Nouvelle tâche</button></div>
      </div>
      <div class="kanban">
        ${cols.map(([id, label]) => {
          const items = state.tasks.filter((t) => t.col === id);
          return `
            <section class="kcol" data-col="${id}">
              <h3>${label}<span class="kcount">${items.length}</span></h3>
              ${items.map((t) => `
                <article class="task" draggable="true" data-task="${esc(t.id)}">
                  <h4>${esc(t.title)}</h4>
                  <div class="meta"><span class="due">${esc(t.due)}</span><span class="tag">${esc(t.tag)}</span></div>
                </article>`).join("")}
            </section>`;
        }).join("")}
      </div>
    `;
  };

  views.money = function () {
    const months = [["Juil", 320], ["Août", 480], ["Sept", 410], ["Oct", 690], ["Nov", 540], ["Déc", 916]];
    const max = Math.max.apply(null, months.map((m) => m[1]));
    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Finances</p>
          <h1>Deux comptes, une lecture claire.</h1>
          <p class="lede">Le compte courant personnel et la trésorerie de PRODAY, sans mélange.</p>
        </div>
        <div class="actions"><button class="btn" data-sync>Actualiser</button></div>
      </div>
      <div class="grid cols-2">
        <section class="card">
          <div class="card-top"><span class="eyebrow">PRODAY · compte pro</span><span class="delta up">à jour</span></div>
          <p class="stat-num">${money(DB.balancePro)}</p>
          <p class="muted" style="font-size:13px;margin:8px 0 0">Dernier mouvement : LegalPlace, 36,00 € le 15 décembre.</p>
          <div class="rule"></div>
          <div class="kv"><span>Entrées du mois</span><span>70,00 €</span></div>
          <div class="kv"><span>Sorties du mois</span><span>85,00 €</span></div>
          <div class="kv" style="border:0"><span>Solde projeté fin décembre</span><span>915,73 €</span></div>
        </section>
        <section class="card">
          <div class="card-top"><span class="eyebrow">Personnel · Revolut</span><span class="delta">hier</span></div>
          <p class="stat-num">${money(DB.balance)}</p>
          <p class="muted" style="font-size:13px;margin:8px 0 0">Allocation France Travail reçue ce matin : 528,00 €.</p>
          <div class="rule"></div>
          <div class="bars">
            ${months.map(([label, v]) => `<div class="bar" style="height:${Math.round((v / max) * 100)}%" title="${label} : ${v} €"><span>${label}</span></div>`).join("")}
          </div>
        </section>
      </div>

      <section class="card section-gap">
        <div class="card-top"><h2>Dernières opérations</h2><span class="mono muted">${DB.transactions.length} lignes</span></div>
        <table>
          <thead><tr><th>Libellé</th><th>Catégorie</th><th>Date</th><th style="text-align:right">Montant</th></tr></thead>
          <tbody>
            ${DB.transactions.map((t) => `
              <tr>
                <td>${esc(t.label)}</td>
                <td class="muted">${esc(t.cat)}</td>
                <td class="muted mono">${esc(t.day)}</td>
                <td style="text-align:right;font-family:var(--mono);color:${t.amount > 0 ? "var(--ok)" : "var(--ink)"}">${t.amount > 0 ? "+" : ""}${money(t.amount)}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </section>
    `;
  };

  views.jobs = function () {
    const counts = DB.jobs.reduce((acc, j) => { acc[j.status] = (acc[j.status] || 0) + 1; return acc; }, {});
    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Candidatures</p>
          <h1>Le suivi, sans tableur.</h1>
          <p class="lede">Chaque dépôt garde sa date, son statut et la prochaine action à faire.</p>
        </div>
        <div class="actions"><button class="btn primary" data-newjob>Nouvelle candidature</button></div>
      </div>
      <div class="grid cols-4" style="margin-bottom:22px">
        <div class="card"><p class="eyebrow">Déposées</p><p class="stat-num">${DB.jobs.length}</p></div>
        <div class="card"><p class="eyebrow">Retours</p><p class="stat-num">${counts.reply || 0}</p></div>
        <div class="card"><p class="eyebrow">En attente</p><p class="stat-num">${counts.wait || 0}</p></div>
        <div class="card"><p class="eyebrow">Écartées</p><p class="stat-num">${counts.no || 0}</p></div>
      </div>
      <section class="card">
        <table>
          <thead><tr><th>Poste</th><th>Agence</th><th>Date</th><th>Statut</th></tr></thead>
          <tbody>
            ${DB.jobs.map((j) => `
              <tr>
                <td>${esc(j.role)}</td>
                <td class="muted">${esc(j.org)}</td>
                <td class="mono muted">${esc(j.date)}</td>
                <td><span class="status ${j.status}">${esc(j.statusLabel)}</span></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </section>
    `;
  };

  views.accounts = function () {
    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Comptes</p>
          <h1>Ce qui est branché, ce qui reste à l'être.</h1>
          <p class="lede">Chaque service se connecte par autorisation, jamais par mot de passe stocké dans l'application.</p>
        </div>
        <div class="actions"><button class="btn" data-help>Comment ça marche</button></div>
      </div>
      <div class="grid cols-3">
        ${DB.accounts.map((a) => `
          <article class="card acct-card">
            <div class="acct-head">
              <span class="acct-svc">${esc(a.tone)}</span>
              <div>
                <h3>${esc(a.label)}</h3>
                <span class="mono muted">${esc(a.service)}</span>
              </div>
            </div>
            <p class="mail">${esc(a.mail)}</p>
            <div class="kv" style="border:0;padding:0"><span>Droits</span><span>${esc(a.scope)}</span></div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
              <span class="state ${a.state === "on" ? "on" : ""}"><i></i>${esc(a.stateLabel)}</span>
              <button class="btn small ${a.state === "on" ? "" : "primary"}" data-connect="${esc(a.id)}">${a.state === "on" ? "Gérer" : "Connecter"}</button>
            </div>
          </article>`).join("")}
      </div>
    `;
  };

  views.settings = function () {
    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Réglages</p>
          <h1>L'application, à votre main.</h1>
        </div>
      </div>
      <div class="grid cols-2">
        <section class="card">
          <h2 style="font-size:17px;margin-bottom:16px">Apparence</h2>
          <div class="kv"><span>Thème sombre</span>
            <label class="switch"><input type="checkbox" id="darkToggle" ${state.theme === "dark" ? "checked" : ""}><span class="track"></span></label>
          </div>
          <div class="kv"><span>Police d'affichage</span><span class="mono">Fraunces</span></div>
          <div class="kv" style="border:0"><span>Densité</span><span class="mono">Confort</span></div>
        </section>
        <section class="card">
          <h2 style="font-size:17px;margin-bottom:16px">Application</h2>
          <div class="kv"><span>Installation</span><span class="mono">Ajouter à l'écran d'accueil</span></div>
          <div class="kv"><span>Version</span><span class="mono">1.0.0</span></div>
          <div class="kv" style="border:0"><span>Données locales</span><button class="btn small" data-reset>Réinitialiser</button></div>
        </section>
      </div>
      <section class="card section-gap">
        <h2 style="font-size:17px;margin-bottom:6px">Passer sur l'App Store</h2>
        <p class="lede" style="margin-top:6px">Cette version est une application web installable : elle s'ajoute à l'écran d'accueil et fonctionne hors ligne. Pour l'App Store, il faut un compte développeur Apple, un projet natif et une revue ; les mêmes écrans et la même API peuvent être réutilisés.</p>
        <div style="display:flex;gap:8px;margin-top:16px"><button class="btn primary" data-store>Préparer la version iOS</button><button class="btn" data-help>Voir les prérequis</button></div>
      </section>
    `;
  };

  function sparkline(values, w, h) {
    const max = Math.max.apply(null, values), min = Math.min.apply(null, values);
    const step = w / (values.length - 1);
    const pts = values.map((v, i) => {
      const x = i * step;
      const y = h - ((v - min) / (max - min || 1)) * (h - 10) - 5;
      return x.toFixed(1) + "," + y.toFixed(1);
    });
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <polyline points="${pts.join(" ")}" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
      <polyline points="0,${h} ${pts.join(" ")} ${w},${h}" fill="var(--accent-soft)" stroke="none"/>
    </svg>`;
  }

  /* ---------- router ---------- */
  function render() {
    const hash = (location.hash || "#/home").replace(/^#\/?/, "");
    const name = hash.split("?")[0] || "home";
    state.route = views[name] ? name : "home";
    $("#view").innerHTML = views[state.route]();
    paintChrome();
    document.title = "Atelier — " + ({ home: "Vue d'ensemble", mail: "Boîte unifiée", agenda: "Agenda", tasks: "Tâches", money: "Finances", jobs: "Candidatures", accounts: "Comptes", settings: "Réglages" }[state.route] || "Atelier");
    window.scrollTo({ top: 0 });
  }

  /* ---------- interactions ---------- */
  document.addEventListener("click", function (ev) {
    const mailEl = ev.target.closest("[data-mail]");
    if (mailEl) {
      const m = state.mails.find((x) => x.id === mailEl.dataset.mail);
      if (m) {
        if (m.unread) {
          m.unread = false;
          if (state.readIds.indexOf(m.id) === -1) state.readIds.push(m.id);
          persist();
        }
        state.selected = m.id;
        if (state.route !== "mail") { location.hash = "#/mail"; }
        else { $("#view").innerHTML = views.mail(); paintChrome(); }
      }
      return;
    }

    const go = ev.target.closest("[data-go]");
    if (go) { location.hash = go.dataset.go; return; }

    const tab = ev.target.closest("[data-tab]");
    if (tab) {
      state.mailTab = tab.dataset.tab;
      persist();
      $("#view").innerHTML = views.mail();
      return;
    }

    const star = ev.target.closest("[data-star]");
    if (star) {
      const m = state.mails.find((x) => x.id === star.dataset.star);
      if (m) {
        m.starred = !m.starred;
        const i = state.starred.indexOf(m.id);
        if (m.starred && i === -1) state.starred.push(m.id);
        if (!m.starred && i > -1) state.starred.splice(i, 1);
        persist();
        toast(m.starred ? "Message suivi" : "Suivi retiré");
        $("#view").innerHTML = views.mail();
      }
      return;
    }

    const arch = ev.target.closest("[data-archive]");
    if (arch) {
      const id = arch.dataset.archive;
      if (state.archived.indexOf(id) === -1) state.archived.push(id);
      state.selected = null;
      persist();
      toast("Message archivé");
      $("#view").innerHTML = views.mail();
      paintChrome();
      return;
    }

    const reply = ev.target.closest("[data-reply]");
    if (reply) {
      const m = state.mails.find((x) => x.id === reply.dataset.reply);
      openSheet("Répondre à " + m.from, `
        <p class="eyebrow">Brouillon</p>
        <textarea rows="8" style="width:100%;border:1px solid var(--rule);border-radius:10px;background:transparent;padding:12px;font-size:14px" placeholder="Votre réponse…"></textarea>
        <div style="display:flex;gap:8px;margin-top:14px"><button class="btn primary" data-fake-send>Envoyer</button><button class="btn" data-close-sheet>Annuler</button></div>
        <p class="muted" style="font-size:12px;margin-top:14px">L'envoi réel nécessite la connexion du compte dans l'onglet Comptes.</p>
      `);
      return;
    }

    const evEl = ev.target.closest("[data-event]");
    if (evEl) {
      const e = DB.events.find((x) => x.id === evEl.dataset.event);
      openSheet(e.title, `
        <p class="eyebrow">${e.kind === "pro" ? "Professionnel" : "Personnel"}</p>
        <div class="kv"><span>Date</span><span>${esc(longDate(dateFor(e.day)))}</span></div>
        <div class="kv"><span>Horaire</span><span>${esc(e.start)} – ${esc(e.end)}</span></div>
        <div class="kv" style="border:0"><span>Lieu</span><span>${esc(e.place)}</span></div>
      `);
      return;
    }

    const connect = ev.target.closest("[data-connect]");
    if (connect) {
      const a = DB.accounts.find((x) => x.id === connect.dataset.connect);
      openSheet(a.label, `
        <p class="eyebrow">${esc(a.service)}</p>
        <p class="lede">La connexion se fait par autorisation du fournisseur. L'application reçoit un jeton limité aux droits suivants : ${esc(a.scope.toLowerCase())}. Aucun mot de passe n'est stocké.</p>
        <div class="kv"><span>Compte</span><span class="mono">${esc(a.mail)}</span></div>
        <div class="kv" style="border:0"><span>État</span><span>${esc(a.stateLabel)}</span></div>
        <button class="btn primary" style="margin-top:16px" data-fake-connect>Lancer l'autorisation</button>
      `);
      return;
    }

    if (ev.target.closest("[data-help]")) { openSheet("Prérequis", helpHTML()); return; }
    if (ev.target.closest("[data-store]")) { openSheet("Version iOS", storeHTML()); return; }
    if (ev.target.closest("[data-compose]")) { openSheet("Nouveau message", composeHTML()); return; }
    if (ev.target.closest("[data-newevent]")) { openSheet("Nouvel événement", newEventHTML()); return; }
    if (ev.target.closest("[data-newtask]")) { openSheet("Nouvelle tâche", newTaskHTML()); return; }
    if (ev.target.closest("[data-newjob]")) { openSheet("Nouvelle candidature", newJobHTML()); return; }
    if (ev.target.closest("[data-sync]")) { toast("Comptes synchronisés à " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })); return; }
    if (ev.target.closest("[data-fake-send]")) { closeSheet(); toast("Brouillon enregistré, envoi à connecter"); return; }
    if (ev.target.closest("[data-fake-connect]")) { closeSheet(); toast("Autorisation à finaliser côté fournisseur"); return; }
    if (ev.target.closest("[data-close-sheet]")) { closeSheet(); return; }
    if (ev.target.closest("[data-close-palette]")) { closePalette(); return; }
    if (ev.target.closest("[data-reset]")) {
      localStorage.removeItem(store.key);
      state.readIds = []; state.starred = []; state.archived = []; state.tasks = DB.tasks.map((t) => Object.assign({}, t));
      state.mails = DB.mails.map((m) => Object.assign({}, m));
      toast("Données locales réinitialisées");
      render();
      return;
    }
  });

  document.addEventListener("change", function (ev) {
    if (ev.target.id === "darkToggle") {
      state.theme = ev.target.checked ? "dark" : "light";
      applyTheme(); persist();
    }
  });

  document.addEventListener("keydown", function (ev) {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
      ev.preventDefault(); openPalette(); return;
    }
    if (ev.key === "Escape") { closePalette(); closeSheet(); }
  });

  /* drag and drop */
  let dragId = null;
  document.addEventListener("dragstart", (ev) => {
    const t = ev.target.closest("[data-task]");
    if (!t) return;
    dragId = t.dataset.task;
    t.classList.add("dragging");
  });
  document.addEventListener("dragend", (ev) => {
    const t = ev.target.closest("[data-task]");
    if (t) t.classList.remove("dragging");
    $$(".kcol").forEach((c) => c.classList.remove("dragover"));
  });
  document.addEventListener("dragover", (ev) => {
    const col = ev.target.closest(".kcol");
    if (!col) return;
    ev.preventDefault();
    $$(".kcol").forEach((c) => c.classList.toggle("dragover", c === col));
  });
  document.addEventListener("drop", (ev) => {
    const col = ev.target.closest(".kcol");
    if (!col || !dragId) return;
    ev.preventDefault();
    const task = state.tasks.find((t) => t.id === dragId);
    if (task) {
      task.col = col.dataset.col;
      persist();
      toast("Tâche déplacée");
      render();
    }
    dragId = null;
  });

  /* ---------- sheet ---------- */
  const sheet = $("#sheet");
  function openSheet(title, html) {
    $("#sheetPanel").innerHTML = `<button class="icon-btn sheet-close" data-close-sheet aria-label="Fermer">✕</button><h2 style="font-size:24px;margin-bottom:16px">${esc(title)}</h2>${html}`;
    sheet.hidden = false;
  }
  function closeSheet() { sheet.hidden = true; }

  function helpHTML() {
    return `<p class="lede">Trois conditions techniques avant une mise en ligne réelle.</p>
      <div class="kv"><span>Google</span><span>Projet Cloud, écran de consentement validé</span></div>
      <div class="kv"><span>Domaine</span><span>URL fixe pour les redirections OAuth</span></div>
      <div class="kv" style="border:0"><span>Serveur</span><span>Échange des jetons, jamais côté navigateur</span></div>
      <p class="muted" style="font-size:12.5px;margin-top:16px">Sans ce serveur, l'application affiche les données de démonstration et les actions locales.</p>`;
  }
  function storeHTML() {
    return `<p class="lede">Ce qui est déjà prêt : interface, navigation, états hors ligne, installation sur l'écran d'accueil.</p>
      <div class="kv"><span>Compte développeur Apple</span><span>99 $ par an</span></div>
      <div class="kv"><span>Enveloppe</span><span>Capacitor ou projet Swift</span></div>
      <div class="kv"><span>Revue App Store</span><span>1 à 3 semaines</span></div>
      <div class="kv" style="border:0"><span>Politique de confidentialité</span><span>Obligatoire</span></div>`;
  }
  function composeHTML() {
    return `<div class="kv" style="border:0;padding:0 0 10px"><span>Depuis</span><span class="mono">alfred.ahoussinou@gmail.com</span></div>
      <input placeholder="À" style="width:100%;border:0;border-bottom:1px solid var(--rule);background:transparent;padding:10px 0;font-size:14px;outline:none">
      <input placeholder="Objet" style="width:100%;border:0;border-bottom:1px solid var(--rule);background:transparent;padding:10px 0;font-size:14px;outline:none;margin-bottom:10px">
      <textarea rows="8" placeholder="Message…" style="width:100%;border:1px solid var(--rule);border-radius:10px;background:transparent;padding:12px;font-size:14px"></textarea>
      <button class="btn primary" style="margin-top:14px" data-fake-send>Envoyer</button>`;
  }
  function newEventHTML() {
    return `<input placeholder="Titre" id="evTitle" style="width:100%;border:0;border-bottom:1px solid var(--rule);background:transparent;padding:10px 0;font-size:15px;outline:none;margin-bottom:10px">
      <div style="display:flex;gap:10px"><input type="date" style="flex:1;border:1px solid var(--rule);border-radius:8px;background:transparent;padding:9px"><input type="time" style="flex:1;border:1px solid var(--rule);border-radius:8px;background:transparent;padding:9px"></div>
      <button class="btn primary" style="margin-top:14px" data-fake-send>Créer</button>`;
  }
  function newTaskHTML() {
    return `<input placeholder="Intitulé de la tâche" id="taskTitle" style="width:100%;border:0;border-bottom:1px solid var(--rule);background:transparent;padding:10px 0;font-size:15px;outline:none;margin-bottom:10px">
      <select style="width:100%;border:1px solid var(--rule);border-radius:8px;background:transparent;padding:9px"><option>Aujourd'hui</option><option>Cette semaine</option><option>Plus tard</option></select>
      <button class="btn primary" style="margin-top:14px" data-fake-send>Ajouter</button>`;
  }
  function newJobHTML() {
    return `<input placeholder="Poste" style="width:100%;border:0;border-bottom:1px solid var(--rule);background:transparent;padding:10px 0;font-size:15px;outline:none;margin-bottom:10px">
      <input placeholder="Agence" style="width:100%;border:0;border-bottom:1px solid var(--rule);background:transparent;padding:10px 0;font-size:14px;outline:none;margin-bottom:10px">
      <button class="btn primary" data-fake-send>Enregistrer</button>`;
  }

  /* ---------- palette ---------- */
  const palette = $("#palette");
  let pIndex = [], pActive = 0, pResults = [];

  function buildIndex() {
    pIndex = [
      { kind: "Page", title: "Vue d'ensemble", sub: "Accueil", href: "#/home" },
      { kind: "Page", title: "Boîte unifiée", sub: "Messages des deux comptes", href: "#/mail" },
      { kind: "Page", title: "Agenda", sub: "Sept jours", href: "#/agenda" },
      { kind: "Page", title: "Tâches", sub: "Trois colonnes", href: "#/tasks" },
      { kind: "Page", title: "Finances", sub: "Comptes et opérations", href: "#/money" },
      { kind: "Page", title: "Candidatures", sub: "Suivi des dépôts", href: "#/jobs" },
      { kind: "Page", title: "Comptes", sub: "Connexions", href: "#/accounts" },
      { kind: "Page", title: "Réglages", sub: "Apparence et application", href: "#/settings" }
    ].concat(inbox().map((m) => ({ kind: "Mail", title: m.subject, sub: m.from + " · " + m.time, href: "#/mail", id: m.id })))
     .concat(state.tasks.map((t) => ({ kind: "Tâche", title: t.title, sub: t.due + " · " + t.tag, href: "#/tasks" })))
     .concat(DB.events.map((e) => ({ kind: "Agenda", title: e.title, sub: longDate(dateFor(e.day)) + " · " + e.start, href: "#/agenda" })));
  }

  function openPalette() {
    buildIndex();
    palette.hidden = false;
    const input = $("#paletteInput");
    input.value = "";
    filterPalette("");
    setTimeout(() => input.focus(), 30);
  }
  function closePalette() { palette.hidden = true; }

  function filterPalette(q) {
    const term = q.trim().toLowerCase();
    pResults = (term ? pIndex.filter((i) => (i.title + " " + i.sub).toLowerCase().indexOf(term) > -1) : pIndex).slice(0, 9);
    pActive = 0;
    paintPalette();
  }
  function paintPalette() {
    $("#paletteResults").innerHTML = pResults.length ? pResults.map((r, i) => `
      <div class="pres ${i === pActive ? "on" : ""}" data-pres="${i}">
        <span class="kind">${esc(r.kind)}</span>
        <div class="txt"><p>${esc(r.title)}</p><small>${esc(r.sub)}</small></div>
      </div>`).join("") : `<p class="empty">Aucun résultat.</p>`;
  }
  function runResult(r) {
    closePalette();
    if (r.id && r.kind === "Mail") {
      const m = state.mails.find((x) => x.id === r.id);
      if (m) { m.unread = false; state.selected = r.id; }
    }
    location.hash = r.href;
    if (r.kind === "Mail") setTimeout(() => { $("#view").innerHTML = views.mail(); }, 10);
  }

  $("#paletteInput").addEventListener("input", (e) => filterPalette(e.target.value));
  $("#paletteInput").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); pActive = Math.min(pActive + 1, pResults.length - 1); paintPalette(); }
    if (e.key === "ArrowUp") { e.preventDefault(); pActive = Math.max(pActive - 1, 0); paintPalette(); }
    if (e.key === "Enter" && pResults[pActive]) { e.preventDefault(); runResult(pResults[pActive]); }
  });
  $("#paletteResults").addEventListener("click", (e) => {
    const el = e.target.closest("[data-pres]");
    if (el) runResult(pResults[+el.dataset.pres]);
  });
  $("#searchTrigger").addEventListener("click", openPalette);
  $("#themeBtn").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme(); persist();
  });
  $("#avatarBtn").addEventListener("click", () => openSheet("Votre profil", `
    <p class="eyebrow">Compte principal</p>
    <h3 style="font-size:20px">${esc(DB.user.first)} ${esc(DB.user.last)}</h3>
    <p class="muted" style="font-size:13px">${esc(DB.user.role)} · ${esc(DB.user.city)}</p>
    <div class="kv" style="margin-top:14px"><span>Adresse personnelle</span><span class="mono">alfred.ahoussinou@gmail.com</span></div>
    <div class="kv" style="border:0"><span>Adresse professionnelle</span><span class="mono">contact@proday.fr</span></div>
    <a class="btn" href="#/settings" style="margin-top:16px">Ouvrir les réglages</a>
  `));
  $("#menuBtn").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  window.addEventListener("hashchange", () => {
    $("#sidebar").classList.remove("open");
    render();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  applyTheme();
  if (!location.hash) location.hash = "#/home";
  render();
  setInterval(() => { const c = $("#clock"); if (c) c.textContent = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); }, 30000);
})();
