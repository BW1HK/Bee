(function () {
    var T = {
        uz: {
            title: "AI Yordamchi", lib: "Chatlar kutubxonasi", new: "+ Yangi suhbat", hello: "Salom! Nima haqida gaplashamiz?", sub: "Savol bering, men javob beraman.", ph: "Bugun sizga qanday yordam beray?", note: "AI xato qilishi mumkin. Muhim maʼlumotlarni tekshirib koʻring.", empty: "Hozircha saqlangan suhbat yoʻq.", untitled: "Yangi suhbat", del: "Oʻchirish", rate: "Juda koʻp soʻrov. Biroz kuting va qayta urinib koʻring.", denied: "AI ishlatish uchun ruxsat berilmadi.", err: "Xatolik yuz berdi. Qayta urinib koʻring.",
            sys: "Sen doʻstona va aniq javob beradigan AI yordamchisan. Foydalanuvchi qaysi tilda yozsa, shu tilda javob ber (asosan oʻzbek tilida). Javoblarni qisqa va tushunarli qil.",
            st: ["Menga oʻzbek tilida salom ber", "Python nima va nimaga kerak?", "Ish uchun motivatsion xat yozishda yordam ber"], next: "RU"
        },
        ru: {
            title: "AI Помощник", lib: "Библиотека чатов", new: "+ Новый чат", hello: "Здравствуйте! О чём поговорим?", sub: "Задайте вопрос, и я отвечу.", ph: "Чем я могу вам помочь сегодня?", note: "ИИ может ошибаться. Проверяйте важную информацию.", empty: "Сохранённых чатов пока нет.", untitled: "Новый чат", del: "Удалить", rate: "Слишком много запросов. Подождите немного и попробуйте снова.", denied: "Доступ к ИИ не разрешён.", err: "Произошла ошибка. Попробуйте ещё раз.",
            sys: "Ты дружелюбный AI-помощник, который отвечает чётко и по делу. Отвечай на том языке, на котором пишет пользователь (в основном по-русски). Делай ответы короткими и понятными.",
            st: ["Расскажи, что такое Python и зачем он нужен", "Помоги написать мотивационное письмо для работы", "Объясни простыми словами, как работает интернет"], next: "EN"
        },
        en: {
            title: "dev-core AI Assistant", lib: "Chat library", new: "+ New chat", hello: "Hello! What shall we talk about?", sub: "Ask a question and I’ll answer.", ph: "How can I help you today?", note: "AI can make mistakes. Check important information.", empty: "No saved chats yet.", untitled: "New chat", del: "Delete", rate: "Too many requests. Wait a moment and try again.", denied: "Permission to use AI was not granted.", err: "Something went wrong. Please try again.",
            sys: "You are a friendly AI assistant who answers clearly and accurately. Reply in the language the user writes in (mostly English). Keep answers short and easy to understand.",
            st: [], next: "UZ"
        }
    };
    T.uz.recent = 'Suhbatlar'; T.uz.local = 'Qurilmada saqlanadi';
    T.ru.recent = 'Чаты'; T.ru.local = 'Хранится на устройстве';
    T.en.recent = 'Conversations'; T.en.local = 'Saved on this device';
    T.uz.new = 'Yangi suhbat'; T.ru.new = 'Новый чат'; T.en.new = 'New chat';
    T.en.st = ['Say hello in English', 'Explain Python in simple terms', 'Help me write a job application'];
    var storageWarning = {
        uz: 'Saqlash amalga oshmadi. Brauzer xotirasini tekshiring.',
        ru: 'Не удалось сохранить. Проверьте хранилище браузера.',
        en: 'Could not save. Check browser storage.'
    };
    var $ = function (i) { return document.getElementById(i) };
    var log = $('log'), inp = $('in'), btn = $('send'), ls = $('ls'), dr = $('dr'), ov = $('ov');
    var lang = 'uz', chats = [], cur = null, busy = false, col = null;
    try {
        var s = JSON.parse(localStorage.getItem('bee_ai') || '{}');
        if (T[s.lang]) lang = s.lang;
        else if ((navigator.language || '').indexOf('ru') === 0) lang = 'ru';
        else if ((navigator.language || '').indexOf('en') === 0) lang = 'en';
        if (Array.isArray(s.chats)) chats = s.chats.filter(function (c) { return c && Array.isArray(c.msgs); });
        cur = Object.prototype.hasOwnProperty.call(s, 'cur') ? s.cur : (chats[0] && chats[0].id) || null;
        if (cur && !chat()) cur = null;
    } catch (e) { }
    function save() {
        try {
            localStorage.setItem('bee_ai', JSON.stringify({ lang: lang, chats: chats, cur: cur }));
            var warning = $('storage-warning'); if (warning) warning.hidden = true;
        } catch (e) {
            var warning = $('storage-warning');
            if (warning) { warning.textContent = storageWarning[lang]; warning.hidden = false; }
        }
    }
    function tr(k) { return T[lang][k] }
    function chat() { for (var i = 0; i < chats.length; i++)if (chats[i].id === cur) return chats[i]; return null }
    function statics() {
        document.documentElement.lang = lang; document.title = tr('title');
        [].forEach.call(document.querySelectorAll('[data-i]'), function (e) { e.textContent = tr(e.getAttribute('data-i')) });
        [].forEach.call(document.querySelectorAll('[data-ph]'), function (e) { e.placeholder = tr(e.getAttribute('data-ph')) });
        $('lg').textContent = lang.toUpperCase() + ' ▾';
    }
    function list() {
        var active = chat();
        $('chat-title').textContent = active ? (active.title || tr('untitled')) : tr('untitled');
        ls.innerHTML = '';
        if (!chats.length) { var e = document.createElement('div'); e.className = 'em'; e.textContent = tr('empty'); ls.appendChild(e); return; }
        chats.forEach(function (c) {
            var r = document.createElement('div'); r.className = 'it' + (c.id === cur ? ' on' : '');
            var b = document.createElement('button'); b.type = 'button'; b.className = 's'; b.textContent = c.title || tr('untitled'); b.onclick = function () { if (busy) return; cur = c.id; save(); draw(); list(); menu(false); };
            var x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.title = tr('del'); x.setAttribute('aria-label', tr('del'));
            x.onclick = function () { if (busy) return; chats = chats.filter(function (k) { return k.id !== c.id }); if (cur === c.id) cur = null; save(); draw(); list(); };
            r.appendChild(b); r.appendChild(x); ls.appendChild(r);
        });
    }
    function hero() {
        log.innerHTML = ''; col = null;
        var d = document.createElement('div'); d.className = 'hero';
        var l = document.createElement('div'); l.className = 'logo'; l.textContent = '⬢'; d.appendChild(l);
        var h = document.createElement('h2'); h.textContent = tr('hello'); d.appendChild(h);
        var p = document.createElement('p'); p.textContent = tr('sub'); d.appendChild(p);
        var suggestions = document.createElement('div'); suggestions.className = 'chips';
        tr('st').forEach(function (suggestion) {
            var b = document.createElement('button'); b.type = 'button'; b.textContent = suggestion;
            b.onclick = function () { if (busy) return; inp.value = suggestion; send(); };
            suggestions.appendChild(b);
        });
        d.appendChild(suggestions);
        log.appendChild(d);
    }
    function add(role, text) {
        var h = log.querySelector('.hero'); if (h) h.remove();
        if (!col) { col = document.createElement('div'); col.className = 'col'; log.appendChild(col); }
        var e, t;
        if (role === 'user') { e = document.createElement('div'); e.className = 'm u'; e.textContent = text; t = e; }
        else { e = document.createElement('div'); e.className = 'm b'; var l = document.createElement('span'); l.className = 'logo'; l.textContent = '⬢'; t = document.createElement('div'); t.className = 't'; t.textContent = text; e.appendChild(l); e.appendChild(t); }
        col.appendChild(e); log.scrollTop = log.scrollHeight; return t;
    }
    function draw() {
        var c = chat();
        if (!c || !c.msgs.length) { hero(); return; }
        log.innerHTML = ''; col = null;
        c.msgs.forEach(function (m) { add(m.role === 'user' ? 'user' : 'bot', m.content) });
    }
    var narrow = window.matchMedia('(max-width: 800px)');
    function syncDrawer() {
        var open = dr.classList.contains('o') && narrow.matches;
        dr.inert = narrow.matches && !open;
        $('mn').setAttribute('aria-expanded', String(open));
        if (!narrow.matches) { dr.classList.remove('o'); ov.classList.remove('o'); }
    }
    function menu(o) {
        var wasOpen = dr.classList.contains('o') && narrow.matches;
        dr.classList.toggle('o', o); ov.classList.toggle('o', o); syncDrawer();
        if (narrow.matches && o) $('cl').focus();
        else if (wasOpen) $('mn').focus();
    }
    var GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
    var geminiKey = '';
    try { geminiKey = (localStorage.getItem('bee_gemini_key') || '').trim(); } catch (e) { geminiKey = ''; }
    function rememberGeminiKey(key) {
        geminiKey = (key || '').trim();
        try { if (geminiKey) localStorage.setItem('bee_gemini_key', geminiKey); else localStorage.removeItem('bee_gemini_key'); } catch (e) { }
    }
    var geminiMessages = {
        uz: { prompt: 'Gemini API kalitingizni kiriting:', key: 'Gemini API kalitini tekshiring.', empty: 'Gemini bo‘sh javob qaytardi.', unavailable: 'Gemini hozir band (503). Birozdan keyin qayta urinib ko‘ring.', network: 'Gemini bilan aloqa o‘rnatilmadi. Internet va brauzer sozlamalarini tekshiring.', model: 'Gemini modeli topilmadi. Model nomini va API kaliti ruxsatlarini tekshiring.', invalid: 'Gemini so‘rovni qabul qilmadi. API sozlamalarini tekshiring.' },
        ru: { prompt: 'Введите ключ Gemini API:', key: 'Проверьте ключ Gemini API.', empty: 'Gemini вернул пустой ответ.', unavailable: 'Gemini временно перегружен (503). Повторите попытку позже.', network: 'Не удалось связаться с Gemini. Проверьте интернет и настройки браузера.', model: 'Модель Gemini не найдена. Проверьте её имя и доступ ключа.', invalid: 'Gemini отклонил запрос. Проверьте настройки API.' },
        en: { prompt: 'Enter your Gemini API key:', key: 'Check your Gemini API key.', empty: 'Gemini returned an empty response.', unavailable: 'Gemini is temporarily overloaded (503). Try again later.', network: 'Could not connect to Gemini. Check your internet and browser settings.', model: 'Gemini model not found. Check the model name and API access.', invalid: 'Gemini rejected the request. Check the API settings.' }
    };
    function apiError(code) { var e = new Error(code); e.code = code; return e; }
    function oldSteps(c) {
        if (Array.isArray(c.geminiSteps)) return c.geminiSteps.slice();
        return c.msgs.map(function (m) {
            return {
                type: m.role === 'user' ? 'user_input' : 'model_output',
                content: [{ type: 'text', text: m.content }]
            };
        });
    }
    function retryDelay(response, attempt) {
        var header = response && response.headers && response.headers.get('Retry-After');
        if (header) {
            var seconds = Number(header);
            var delay = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header) - Date.now();
            if (Number.isFinite(delay) && delay > 0) return delay <= 10000 ? delay : null;
        }
        return 700 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);
    }
    function pause(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
    function textHistory(steps) {
        return steps.filter(function (s) { return s.type === 'user_input' || s.type === 'model_output'; })
            .map(function (s) {
                return { type: s.type, content: (Array.isArray(s.content) ? s.content : [])
                    .filter(function (p) { return p.type === 'text'; })
                    .map(function (p) { return { type: 'text', text: p.text || '' }; }) };
            }).filter(function (s) { return s.content.length; });
    }
    async function askGemini(input, system, onFallback, historyModel) {
        if (!geminiKey) rememberGeminiKey(window.prompt(geminiMessages[lang].prompt) || '');
        if (!geminiKey) throw apiError('cancelled');
        var url = 'https://generativelanguage.googleapis.com/v1beta/interactions';
        var options = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey }
        };
        var res, model, usedInput;
        historyModel = GEMINI_MODELS.indexOf(historyModel) >= 0 ? historyModel : GEMINI_MODELS[0];
        var models = [historyModel].concat(GEMINI_MODELS.filter(function (m) { return m !== historyModel; }));
        for (var m = 0; m < models.length; m++) {
            model = models[m];
            if (m && onFallback) onFallback(model);
            usedInput = model === historyModel ? input : textHistory(input);
            options.body = JSON.stringify({ model: model, store: false, system_instruction: system, input: usedInput });
            for (var attempt = 0; attempt < 2; attempt++) {
                try { res = await fetch(url, options); }
                catch (e) { throw apiError('network'); }
                if ([500, 502, 503, 504].indexOf(res.status) === -1) break;
                var delay = retryDelay(res, attempt);
                if (delay === null) throw apiError(res.status === 503 ? 'unavailable' : 'invalid');
                if (attempt === 0) await pause(delay);
            }
            if ([500, 502, 503, 504].indexOf(res.status) === -1) break;
            if (m === models.length - 1) throw apiError(res.status === 503 ? 'unavailable' : 'invalid');
        }
        var data;
        try { data = await res.json(); } catch (e) { data = null; }
        if (!res.ok) {
            var message = data && data.error && (data.error.message || data.error) || '';
            if (res.status === 429) throw apiError('rate');
            if (res.status === 401 || /api.?key.*(invalid|not valid|expired)|(?:invalid|expired).*api.?key/i.test(String(message))) {
                rememberGeminiKey(''); throw apiError('key');
            }
            if (res.status === 403) { rememberGeminiKey(''); throw apiError('denied'); }
            if (res.status === 404) throw apiError('model');
            throw apiError('invalid');
        }
        if (!data) throw apiError('invalid');
        var steps = Array.isArray(data.steps) ? data.steps : [];
        var text = steps.filter(function (s) { return s.type === 'model_output'; })
            .map(function (s) {
                return (Array.isArray(s.content) ? s.content : [])
                    .filter(function (p) { return p.type === 'text'; })
                    .map(function (p) { return p.text || ''; }).join('');
            }).join('\n');
        if (!text.trim()) throw apiError('empty');
        return { text: text, model: model, input: usedInput, steps: steps.filter(function (s) { return s.type !== 'user_input'; }) };
    }
    async function send() {
        var t = inp.value.trim(); if (!t || busy) return;
        auto(t);
        var c = chat(), created = false;
        if (!c) {
            c = { id: String(Date.now()) + Math.random().toString(36).slice(2), title: t.slice(0, 48), msgs: [] };
            chats.unshift(c); cur = c.id; created = true;
        }
        var input = oldSteps(c).concat([{ type: 'user_input', content: [{ type: 'text', text: t }] }]);
        inp.value = ''; inp.style.height = 'auto';
        add('user', t);
        var el = add('bot', ''); el.innerHTML = '<i class="d"></i><i class="d"></i><i class="d"></i>';
        el.parentNode.classList.add('wait'); busy = true; btn.disabled = true;
        try {
            var result = await askGemini(input, tr('sys'), function (model) { el.textContent = model + '…'; }, c.geminiModel);
            c.msgs.push({ role: 'user', content: t }, { role: 'assistant', content: result.text });
            c.geminiSteps = result.input.concat(result.steps);
            c.geminiModel = result.model;
            el.textContent = result.text;
            chats = [c].concat(chats.filter(function (x) { return x.id !== c.id; }));
            save(); list();
        } catch (e) {
            if (created) { chats = chats.filter(function (x) { return x.id !== c.id; }); cur = null; }
            draw(); list();
            inp.value = t + (inp.value ? '\n' + inp.value : '');
            if (e.code !== 'cancelled') {
                var msg = e.code === 'rate' || e.code === 'denied' ? tr(e.code) :
                    geminiMessages[lang][e.code] || tr('err');
                add('bot', msg);
            }
        } finally {
            if (el.parentNode) el.parentNode.classList.remove('wait');
            busy = false; btn.disabled = false; inp.focus();
        }
    }
    function detect(t) {
        var cy = (t.match(/[А-Яа-яЁёЎўҚқҒғҲҳ]/g) || []).length, la = (t.match(/[a-zA-Z]/g) || []).length;
        if (cy > la && cy >= 2) return 'ru';
        if (la < 3) return null;
        var s = t.toLowerCase().replace(/[ʻʼ‘’`´]/g, "'"), w = s.match(/[a-z']+/g) || [];
        var U = /^(men|sen|biz|siz|bu|va|uchun|bilan|nima|nimaga|qanday|qaysi|yordam|menga|senga|ber|bering|yoz|yozing|salom|assalomu|alaykum|rahmat|ha|yoq|bor|emas|kerak|haqida|qil|qilish|iltimos|kim|qayer|qachon|nega|bugun|ish|ayt|aytib|tushuntir|bo'ladi|mumkin|lekin|bir|juda|yaxshi|necha|nechta|bilasan|bilasizmi|gapir|qalay|qalaysiz|nimalar)$/;
        var E = /^(the|is|are|what|how|why|who|when|where|you|your|and|to|of|in|for|with|can|could|please|hello|hi|my|me|i|a|an|this|that|it|do|does|write|explain|help|tell|about|have|will|would|should|thanks|thank|make|give|show|not|be|on|at|from|am|was|were)$/;
        var u = /[og]'/.test(s) ? 2 : 0, e = 0;
        w.forEach(function (x) { if (U.test(x)) u++; if (E.test(x)) e++; });
        return u > e ? 'uz' : e > u ? 'en' : null;
    }
    function auto(t) {
        if (busy) return;
        var d = detect(t);
        if (!d || d === lang) return;
        lang = d; save(); statics(); list(); var c = chat(); if (!c || !c.msgs.length) hero();
    }
    btn.onclick = send;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    inp.addEventListener('input', function () { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 160) + 'px'; if (inp.value.trim().length >= 4) auto(inp.value); });
    $('mn').onclick = function () { menu(true) }; $('cl').onclick = ov.onclick = function () { menu(false) };
    $('nw').onclick = function () { if (busy) return; cur = null; save(); draw(); list(); menu(false); inp.focus(); };
    var NM = { uz: "Oʻzbekcha", ru: "Русский", en: "English" }, lm = $('lm');
    function lmenu() { lm.innerHTML = '';['uz', 'ru', 'en'].forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'option'); b.textContent = NM[k] + (k === lang ? '  ✓' : ''); b.className = k === lang ? 'on' : ''; b.onclick = function () { if (busy) return; lang = k; save(); statics(); list(); var c = chat(); if (!c || !c.msgs.length) hero(); lm.classList.remove('o'); }; lm.appendChild(b); }); }
    $('lg').onclick = function (e) { e.stopPropagation(); lmenu(); lm.classList.toggle('o'); $('lg').setAttribute('aria-expanded', String(lm.classList.contains('o'))); };
    document.addEventListener('click', function () { lm.classList.remove('o'); $('lg').setAttribute('aria-expanded', 'false'); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (dr.classList.contains('o')) menu(false); lm.classList.remove('o'); $('lg').setAttribute('aria-expanded', 'false'); }
    });
    if (narrow.addEventListener) narrow.addEventListener('change', syncDrawer);
    else if (narrow.addListener) narrow.addListener(syncDrawer);
    syncDrawer(); statics(); list(); draw();
})();



