// Лендинги sotto: заявка на доступ, видео и цели Метрики. Без зависимостей.
(function () {
  "use strict";
  // Начало визита в этой вкладке сохраняется при переходах и перезагрузке.
  const entered = Math.floor(performance.timeOrigin || Date.now());
  window.sottoVisitStart = entered;
  try {
    const key = 'sotto.visitStart';
    const saved = Number(sessionStorage.getItem(key));
    if (Number.isSafeInteger(saved) && saved > 0 && saved <= entered) {
      window.sottoVisitStart = saved;
    } else {
      sessionStorage.setItem(key, String(entered));
    }
  } catch { /* Без хранилища таймер работает до перезагрузки. */ }

  var cfg = window.SOTTO || {};
  const consent = document.querySelector('#analytics');
  const key = 'sotto.analytics';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  function enableMetrics(){
    if (window.ym || !cfg.metrika) return;
    const ym = window.ym = function(){ (ym.a = ym.a || []).push(arguments); };
    ym.l = Date.now();
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + cfg.metrika;
    document.head.append(tag);
    ym(cfg.metrika, 'init', {clickmap:true, accurateTrackBounce:true, webvisor:false});
  }
  if(choice === 'yes') enableMetrics();
  if(consent) {
    consent.hidden = Boolean(choice);
    const settings = document.querySelector('.prefs') || document.createElement('button');
    if(!settings.isConnected){
      settings.className='prefs';
      settings.textContent='Настройки аналитики';
      consent.after(settings);
    }
    settings.onclick = () => {
      consent.hidden=false;
      consent.querySelector('button').focus();
    };
    consent.querySelectorAll('button').forEach(button => button.onclick = () => {
      choice=button.dataset.choice;
      try { localStorage.setItem(key,choice); } catch {}
      consent.hidden=true;
      if(choice==='yes') enableMetrics();
      else if(window.ym) {
        window.ym(cfg.metrika,'destruct');
        window.ym=undefined;
      }
    });
  }

  // Цель Яндекс Метрики, если счётчик подключён.
  function goal(name, params) {
    if (cfg.metrika && typeof window.ym === "function") {
      try { window.ym(cfg.metrika, "reachGoal", name, params || {}); } catch (e) {}
    }
  }

  // Метки рекламы запоминаются с первого захода: человек может прийти по
  // рекламе, уйти и вернуться напрямую — заявка всё равно скажет откуда.
  var utm = {};
  try {
    var q = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) {
      if (q.get(k)) utm[k] = q.get(k).slice(0, 120);
    });
    if (choice !== 'yes') utm = {};
    else if (Object.keys(utm).length) localStorage.setItem("sotto.utm", JSON.stringify(utm));
    else utm = JSON.parse(localStorage.getItem("sotto.utm") || "{}");
  } catch (e) {}

  // Партнёрская ссылка (?ref=код): код помним и передаём в кабинет — там
  // новый аккаунт закрепится за пригласившим. В заявке — меткой utm_ref.
  var ref = "";
  try {
    var r = new URLSearchParams(location.search).get("ref");
    if (r && /^[a-z0-9]{4,16}$/i.test(r)) localStorage.setItem("sotto.ref", r.toLowerCase());
    ref = localStorage.getItem("sotto.ref") || "";
  } catch (e) {}
  if (ref) {
    utm.utm_ref = ref;
    document.querySelectorAll("a[href^='https://my.getsotto.ru']").forEach(function (a) {
      var u = new URL(a.href);
      u.searchParams.set("ref", ref);
      a.href = u.toString();
    });
  }

  // Компьютер посетителя — по браузеру. С телефона не угадать, там остаётся
  // Windows: человек поправит сам.
  var OS_NAMES = { windows: "Windows", mac: "Mac", linux: "Linux" };
  function guessOs() {
    var ua = "";
    try { ua = ((navigator.userAgentData && navigator.userAgentData.platform) || "") + " " + (navigator.userAgent || ""); } catch (e) {}
    if (/android|iphone|ipad/i.test(ua)) return "windows";
    if (/mac/i.test(ua)) return "mac";
    if (/linux|x11|cros/i.test(ua)) return "linux";
    return "windows";
  }

  // ---- заявка ----
  document.querySelectorAll("form[data-lead]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var button = form.querySelector("button[type=submit]");
    // Не Windows — обещаем не установщик, а весть о версии для своей системы.
    var card = form.closest(".card") || document;
    var osField = form.querySelector("select[name=os]");
    function showOs() {
      var os = osField ? osField.value : "windows";
      card.querySelectorAll("[data-os]").forEach(function (li) {
        li.hidden = (li.dataset.os === "windows") !== (os === "windows");
      });
      card.querySelectorAll("[data-os-name]").forEach(function (n) { n.textContent = OS_NAMES[os] || "Mac"; });
    }
    if (osField) {
      osField.value = guessOs();
      osField.addEventListener("change", showOs);
      showOs();
    }
    var started = false;
    form.addEventListener("input", function () {
      if (!started) { started = true; goal("lead_start"); }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      if (data.get("website")) return; // поле-ловушка для ботов
      var body = {
        contact: String(data.get("contact") || "").trim(),
        name: String(data.get("name") || "").trim(),
        scenario: String(data.get("scenario") || ""),
        comment: String(data.get("comment") || "").trim(),
        os: String(data.get("os") || ""),
        page: location.pathname,
        utm: utm,
        consent: !!data.get("consent")
      };
      if (!body.contact) { status.className = "form-status bad"; status.textContent = "Укажите почту или Telegram."; return; }
      if (!body.consent) { status.className = "form-status bad"; status.textContent = "Нужно согласие на обработку данных."; return; }
      button.disabled = true;
      status.className = "form-status";
      status.textContent = "Отправляю…";
      fetch(cfg.leadUrl || "/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }).then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        status.className = "form-status ok";
        status.textContent = body.os === "windows" || !body.os
          ? "Заявка отправлена. Проверьте указанный канал связи."
          : "Спасибо! Записали, что вы на " + OS_NAMES[body.os] + ".";
        form.reset();
        if (osField) { osField.value = body.os || guessOs(); showOs(); }
        goal("lead", { scenario: body.scenario, os: body.os });
      }).catch(function () {
        status.className = "form-status bad";
        status.textContent = "Не отправилось. Напишите нам: " + (cfg.contact || "почта в подвале страницы") + ".";
      }).then(function () { button.disabled = false; });
    });
  });

  // ---- видео: пока ролика нет — заставка вместо пустого плеера ----
  document.querySelectorAll(".video").forEach(function (box) {
    var video = box.querySelector("video");
    if (!video) return;
    var source = video.querySelector("source");
    var missing = function () { box.classList.add("missing"); };
    if (source) source.addEventListener("error", missing);
    video.addEventListener("error", missing);
    fetch(source ? source.src : video.src, { method: "HEAD" }).then(function (r) { if (!r.ok) missing(); }).catch(missing);
    video.addEventListener("play", function () { goal("video_play"); }, { once: true });
  });

  // ---- цели: дошли до тарифов, нажали «получить доступ» ----
  var plans = document.getElementById("pricing");
  if (plans && "IntersectionObserver" in window) {
    var seen = false;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting && !seen) { seen = true; goal("pricing_view"); } });
    }, { threshold: 0.15 }).observe(plans);
  }
  document.querySelectorAll("a[href*='/download/']").forEach(function (a) {
    a.addEventListener("click", function () { goal("download", { where: a.dataset.where || "" }); });
  });
  document.querySelectorAll("a[href='#access'], a[data-where^='plan-'], .actions a").forEach(function (a) {
    a.addEventListener("click", function () { goal("cta_click", { where: a.dataset.where || "" }); });
  });
})();

(() => {
  const menu=document.querySelector('#menu');
  const toggle=document.querySelector('#burger');
  function openMenu(on) {
    menu.classList.toggle('open',on);
    toggle.setAttribute('aria-expanded',String(on));
  }
  toggle.onclick=()=>openMenu(!menu.classList.contains('open'));
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))openMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)});
})();
