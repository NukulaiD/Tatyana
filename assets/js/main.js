'use strict';
const CONFIG = {
  rsvp: {
    mode: 'whatsapp',                      
    whatsappPhone: '79644255374',                     
    formspreeEndpoint: 'https://formspree.io/f/XXXXXXXX',
    googleSheetsUrl: 'https://script.google.com/macros/s/XXXXXXXX/exec',
    telegram: {
      botToken: 'XXXXXXXX',
      chatId: 'XXXXXXXX'
    }
  },


  music: {
    volume: 0.45
  },
  event: {
    title: 'Юбилей · 4 января 2027',
    place: 'банкетный зал «Тап-Тал», ул. Лермонтова, 92, Якутск'
  }
};

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));


const audio = $('#bg-music');
const musicButton = $('#music-toggle');
let fadeFrame = null;

function updateMusicUI() {
  if (!audio || !musicButton) return;

  const playing = !audio.paused && !audio.ended;
  musicButton.classList.toggle('is-playing', playing);
  musicButton.classList.toggle('is-muted', !playing);
  musicButton.setAttribute('aria-pressed', String(playing));
  musicButton.setAttribute('aria-label', playing ? 'Выключить музыку' : 'Включить музыку');
}


function fadeVolume(target, duration = 1200) {
  if (!audio) return;

  if (fadeFrame) cancelAnimationFrame(fadeFrame);

  const from = audio.volume;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    audio.volume = Math.max(0, Math.min(1, from + (target - from) * progress));
    if (progress < 1) fadeFrame = requestAnimationFrame(step);
  };

  fadeFrame = requestAnimationFrame(step);
}

function playMusic() {
  if (!audio) return;

  audio.volume = 0;

  const promise = audio.play();

  if (promise && typeof promise.then === 'function') {
    promise
      .then(() => {
        fadeVolume(CONFIG.music.volume);
        updateMusicUI();
      })
      .catch(() => {
       updateMusicUI();
      });
  }
}

function toggleMusic() {
  if (!audio) return;

  if (audio.paused) {
    playMusic();
  } else {
    audio.pause();
    updateMusicUI();
  }
}

if (audio && musicButton) {
  audio.addEventListener('play', updateMusicUI);
  audio.addEventListener('pause', updateMusicUI);
  audio.addEventListener('ended', updateMusicUI);
  musicButton.addEventListener('click', toggleMusic);
  updateMusicUI();
}
const intro = $('#intro');
const introOpen = $('#intro-open');

if (intro) {
  document.body.classList.add('no-scroll');

  const openInvitation = () => {
    intro.classList.add('is-open');
    document.body.classList.remove('no-scroll');
    const title = $('.hero__title');
    if (title) title.focus({ preventScroll: true });

    playMusic();

    window.setTimeout(() => {
      intro.setAttribute('aria-hidden', 'true');
    }, 1000);
  };

  if (introOpen) {
    introOpen.addEventListener('click', openInvitation);
  }

  intro.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') openInvitation();
  });
}
const revealElements = $$('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -6% 0px'
  });

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

// ---------------------------------------------------------------------
// Просмотр фото (лайтбокс)
// ---------------------------------------------------------------------
const lightbox = $('#lightbox');
const lightboxImg = $('#lightbox-img');
const lightboxClose = $('#lightbox-close');
const lightboxTriggers = $$('[data-lightbox]');
let lastFocusedPhoto = null;

function openLightbox(src, alt, trigger) {
  if (!lightbox || !lightboxImg) return;
  lastFocusedPhoto = trigger || document.activeElement;
  lightboxImg.src = src;
  lightboxImg.alt = alt || 'Фотография';
  lightbox.hidden = false;
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  // force reflow then fade in
  void lightbox.offsetHeight;
  lightbox.classList.add('is-open');
  if (lightboxClose) lightboxClose.focus({ preventScroll: true });
}

function closeLightbox() {
  if (!lightbox || !lightboxImg) return;
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  window.setTimeout(() => {
    if (!lightbox.classList.contains('is-open')) {
      lightbox.hidden = true;
      lightboxImg.src = '';
      if (lastFocusedPhoto && typeof lastFocusedPhoto.focus === 'function') {
        lastFocusedPhoto.focus({ preventScroll: true });
      }
    }
  }, 350);
}

if (lightbox && lightboxTriggers.length) {
  lightboxTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const img = $('img', trigger);
      if (!img) return;
      openLightbox(img.currentSrc || img.src, img.alt, trigger);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });
}

// ---------------------------------------------------------------------
// Обратный отсчёт до события
// ---------------------------------------------------------------------
const countdown = $('#countdown');

function pluralRu(value, forms) {
  const n = Math.abs(value) % 100;
  const n10 = n % 10;
  if (n > 10 && n < 20) return forms[2];
  if (n10 > 1 && n10 < 5) return forms[1];
  if (n10 === 1) return forms[0];
  return forms[2];
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

if (countdown) {
  const target = new Date(countdown.dataset.target || '2027-01-04T17:00:00+09:00');
  const daysEl = $('#cd-days');
  const hoursEl = $('#cd-hours');
  const minutesEl = $('#cd-minutes');
  const secondsEl = $('#cd-seconds');
  const daysLabel = $('#cd-days-label');
  const hoursLabel = $('#cd-hours-label');
  const minutesLabel = $('#cd-minutes-label');
  const secondsLabel = $('#cd-seconds-label');
  const note = $('#countdown-note');
  let timerId = null;

  function renderCountdown() {
    const now = new Date();
    let diff = target.getTime() - now.getTime();

    if (diff <= 0) {
      daysEl.textContent = '0';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      daysLabel.textContent = 'дней';
      hoursLabel.textContent = 'часов';
      minutesLabel.textContent = 'минут';
      secondsLabel.textContent = 'секунд';
      note.textContent = 'Этот день уже наступил — будем рады видеть вас!';
      countdown.classList.add('is-finished');
      if (timerId) window.clearInterval(timerId);
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = String(days);
    hoursEl.textContent = pad2(hours);
    minutesEl.textContent = pad2(minutes);
    secondsEl.textContent = pad2(seconds);

    daysLabel.textContent = pluralRu(days, ['день', 'дня', 'дней']);
    hoursLabel.textContent = pluralRu(hours, ['час', 'часа', 'часов']);
    minutesLabel.textContent = pluralRu(minutes, ['минута', 'минуты', 'минут']);
    secondsLabel.textContent = pluralRu(seconds, ['секунда', 'секунды', 'секунд']);
  }

  renderCountdown();
  timerId = window.setInterval(renderCountdown, 1000);
}
const form = $('#rsvp-form');
const thanks = $('#thanks');
const thanksText = $('#thanks-text');
const thanksWhatsapp = $('#thanks-whatsapp');
const thanksNote = $('#thanks-note');
const editAnswer = $('#edit-answer');
const submitButton = $('#submit-btn');
const attendanceGroup = $('#attendance-group');
const formError = $('#form-error');

const STORAGE_KEY = 'rsvp-2027-01-04';
let lastWhatsappUrl = '';

const ATTENDANCE_LABELS = {
  yes: 'Я с удовольствием приду',
  no: 'К сожалению, не смогу'
};

function setFieldError(name, message) {
  const field = $('[data-field="' + name + '"]', form);
  if (!field) return;

  const error = $('.field__error', field);
  field.classList.toggle('has-error', Boolean(message));

  const input = $('input', field);
  if (input) {
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  if (error && message) error.textContent = message;
}

function clearErrors() {
  $$('.field', form).forEach((field) => {
    field.classList.remove('has-error');
    const input = $('input', field);
    if (input) input.removeAttribute('aria-invalid');
  });
  attendanceGroup.classList.remove('has-error');
  formError.textContent = '';
  formError.classList.remove('is-visible');
}
function getFormData() {
  const data = new FormData(form);

  return {
    firstName: String(data.get('firstName') || '').trim(),
    lastName: String(data.get('lastName') || '').trim(),
    attendance: String(data.get('attendance') || ''),
    attendanceLabel: ATTENDANCE_LABELS[String(data.get('attendance') || '')] || '',
    submittedAt: new Date().toISOString()
  };
}

function validate(data) {
  clearErrors();
  let valid = true;
  let firstInvalid = null;

  if (!data.firstName) {
    setFieldError('firstName', 'Пожалуйста, укажите имя');
    firstInvalid = firstInvalid || $('#firstName');
    valid = false;
  }

  if (!data.lastName) {
    setFieldError('lastName', 'Пожалуйста, укажите фамилию');
    firstInvalid = firstInvalid || $('#lastName');
    valid = false;
  }

  if (!data.attendance || !ATTENDANCE_LABELS[data.attendance]) {
    attendanceGroup.classList.add('has-error');
    formError.textContent = 'Пожалуйста, выберите один из вариантов ответа';
    formError.classList.add('is-visible');
    valid = false;
  }

  if (firstInvalid) {
    firstInvalid.focus({ preventScroll: false });
  } else if (!data.attendance) {
    const radio = $('input[name="attendance"]', form);
    if (radio) radio.focus({ preventScroll: false });
  }

  return valid;
}
function buildMessage(data) {
  return [
    'Анкета гостя — ' + CONFIG.event.title,
    '',
    'Имя: ' + data.firstName,
    'Фамилия: ' + data.lastName,
    'Присутствие: ' + data.attendanceLabel
  ].join('\n');
}

function buildWhatsAppLink(data) {
  let phone = String(CONFIG.rsvp.whatsappPhone || '').replace(/\D/g, '');


  if (phone.length === 11 && phone.charAt(0) === '8') {
    phone = '7' + phone.slice(1);
  }

  const text = encodeURIComponent(buildMessage(data));

  return phone.length >= 10
    ? 'https://wa.me/' + phone + '?text=' + text
    : 'https://api.whatsapp.com/send?text=' + text;
}



function saveLocally(data) {
  try {
    const previous = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const list = Array.isArray(previous) ? previous : [];


    const name = (data.firstName + ' ' + data.lastName).trim().toLowerCase();
    const index = list.findIndex((item) => (
      ((item.firstName || '') + ' ' + (item.lastName || '')).trim().toLowerCase() === name
    ));

    if (index >= 0) {
      list[index] = data;
    } else {
      list.push(data);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {

  }
}

function loadLastAnswer() {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(list) || !list.length) return;

    const last = list[list.length - 1];
    if (!$('#firstName') || !$('#lastName')) return;

    if (last.firstName) $('#firstName').value = last.firstName;
    if (last.lastName) $('#lastName').value = last.lastName;

    if (last.attendance) {
      const radio = $('input[name="attendance"][value="' + last.attendance + '"]', form);
      if (radio) {
        radio.checked = true;
        radio.closest('.choice').classList.add('is-checked');
      }
    }
  } catch (error) {
    
  }
}



async function sendToFormspree(data) {
  const endpoint = CONFIG.rsvp.formspreeEndpoint;

  if (!endpoint || endpoint.includes('XXXXXXXX')) {
    throw new Error('Не настроен адрес Formspree (formspreeEndpoint).');
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      name: data.firstName,
      surname: data.lastName,
      attendance: data.attendanceLabel,
      submittedAt: data.submittedAt,
      _subject: 'Анкета гостя — ' + CONFIG.event.title
    })
  });

  if (!response.ok) {
    throw new Error('Formspree вернул ошибку ' + response.status);
  }
}

async function sendToGoogleSheets(data) {
  const endpoint = CONFIG.rsvp.googleSheetsUrl;

  if (!endpoint || endpoint.includes('XXXXXXXX')) {
    throw new Error('Не настроен адрес Google Таблицы (googleSheetsUrl).');
  }

  await fetch(endpoint, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      name: data.firstName,
      surname: data.lastName,
      attendance: data.attendanceLabel,
      attendanceCode: data.attendance,
      submittedAt: data.submittedAt
    })
  });
}

async function sendToTelegram(data) {
  const { botToken, chatId } = CONFIG.rsvp.telegram;

  if (!botToken || botToken.includes('XXXXXXXX') || !chatId || chatId.includes('XXXXXXXX')) {
    throw new Error('Не настроены botToken и chatId для Telegram.');
  }

  const response = await fetch('https://api.telegram.org/bot' + botToken + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: buildMessage(data)
    })
  });

  if (!response.ok) {
    throw new Error('Telegram вернул ошибку ' + response.status);
  }
}

function showThanks(options = {}) {
  form.hidden = true;
  thanks.hidden = false;

  lastWhatsappUrl = options.whatsappUrl || '';

  if (lastWhatsappUrl) {
    thanksText.textContent = 'Мы открыли WhatsApp. Осталось нажать «Отправить» в чате — и Ваш ответ у юбиляра.';
    thanksWhatsapp.href = lastWhatsappUrl;
    thanksWhatsapp.hidden = false;
    thanksNote.hidden = false;
  } else {
    thanksText.textContent = 'Ваш ответ отправлен. Спасибо, что будете с нами в этот день!';
    thanksWhatsapp.hidden = true;
    thanksNote.hidden = true;
  }

  thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const title = $('#thanks-title');
  if (title) {
    window.setTimeout(() => title.focus({ preventScroll: true }), 150);
  }
}

function resetButton() {
  submitButton.disabled = false;
  submitButton.classList.remove('is-loading');
}

async function handleSubmit(event) {
  event.preventDefault();

  const data = getFormData();
  if (!validate(data)) return;

  submitButton.disabled = true;
  submitButton.classList.add('is-loading');
  formError.textContent = '';
  formError.classList.remove('is-visible');

  try {
    switch (CONFIG.rsvp.mode) {

      case 'whatsapp': {
        const url = buildWhatsAppLink(data);
        window.open(url, '_blank', 'noopener');
        saveLocally(data);
        showThanks({ whatsappUrl: url });
        break;
      }

      case 'formspree': {
        await sendToFormspree(data);
        saveLocally(data);
        showThanks();
        break;
      }

      case 'google-sheets': {
        await sendToGoogleSheets(data);
        saveLocally(data);
        showThanks();
        break;
      }

      case 'telegram': {
        await sendToTelegram(data);
        saveLocally(data);
        showThanks();
        break;
      }

      default: {
        throw new Error('Неизвестный режим отправки: ' + CONFIG.rsvp.mode);
      }
    }
  } catch (error) {
    console.error(error);

    formError.textContent =
      'Не удалось отправить ответ. Попробуйте ещё раз или напишите нам в WhatsApp.';
    formError.classList.add('is-visible');
  } finally {
    resetButton();
  }
}

if (form) {
  loadLastAnswer();

  form.addEventListener('submit', handleSubmit);
  $$('input', form).forEach((input) => {
    const clear = () => {
      if (input.type === 'radio') {
        attendanceGroup.classList.remove('has-error');
        formError.classList.remove('is-visible');
        $$('.choice', form).forEach((choice) => choice.classList.remove('is-checked'));
        const choice = input.closest('.choice');
        if (choice) choice.classList.add('is-checked');
      } else {
        const field = input.closest('.field');
        if (field) field.classList.remove('has-error');
      }
    };

    input.addEventListener('input', clear);
    input.addEventListener('change', clear);
  });


  $$('input[name="attendance"]', form).forEach((radio) => {
    radio.addEventListener('change', () => {
      $$('.choice', form).forEach((choice) => choice.classList.remove('is-checked'));
      const choice = radio.closest('.choice');
      if (choice) choice.classList.add('is-checked');
    });
  });

  if (editAnswer) {
    editAnswer.addEventListener('click', () => {
      thanks.hidden = true;
      form.hidden = false;
      clearErrors();
      resetButton();
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const firstName = $('#firstName');
      if (firstName) firstName.focus({ preventScroll: true });
    });
  }
}
