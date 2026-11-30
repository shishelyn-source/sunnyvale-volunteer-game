(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const prep = {
    step: 0,
    totalScore: 0,
    sectionScores: { outfit: 0, accessories: 0, bag: 0 },
    outfit: { top: null, trousers: null, shoes: null },
    accessories: new Set(),
    bag: new Set(),
    signedIn: false,
    register: { name: '', timeIn: '', timeOut: '' }
  };

  const outfitGroups = [
    {
      key: 'top', title: 'Choose a Top', folder: 'clothing',
      options: [
        { id: 'polo-shirt', name: 'Plain polo shirt', good: true, tip: 'Great choice! A clean, simple top is comfortable and suitable for a social activity.' },
        { id: 'cardigan', name: 'Simple cardigan', good: true, tip: 'Good choice! A neat, comfortable cardigan is suitable. Make sure sleeves do not get in the way.' },
        { id: 'graphic-tee', name: 'Distracting graphic T-shirt', good: false, tip: 'Choose a simple, appropriate top rather than clothing with distracting or unsuitable graphics.' },
        { id: 'loose-sleeve-top', name: 'Very loose sleeves', good: false, tip: 'Very loose sleeves may catch on objects or get in the way during activities. Choose something easier to move in.' }
      ]
    },
    {
      key: 'trousers', title: 'Choose Trousers', folder: 'clothing',
      options: [
        { id: 'smart-trousers', name: 'Smart trousers', good: true, tip: 'Good choice! These are neat and allow you to move comfortably.' },
        { id: 'chinos', name: 'Chinos', good: true, tip: 'Good choice! Chinos are a comfortable smart-casual option.' },
        { id: 'jeans', name: 'Clean plain jeans', good: true, tip: 'These may be suitable if the social hub allows jeans. Always check the local dress code.' },
        { id: 'dragging-trousers', name: 'Overlong trousers', good: false, tip: 'Trousers that drag on the floor can cause trips. Choose a suitable length.' }
      ]
    },
    {
      key: 'shoes', title: 'Choose Shoes', folder: 'clothing',
      options: [
        { id: 'trainers', name: 'Comfortable trainers', good: true, tip: 'Great choice! Comfortable, secure shoes with good grip help you move around safely.' },
        { id: 'flat-shoes', name: 'Flat closed shoes', good: true, tip: 'Good choice! Flat, closed-toe shoes are practical for moving around the hub.' },
        { id: 'heels', name: 'High heels', good: false, tip: 'High heels can make moving around less stable. Choose secure, comfortable footwear.' },
        { id: 'flip-flops', name: 'Flip-flops', good: false, tip: 'Flip-flops may slip off and leave toes exposed. Choose secure, closed-toe shoes.' }
      ]
    }
  ];

  const accessoryOptions = [
    { id: 'hair-tie', name: 'Hair tie', good: true, tip: 'Useful if you have long hair: keep it secured so it does not get in the way.' },
    { id: 'id-badge', name: 'Issued ID badge', good: true, tip: 'Good choice if the social hub has already issued you an ID badge. Follow its instructions for wearing it.' },
    { id: 'no-jewellery', name: 'No extra jewellery', good: true, tip: 'A simple, practical choice. You do not need to wear jewellery to volunteer.' },
    { id: 'dangling-jewellery', name: 'Dangling jewellery', good: false, tip: 'Long dangling jewellery can catch on objects. Keep accessories simple and secure.' },
    { id: 'simple-watch', name: 'Simple watch (check policy)', good: null, tip: 'A watch may be fine in a social activity role, but follow the hub’s policy and remove it if required for hands-on care or hand hygiene.' }
  ];

  const bagOptions = [
    { id: 'mobile-phone', name: 'Mobile phone', good: true, tip: 'Useful for necessary contact. Keep it on silent and put it away during activities.' },
    { id: 'notebook', name: 'Notebook', good: true, tip: 'Useful if the organiser asks you to note down instructions or reminders.' },
    { id: 'pen', name: 'Pen', good: true, tip: 'A pen can be useful for notes or activity preparation if requested.' },
    { id: 'water-bottle', name: 'Water bottle', good: true, tip: 'Useful for staying hydrated. Keep it in the area the organiser tells you to use.' },
    { id: 'sweets', name: 'Sweets for residents', good: false, tip: 'Do not bring sweets to distribute without permission. Residents may have dietary or health needs.' },
    { id: 'gift-box', name: 'Personal gifts', good: false, tip: 'Do not bring gifts for residents unless the organiser has specifically approved this.' },
    { id: 'expensive-valuables', name: 'Expensive valuables', good: false, tip: 'Leave unnecessary valuables safely at home. Bring only what you need.' }
  ];

  const overlay = $('#prepOverlay');
  const content = $('#prepStepContent');
  const nextButton = $('#prepNext');
  const backButton = $('#prepBack');
  const feedback = $('#prepFeedback');

  function asset(folder, id) {
    return `./assets/${folder}/${id}.svg`;
  }

  function setFeedback(message, tone = '') {
    feedback.textContent = message;
    feedback.className = `prep-feedback${tone ? ' ' + tone : ''}`;
  }

  function updateScore() {
    prep.totalScore = prep.sectionScores.outfit + prep.sectionScores.accessories + prep.sectionScores.bag;
    $('#prepScore').textContent = prep.totalScore > 0 ? `+${prep.totalScore}` : String(prep.totalScore);
  }

  function updateSummary() {
    const selected = [];
    for (const group of outfitGroups) {
      const choice = group.options.find(o => o.id === prep.outfit[group.key]);
      if (choice) selected.push({ name: choice.name, src: asset(group.folder, choice.id) });
    }
    for (const id of prep.accessories) {
      const o = accessoryOptions.find(x => x.id === id);
      if (o) selected.push({ name: o.name, src: asset('accessories', id) });
    }
    for (const id of prep.bag) {
      const o = bagOptions.find(x => x.id === id);
      if (o) selected.push({ name: o.name, src: asset('items', id) });
    }
    $('#prepSummary').innerHTML = selected.length
      ? `<div class="prep-summary-list">${selected.map(item => `<div class="prep-summary-item"><img src="${item.src}" alt=""><span>${item.name}</span></div>`).join('')}</div>`
      : "Let's get ready for your first day!";
  }

  function updateProgress() {
    document.querySelectorAll('[data-progress]').forEach(node => {
      const n = Number(node.dataset.progress);
      node.classList.toggle('active', n === prep.step);
      node.classList.toggle('done', n < prep.step);
    });
  }

  function setHeader(eyebrow, title, description) {
    $('#prepEyebrow').textContent = eyebrow;
    $('#prepTitle').textContent = title;
    $('#prepDescription').textContent = description;
  }

  function optionCard(folder, option, selected, multi = false) {
    return `<button type="button" class="prep-option${selected ? (multi ? ' multi-selected' : ' selected') : ''}" data-option="${option.id}" aria-pressed="${selected ? 'true' : 'false'}">
      <img src="${asset(folder, option.id)}" alt="" onerror="this.style.visibility='hidden'">
      <strong>${option.name}</strong>
      ${option.good === null ? '<small class="item-tag">Check local policy</small>' : ''}
    </button>`;
  }

  function renderWelcome() {
    setHeader('WELCOME', "Alice's First Volunteering Day", 'Today is Alice’s first day at Sunnyvale Social Hub. Let’s get ready before leaving home.');
    content.innerHTML = `<div class="prep-welcome">
      <div class="prep-welcome-card"><h2>Ready for a new experience?</h2>
        <p>Alice is going to help at Sunnyvale Social Hub for the first time. Before she leaves, she needs to choose suitable clothes, prepare useful belongings and learn how to sign in.</p>
        <p><strong>Your mission:</strong> help Alice make sensible choices. You will receive feedback and earn or lose points for your confirmed selections.</p>
        <p class="register-hint">Every social hub may have different rules. The organiser’s instructions and local dress code always come first.</p>
      </div>
    </div>`;
    nextButton.textContent = "Let's Get Ready! →";
    nextButton.hidden = false;
    backButton.hidden = true;
    setFeedback('First, choose a neat and comfortable outfit for Alice.');
  }

  function renderOutfit() {
    setHeader('STEP 1 OF 5', 'Choose Your Outfit', 'Choose one top, one pair of trousers and one pair of shoes for Alice.');
    content.innerHTML = `<div class="prep-groups">${outfitGroups.map(group => `<section class="prep-group"><h3>${group.title}</h3><div class="prep-options">${group.options.map(o => optionCard(group.folder, o, prep.outfit[group.key] === o.id)).join('')}</div><div class="prep-note" id="note-${group.key}">${prep.outfit[group.key] ? 'Choice selected. You can change it before confirming.' : 'Choose one option.'}</div></section>`).join('')}</div>`;
    content.querySelectorAll('[data-option]').forEach(button => button.addEventListener('click', () => {
      const group = outfitGroups.find(g => g.options.some(o => o.id === button.dataset.option));
      if (!group) return;
      prep.outfit[group.key] = button.dataset.option;
      renderOutfit();
      const choice = group.options.find(o => o.id === button.dataset.option);
      setFeedback(choice.tip, choice.good ? 'good' : 'bad');
      updateSummary();
    }));
    const complete = outfitGroups.every(g => !!prep.outfit[g.key]);
    nextButton.disabled = !complete;
    nextButton.textContent = 'Confirm Outfit →';
    nextButton.hidden = false;
    backButton.hidden = false;
    setFeedback(complete ? 'Your outfit is selected. Confirm it when you are happy with all three choices.' : 'Choose one item in each category: top, trousers and shoes.');
  }

  function renderAccessories() {
    setHeader('STEP 2 OF 5', 'Choose Accessories', 'Choose any accessories that are useful and suitable. Accessories are optional.');
    content.innerHTML = `<div class="prep-accessory-layout"><div><div class="prep-item-grid">${accessoryOptions.map(o => optionCard('accessories', o, prep.accessories.has(o.id), true)).join('')}</div><p class="prep-note">You do not need to wear jewellery. Only select an ID badge if the social hub has issued one. Check local rules about watches and jewellery.</p></div><aside class="prep-bag-preview"><img src="./assets/characters/alice.png" alt="Alice"><strong>Alice's accessories</strong><ul id="accessorySummary">${[...prep.accessories].map(id => `<li>${accessoryOptions.find(o => o.id === id)?.name || id}</li>`).join('') || '<li>Nothing selected</li>'}</ul></aside></div>`;
    content.querySelectorAll('[data-option]').forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.option;
      if (id === 'no-jewellery') {
        if (prep.accessories.has(id)) prep.accessories.delete(id);
        else { prep.accessories.clear(); prep.accessories.add(id); }
      } else {
        prep.accessories.delete('no-jewellery');
        if (prep.accessories.has(id)) prep.accessories.delete(id); else prep.accessories.add(id);
      }
      renderAccessories();
      const choice = accessoryOptions.find(o => o.id === id);
      setFeedback(choice.tip, choice.good === false ? 'bad' : choice.good === true ? 'good' : '');
      updateSummary();
    }));
    nextButton.disabled = false;
    nextButton.textContent = 'Confirm Accessories →';
    nextButton.hidden = false;
    backButton.hidden = false;
    setFeedback('Select any useful accessories. Leaving jewellery off is also a perfectly good choice.');
  }

  function renderBag() {
    setHeader('STEP 3 OF 5', 'Pack Your Bag', 'Select useful items for the day. You can click an item again to remove it.');
    content.innerHTML = `<div class="prep-bag-layout"><div><div class="prep-item-grid">${bagOptions.map(o => optionCard('items', o, prep.bag.has(o.id), true)).join('')}</div><p class="prep-note">Only bring what you need. Do not bring food or gifts for residents unless the organiser has approved them.</p></div><aside class="prep-bag-preview"><img src="./assets/items/backpack.svg" alt="Cartoon backpack"><strong>Inside Alice's bag</strong><ul id="bagSummary">${[...prep.bag].map(id => `<li>${bagOptions.find(o => o.id === id)?.name || id}</li>`).join('') || '<li>Bag is empty</li>'}</ul></aside></div>`;
    content.querySelectorAll('[data-option]').forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.option;
      if (prep.bag.has(id)) prep.bag.delete(id); else prep.bag.add(id);
      renderBag();
      const choice = bagOptions.find(o => o.id === id);
      setFeedback(choice.tip, choice.good ? 'good' : 'bad');
      updateSummary();
    }));
    nextButton.disabled = false;
    nextButton.textContent = 'Confirm My Bag →';
    nextButton.hidden = false;
    backButton.hidden = false;
    setFeedback('Choose the items Alice genuinely needs. You do not need to fill the bag.');
  }

  function registerPaperMarkup() {
    return `<div class="prep-register-layout"><form class="register-form" id="signInForm" novalidate>
      <label>Volunteer name<input id="volunteerName" name="name" type="text" maxlength="60" placeholder="Enter Alice's name" autocomplete="off" required></label>
      <label>Time In<input id="timeIn" name="timeIn" type="time" required></label>
      <div class="register-hint">Record the time you arrive. Time Out will be completed on the same register when the volunteering day has finished.</div>
      <button class="prep-btn prep-btn-green" type="submit">Sign In</button>
      <div class="register-error" id="signInError" role="alert"></div>
    </form><img class="prep-register-illustration" src="./assets/ui/register-paper.svg" alt="Illustration of a volunteer attendance register"></div>`;
  }

  function renderRegister() {
    setHeader('STEP 4 OF 5', 'Sign In at Sunnyvale', 'When Alice arrives, she should report to the organiser and complete the attendance register.');
    content.innerHTML = registerPaperMarkup();
    const timeInput = $('#timeIn');
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    timeInput.value = `${hh}:${mm}`;
    $('#signInForm').addEventListener('submit', event => {
      event.preventDefault();
      const name = $('#volunteerName').value.trim();
      const timeIn = $('#timeIn').value;
      const error = $('#signInError');
      error.textContent = '';
      if (!name) { error.textContent = 'Please enter the volunteer name.'; return; }
      if (!timeIn) { error.textContent = 'Please enter the arrival time.'; return; }
      prep.register = { name, timeIn, timeOut: '' };
      prep.signedIn = true;
      prep.step = 5;
      render();
    });
    nextButton.hidden = true;
    backButton.hidden = false;
    setFeedback('Sign in when Alice has arrived and is ready to meet the organiser.');
  }

  function renderReady() {
    setHeader('STEP 5 OF 5', 'All Ready, Alice!', 'Your preparation is complete. It is time to begin your first volunteering day.');
    content.innerHTML = `<div class="prep-ready"><img src="./assets/characters/alice.png" alt="Alice"><div><h2>You're ready to go!</h2><p><strong>${escapeHtml(prep.register.name)}</strong> has signed in at <strong>${escapeHtml(prep.register.timeIn)}</strong>.</p><p>Your preparation score:</p><div class="ready-score">${prep.totalScore > 0 ? '+' : ''}${prep.totalScore} points</div><p class="register-hint">Outfit: ${prep.sectionScores.outfit} · Accessories: ${prep.sectionScores.accessories} · Bag: ${prep.sectionScores.bag}</p><p>Remember to follow the organiser's instructions, ask if you are unsure, and respect each resident's choices.</p></div></div>`;
    nextButton.textContent = 'Enter Sunnyvale Social Hub →';
    nextButton.disabled = false;
    nextButton.hidden = false;
    backButton.hidden = true;
    setFeedback('Preparation complete. Your attendance record is signed in.');
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }

  function render() {
    updateScore();
    updateProgress();
    updateSummary();
    if (prep.step === 0) renderWelcome();
    else if (prep.step === 1) renderOutfit();
    else if (prep.step === 2) renderAccessories();
    else if (prep.step === 3) renderBag();
    else if (prep.step === 4) renderRegister();
    else renderReady();
  }

  function applyOutfitScore() {
    let score = 0;
    const feedbackLines = [];
    for (const group of outfitGroups) {
      const option = group.options.find(o => o.id === prep.outfit[group.key]);
      if (!option) continue;
      score += option.good ? 1 : -1;
      feedbackLines.push(`${group.title}: ${option.good ? '+1' : '-1'}`);
    }
    prep.sectionScores.outfit = score;
    updateScore();
    return feedbackLines.join(' · ');
  }

  function applyAccessoryScore() {
    let score = 0;
    for (const id of prep.accessories) {
      const option = accessoryOptions.find(o => o.id === id);
      if (option?.good === true) score += 1;
      else if (option?.good === false) score -= 1;
    }
    prep.sectionScores.accessories = score;
    updateScore();
  }

  function applyBagScore() {
    let score = 0;
    for (const id of prep.bag) {
      const option = bagOptions.find(o => o.id === id);
      if (option?.good) score += 1;
      else if (option) score -= 1;
    }
    prep.sectionScores.bag = score;
    updateScore();
  }

  function startExistingGame() {
    overlay.hidden = true;
    document.body.classList.remove('prep-open');
    if (typeof window.showIntro === 'function') window.showIntro();
    else console.error('Existing game intro function was not found.');
  }

  nextButton.addEventListener('click', () => {
    if (prep.step === 0) { prep.step = 1; render(); return; }
    if (prep.step === 1) {
      if (!outfitGroups.every(g => prep.outfit[g.key])) { setFeedback('Please choose one top, one pair of trousers and one pair of shoes.', 'bad'); return; }
      const detail = applyOutfitScore();
      prep.step = 2; render(); setFeedback(`Outfit confirmed. ${detail}`, prep.sectionScores.outfit === 3 ? 'good' : prep.sectionScores.outfit < 0 ? 'bad' : ''); return;
    }
    if (prep.step === 2) { applyAccessoryScore(); prep.step = 3; render(); setFeedback(`Accessories confirmed. ${prep.sectionScores.accessories > 0 ? 'You made practical choices.' : prep.sectionScores.accessories < 0 ? 'Some accessories may get in the way. Choose simple, secure items.' : 'No points were added or deducted. Check the hub’s local policy.'}`, prep.sectionScores.accessories > 0 ? 'good' : prep.sectionScores.accessories < 0 ? 'bad' : ''); return; }
    if (prep.step === 3) { applyBagScore(); prep.step = 4; render(); setFeedback(`Bag confirmed (${prep.sectionScores.bag > 0 ? '+' : ''}${prep.sectionScores.bag} points). Next, complete the arrival register.`, prep.sectionScores.bag > 0 ? 'good' : prep.sectionScores.bag < 0 ? 'bad' : ''); return; }
    if (prep.step === 5) { startExistingGame(); return; }
  });

  backButton.addEventListener('click', () => {
    if (prep.step <= 1 || prep.step === 5) return;
    prep.step -= 1;
    render();
  });

  // Sign-out register is opened after the final garden challenge.
  window.showVolunteerSignOut = function showVolunteerSignOut() {
    const modal = $('#signOutOverlay');
    $('#signOutName').textContent = prep.register.name || '—';
    $('#signOutTimeIn').textContent = prep.register.timeIn || '—';
    $('#signOutTime').value = '';
    $('#signOutTime').disabled = false;
    $('#signOutError').textContent = '';
    $('#signOutSuccess').hidden = true;
    $('#signOutSubmit').hidden = false;
    modal.hidden = false;
  };

  $('#signOutSubmit').addEventListener('click', () => {
    const timeOut = $('#signOutTime').value;
    const error = $('#signOutError');
    error.textContent = '';
    if (!timeOut) { error.textContent = 'Please enter the time Alice leaves.'; return; }
    if (!prep.register.timeIn) { error.textContent = 'The sign-in time is missing. Please check the register.'; return; }
    const [inH, inM] = prep.register.timeIn.split(':').map(Number);
    const [outH, outM] = timeOut.split(':').map(Number);
    if (outH * 60 + outM <= inH * 60 + inM) { error.textContent = 'Time Out must be later than Time In on the same day.'; return; }
    prep.register.timeOut = timeOut;
    $('#signOutTime').disabled = true;
    $('#signOutSuccess').hidden = false;
    $('#signOutSubmit').hidden = true;
    $('#completedRegister').innerHTML = `<strong>Name:</strong> ${escapeHtml(prep.register.name)}<br><strong>Time In:</strong> ${escapeHtml(prep.register.timeIn)}<br><strong>Time Out:</strong> ${escapeHtml(prep.register.timeOut)}`;
  });

  $('#finishVolunteerDay').addEventListener('click', () => {
    $('#signOutOverlay').hidden = true;
    const title = document.querySelector('.intro h1');
    const subtitle = document.querySelector('.intro p');
    if (title) title.textContent = 'Volunteer Day Completed!';
    if (subtitle) subtitle.textContent = 'Thank you for helping at Sunnyvale Social Hub.';
    const task = $('#taskText');
    if (task) task.textContent = `Volunteer day completed. ${prep.register.name} signed out at ${prep.register.timeOut}.`;
    if (typeof window.showToast === 'function') window.showToast('Thank you for volunteering, ' + prep.register.name + '!');
  });

  // Keep the first view as the preparation room. The original social hub intro
  // is deliberately started only after the learner signs in and continues.
  render();
})();
