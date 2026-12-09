(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 3D page-turn navigation ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/^[\w-]+\.html$/.test(href) || a.target === '_blank') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (a.classList.contains('active')) { e.preventDefault(); return; }
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(function () { window.location.href = href; }, reduce ? 0 : 520);
  });
  window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });

  /* ---------- 3D tilt + glare on cards ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('.card, .tile, .editor').forEach(function (el) {
      el.classList.add('tilt');
      el.addEventListener('mousemove', function (ev) {
        var r = el.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width;
        var y = (ev.clientY - r.top) / r.height;
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 12) + 'deg) rotateY(' + ((x - 0.5) * 14) + 'deg) translateZ(14px)';
        el.style.setProperty('--mx', (x * 100) + '%');
        el.style.setProperty('--my', (y * 100) + '%');
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- Project detail modal with 3D scenes ---------- */
  var modal = document.getElementById('modal');
  if (!modal) return;

  var cubeFaces = ['🛍️', '🛒', '📦', '👤', '🗂️', '🗄️'];
  var scenes = {
    shop: '<div class="scene shop"><div class="cube">' +
      cubeFaces.map(function (f, i) { return '<span class="f f' + (i + 1) + '">' + f + '</span>'; }).join('') +
      '</div><div class="orbit"><span style="--a:0deg">🏷️</span><span style="--a:120deg">📦</span><span style="--a:240deg">🛍️</span></div><div class="floor" style="bottom:-150px"></div></div>',
    gesture: '<div class="scene gest"><div class="hand">🖐️</div><div class="beam"><i style="--d:0"></i><i style="--d:1"></i><i style="--d:2"></i></div><div class="bulb">💡</div><div class="floor"></div></div>',
    career: '<div class="scene steps"><div class="stairs">' +
      [0, 1, 2, 3, 4].map(function (i) { return '<div class="step" style="--i:' + i + '"><b></b><u></u></div>'; }).join('') +
      '<span class="flag">🏁</span></div><div class="floor" style="bottom:-30px"></div></div>',
    anemia: '<div class="scene pipe">' +
      ['Encode', 'Scale', 'PCA', 'Forest', 'Predict'].map(function (n, i) { return '<div class="pl" style="--i:' + i + '"><em>' + n + '</em></div>'; }).join('') +
      '<div class="drop">🩸</div><div class="floor" style="bottom:-40px"></div></div>'
  };

  var data = {
    shop: {
      title: 'E-Commerce Website', tag: 'Web · Full stack',
      sum: 'A full-featured online shopping application where users can browse products, manage a cart and place orders.',
      feat: ['Product browsing', 'Cart management', 'Order processing', 'User authentication', 'Product catalog management', 'Responsive, user-friendly interface'],
      flow: ['The front end is built with HTML, CSS and JavaScript.', 'MySQL stores product, user and order data.', 'Authentication and catalog management complete the end-to-end shopping experience.'],
      stack: ['HTML', 'CSS', 'JavaScript', 'MySQL'],
      cap: 'Each face of the cube is a part of the shop: browse, cart, order, login, catalog and database.'
    },
    gesture: {
      title: 'Gesture-Controlled Home Automation', tag: 'Python · Hardware',
      sum: 'A touchless system that controls home appliances with hand gestures, making everyday control more convenient.',
      feat: ['Touchless operation', 'Gesture recognition using Python', 'Real-time control of physical appliances', 'Microcontroller-based hardware'],
      flow: ['A hand gesture is detected.', 'Python recognises and processes the movement.', 'The movement is translated into a control command.', 'The microcontroller switches the appliance.'],
      stack: ['Python', 'Microcontroller', 'Hardware Integration'],
      cap: 'A gesture becomes a signal that travels across and switches the bulb on.'
    },
    career: {
      title: 'Career Planner', tag: 'Java · Full stack',
      sum: 'A full-stack application that helps students plan their academic and career paths.',
      feat: ['Academic and career path planning', 'User data management', 'Career-path logic in the back end', 'Interactive, user-friendly planning experience'],
      flow: ['The back end is built with Java.', 'MySQL manages user data and career-path logic.', 'The front end gives students an interactive way to plan.'],
      stack: ['Java', 'MySQL', 'Full Stack'],
      cap: 'Step by step, from where you are today up to your career goal.'
    },
    anemia: {
      title: 'Anemia AI', tag: 'Machine Learning',
      sum: 'A machine learning pipeline that predicts anemia from patient data.',
      feat: ['Encodes categorical inputs', 'Standardises features with StandardScaler', 'Reduces dimensions with PCA', 'Predicts with a Random Forest classifier'],
      flow: ['Patient Input', 'Encoding', 'StandardScaler', 'PCA', 'Random Forest', 'Prediction'],
      stack: ['Python', 'Scikit-learn', 'Machine Learning'],
      cap: 'A sample drop moves through each stage of the pipeline to reach the prediction.'
    }
  };

  var lastFocus = null;
  var closeBtn = modal.querySelector('.modal-close');

  function li(items) { return items.map(function (t) { return '<li>' + t + '</li>'; }).join(''); }

  function openModal(key, trigger) {
    var d = data[key]; if (!d) return;
    lastFocus = trigger;
    document.getElementById('m-stage').innerHTML = scenes[key];
    document.getElementById('m-cap').textContent = d.cap;
    document.getElementById('m-tag').textContent = d.tag;
    document.getElementById('m-title').textContent = d.title;
    document.getElementById('m-sum').textContent = d.sum;
    document.getElementById('m-feat').innerHTML = li(d.feat);
    document.getElementById('m-flow').innerHTML = li(d.flow);
    document.getElementById('m-stack').innerHTML = li(d.stack);
    modal.classList.remove('closing');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.add('closing');
    setTimeout(function () {
      modal.hidden = true;
      modal.classList.remove('closing');
      document.getElementById('m-stage').innerHTML = '';
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }, reduce ? 0 : 300);
  }

  document.querySelectorAll('[data-project]').forEach(function (card) {
    card.addEventListener('click', function () { openModal(card.dataset.project, card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card.dataset.project, card); }
    });
  });
  modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }
  });
})();
