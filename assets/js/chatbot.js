(() => {
  const $ = id => document.getElementById(id);
  const panel = $('chatPanel');
  const launcher = $('chatLauncher');
  const log = $('chatLog');
  const form = $('chatForm');
  const input = $('chatInput');
  const send = $('chatSend');
  const modelButton = $('chatEnableModel');
  const modelStatus = $('chatModelStatus');
  let worker = null;
  let modelReady = false;
  let busy = false;
  let history = [];
  let requestId = 0;
  const pending = new Map();

  const guide = [
    { keys:['fall','fallen','fell','injur','hurt','slip','ground','跌倒','摔倒'], critical:true, text:'Stay with the resident, reassure them and contact the organiser or staff immediately. Do not try to lift or move them unless there is immediate danger and staff direct you. Follow the hub’s emergency procedures; trained staff will assess what help is needed.\n\nYou could say: “I’m here with you. I’m going to get a staff member to help.”' },
    { keys:['medicine','medication','tablet','pill','dose','prescription','药','药物','吃药'], critical:true, text:'A volunteer should not give or handle medication unless their role, training and authorisation explicitly allow it. Ask a staff member to help, and do not guess about medicine or doses.\n\nYou could say: “I’m not authorised to help with medication, but I’ll find a staff member for you.”' },
    { keys:['phone number','address','where do you live','personal information','private information','school','social media','contact detail','住址','电话号码','隐私'], critical:true, text:'Keep your personal contact, school and home details private. Stay friendly and continue chatting in the hub or through approved channels. Ask the organiser if you are unsure about a boundary.\n\nYou could say: “I keep those details private, but I’m happy to chat with you here.”' },
    { keys:['go home','wants to go home','want to go home','crying','angry','upset','distressed','回家','哭','生气'], critical:true, text:'Stay calm, listen and acknowledge how the resident feels. Do not argue or promise something you cannot control. Offer reassurance and promptly tell the organiser or a staff member, especially if the resident is distressed or may be unsafe.\n\nYou could say: “It sounds like you really want to be home. I’m here with you, and I’ll ask a staff member to come over.”' },
    {
      keys: ['食物', '零食', '饮料', '喂饭', '吞咽'],
      pattern: /\b(?:foods?|meals?|snacks?|refreshments?|drinks?|water|eat(?:ing)?|feed(?:ing)?|swallow(?:ing)?|sandwich(?:es)?|biscuits?|tea|coffee)\b/,
      critical: true,
      text: 'If a resident asks for food or a drink, acknowledge their request and check with the organiser first. You can bring an approved snack or drink if it is part of your volunteer role and staff confirm it is suitable for the resident’s allergies, diet and swallowing needs. If the resident needs help eating or drinking, ask staff to assist. Only help them eat or drink directly if you are trained and authorised.\n\nYou could say: “Of course, I’ll check with the organiser and see what we can bring you.”'
    },
    { keys:['repeat','repeatedly','same story','same question','again and again','repeating','重复','总是问'], critical:false, text:'Be patient. Listen as if it is the first time, respond kindly and avoid making the person feel embarrassed. They may enjoy telling a familiar story.' },
    { keys:['refuse','does not want','doesn’t want','no thank','decline','independence','拒绝','不想参加'], critical:false, text:'Respect their choice and independence. Do not pressure or force them to join in. You can leave the activity available and offer again later if it feels appropriate.' },
    { keys:['quiet','silent','not talking','does not talk','doesn’t talk','no conversation','不说话','安静'], critical:false, text:'Give them space and respect their preference. You can offer a gentle greeting or a simple choice, then let them enjoy the activity quietly. Check in later without pressure.' },
    { keys:['awkward','conversation starter','what should i say','start a conversation','small talk','尴尬','聊什么'], critical:false, text:'Try a simple, open question about what is happening now: “How are you finding the activity?” or “Would you like to tell me about that photo?” Listen, give them time and follow their lead. It is okay to have a quiet moment.' },
    { keys:['activity','activities','bingo','colouring','coloring','word search','what happens','活动','宾果'], critical:false, text:'The hub is a friendly place to connect and spend time together. Activities can include Word Search, Bingo, colouring, crafts, tea or coffee and relaxed conversation. Residents can choose what they would like to do.' },
    { keys:['purpose','what is a social hub','why does it exist','what is the hub','养老院','social hub'], critical:false, text:'A social hub gives older people a welcoming place to connect, chat, join activities and feel part of a community. The goal is companionship and belonging, while respecting each person’s choices and independence.' },
    { keys:['boundary','boundaries','private','friend request','gift','money','social media','个人边界','边界'], critical:true, text:'Be warm and respectful while keeping professional boundaries. Follow the organiser’s rules about contact, gifts and money, and do not share private contact details. Ask staff whenever a situation feels unclear.' },
    { keys:['organiser','staff','who do i ask','help from staff','tell someone','负责人','工作人员'], critical:false, text:'Ask the organiser or a staff member whenever you are unsure, when someone is distressed, or when safety or safeguarding may be involved. You are a volunteer and do not need to manage difficult situations alone.' },
    { keys:['word search','love puzzle','scene 2','scene two','find love','拼字'], critical:false, text:'In Scene 2, Alice sits with a resident and helps them look for LOVE in the word search. Be patient, ask what they would like help with and work on it together rather than taking over.' },
    { keys:['scene 3','scene three','garden','safety challenge','场景3','场景三'], critical:false, text:'Scene 3 practises three choices: responding safely when someone falls, asking staff about medication, and keeping personal information private while staying friendly.' },
    { keys:['scene 1','scene one','materials','pencil','paper','hand out','场景1','场景一'], critical:false, text:'In Scene 1, Alice helps prepare the Word Search activity by offering each resident a sheet and pencil. If someone declines, respect their choice and do not pressure them.' },
    { keys:['scene 0','scene zero','preparation','sign in','register','what do i bring','场景0','签到'], critical:false, text:'Scene 0 helps Alice prepare for a first volunteering day: choose suitable clothing, accessories and useful items, then complete the attendance register. Follow the hub’s actual dress code and organiser instructions.' }
  ];

  function bestGuideAnswer(question) {
    const q = question.toLowerCase();
    let best = null, score = 0;
    for (const entry of guide) {
      const hits = entry.keys.filter(key => q.includes(key)).length + Number(entry.pattern?.test(q) ?? false);
      if (!hits) continue;
      if (!best || (entry.critical && !best.critical) || (entry.critical === best.critical && hits > score)) {
        best = entry;
        score = hits;
      }
    }
    return best;
  }

  function addMessage(role, text, label) {
    const article = document.createElement('article');
    article.className = `chat-message ${role === 'user' ? 'user-message' : 'assistant-message'}`;
    const name = document.createElement('b');
    name.textContent = label || (role === 'user' ? 'You' : 'Sunnyvale helper');
    const body = document.createElement('p');
    body.textContent = text;
    article.append(name, body);
    log.append(article);
    log.scrollTop = log.scrollHeight;
    return article;
  }

  function setBusy(value) {
    busy = value;
    send.disabled = value;
    input.disabled = value;
    form.setAttribute('aria-busy', String(value));
  }

  function startModel() {
    if (worker || modelReady) return;
    modelButton.disabled = true;
    modelStatus.textContent = 'Starting free on-device AI…';
    try {
      worker = new Worker('./assets/js/chatbot-worker.js', { type: 'module' });
      worker.onmessage = event => {
        const data = event.data || {};
        if (data.type === 'progress' || data.type === 'status') {
          modelStatus.textContent = data.text;
        } else if (data.type === 'ready') {
          modelReady = true;
          modelButton.disabled = false;
          modelButton.textContent = 'AI ready ✓';
          modelStatus.textContent = 'AI is ready · running on this device';
        } else if (data.type === 'load-error') {
          modelStatus.textContent = 'AI unavailable; guide answers still work.';
          modelButton.disabled = false;
          modelButton.textContent = 'Try loading AI again';
          worker?.terminate();
          worker = null;
        } else if (data.type === 'answer' || data.type === 'error') {
          const item = pending.get(data.id);
          if (!item) return;
          pending.delete(data.id);
          item.remove();
          setBusy(false);
          if (data.type === 'answer') {
            history.push({ role: 'assistant', content: data.answer });
            history = history.slice(-8);
            addMessage('assistant', data.answer, 'On-device AI');
          } else {
            modelStatus.textContent = 'AI could not load; guide answers still work.';
            addMessage('assistant', guideAnswerForFailedQuery(item.dataset.question), 'Sunnyvale guide');
          }
        }
      };
      worker.onerror = () => {
        modelStatus.textContent = 'AI unavailable here; guide answers still work.';
        modelButton.disabled = false;
        worker?.terminate();
        worker = null;
      };
      worker.postMessage({ type: 'load' });
    } catch (error) {
      modelStatus.textContent = 'AI needs a local web server; guide answers work here.';
      modelButton.disabled = false;
      worker = null;
    }
  }

  function guideAnswerForFailedQuery(question) {
    const entry = bestGuideAnswer(question || '');
    return entry?.text || 'I could not start the AI model just now. I can still help with conversation tips, activities, boundaries and the game scenes. For a real safety concern, contact the organiser.';
  }

  function ask(question) {
    const clean = question.trim();
    if (!clean || busy) return;
    input.value = '';
    addMessage('user', clean);
    history.push({ role: 'user', content: clean });
    history = history.slice(-8);
    const known = bestGuideAnswer(clean);
    // Keep important safety guidance grounded in the hub's approved learning content.
    if (known && (known.critical || !modelReady)) {
      history.push({ role: 'assistant', content: known.text });
      history = history.slice(-8);
      addMessage('assistant', known.text, 'Sunnyvale volunteer guide');
      return;
    }
    if (!modelReady || !worker) {
      const fallback = known?.text || 'I can help with volunteer conversations, activities, boundaries and the game scenes. Try asking about one of those, or ask the organiser for guidance about a real situation.';
      history.push({ role: 'assistant', content: fallback });
      history = history.slice(-8);
      addMessage('assistant', fallback, 'Sunnyvale volunteer guide');
      return;
    }
    setBusy(true);
    const typing = addMessage('assistant', 'Thinking on this device…', 'On-device AI');
    typing.classList.add('chat-typing');
    typing.dataset.question = clean;
    const id = ++requestId;
    pending.set(id, typing);
    const system = `You are Sunnyvale Social Hub’s volunteer training helper. Answer in a kind, clear, age-appropriate way, usually in 2–5 short sentences. Stay focused on volunteering with older adults and on this fictional game. Guidance: listen patiently, respect a resident’s choices, never pressure them, protect private contact/school/home details, and ask the organiser when unsure. A volunteer must not administer medication unless explicitly trained and authorised. If someone falls, stay with them, do not lift or move them unnecessarily, and alert staff immediately; follow local emergency procedures. For distress, acknowledge feelings calmly and contact staff. Do not give medical diagnoses or claim to replace staff, safeguarding policy, emergency services, or training. Do not ask for or repeat personal data. If you do not know, say so and suggest asking the organiser. The hub has conversation, Word Search, Bingo, colouring, crafts and refreshments.`;
    worker.postMessage({ id, messages: [{ role:'system', content:system }, ...history] });
  }

  launcher.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
  });
  $('chatClose').addEventListener('click', () => {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  });
  modelButton.addEventListener('click', startModel);
  form.addEventListener('submit', event => { event.preventDefault(); ask(input.value); });
  log.querySelectorAll('[data-question]').forEach(button => button.addEventListener('click', () => ask(button.dataset.question)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
      launcher.focus();
    }
  });
})();
