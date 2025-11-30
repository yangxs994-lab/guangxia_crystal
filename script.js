// 光匣 · 水晶测试 前端逻辑（浏览器内计算）
(function(){
  const el = (id) => document.getElementById(id);
  const state = {
    data: null,
    answers: { part1: {}, part2: {}, P1: null, P2: [] }
  };
  const normalizeMap = {
    "烟熏水晶": "烟水晶"
  };
  const normalizeName = (n) => normalizeMap[n] || n;

  async function loadData(){
    const [p1, p2, pref, crs, model] = await Promise.all([
      fetch('./questions_part1.json').then(r=>r.json()),
      fetch('./questions_part2.json').then(r=>r.json()),
      fetch('./preferences.json').then(r=>r.json()),
      fetch('./crystals.json').then(r=>r.json()),
      fetch('./model.json').then(r=>r.json()),
    ]);
    state.data = { p1, p2, pref, crs, model };
    renderPart1();
    renderPart2();
    renderPreferences();
  }

  function renderPart1(){
    const wrap = el('part1-form');
    wrap.innerHTML = '';
    state.data.p1.dimensions.forEach(dim => {
      const box = document.createElement('div');
      box.className = 'card';
      const dimTitle = `<div class="flex items-center justify-between mb-2">
        <div class="font-medium">${dim.code} · ${dim.label}</div>
        <span class="badge">5 题（1–5）</span>
      </div>`;
      box.innerHTML = dimTitle + '<div class="space-y-3"></div>';
      const qWrap = box.querySelector('div.space-y-3');
      dim.questions.forEach(q => {
        const row = document.createElement('div');
        row.innerHTML = `<div class="text-sm mb-2">${q.id}：${q.text}${q.reverse? '（反向计分）':''}</div>`;
        const l = document.createElement('div'); l.className = 'likert';
        for(let v=1; v<=5; v++){
          const name = q.id;
          const input = document.createElement('input');
          input.type = 'radio'; input.name = name; input.value = String(v); input.id = `${name}-${v}`;
          const lab = document.createElement('label'); lab.setAttribute('for', `${name}-${v}`); lab.textContent = String(v);
          l.appendChild(input); l.appendChild(lab);
        }
        row.appendChild(l);
        qWrap.appendChild(row);
      });
      wrap.appendChild(box);
    });
  }

  function renderPart2(){
    const wrap = el('part2-form');
    wrap.innerHTML = '';
    state.data.p2.styles.forEach(st => {
      const box = document.createElement('div'); box.className = 'card';
      const title = `<div class="flex items-center justify-between mb-2">
        <div class="font-medium">${st.code} · ${st.label}</div>
        <span class="badge">3 题（1–5）</span>
      </div>`;
      box.innerHTML = title + '<div class="space-y-3"></div>';
      const qWrap = box.querySelector('div.space-y-3');
      st.questions.forEach(q => {
        const row = document.createElement('div');
        row.innerHTML = `<div class="text-sm mb-2">${q.id}：${q.text}${q.reverse? '（反向计分）':''}</div>`;
        const l = document.createElement('div'); l.className = 'likert';
        for(let v=1; v<=5; v++){
          const name = q.id; const input = document.createElement('input'); input.type='radio'; input.name=name; input.value=String(v); input.id=`${name}-${v}`;
          const lab = document.createElement('label'); lab.setAttribute('for', `${name}-${v}`); lab.textContent = String(v);
          l.appendChild(input); l.appendChild(lab);
        }
        row.appendChild(l);
        qWrap.appendChild(row);
      });
      wrap.appendChild(box);
    });
  }

  function renderPreferences(){
    const wrap = el('preferences-form');
    wrap.innerHTML = '';
    // P1 场景（单选）
    const p1Box = document.createElement('div'); p1Box.className='card';
    p1Box.innerHTML = `<div class="font-medium mb-2">P1 · 使用场景偏好（单选）</div>`;
    const p1List = document.createElement('div'); p1List.className = 'space-y-2';
    state.data.pref.P1.forEach(opt => {
      const row = document.createElement('div'); row.className = 'flex items-center gap-2';
      const input = document.createElement('input'); input.type='radio'; input.name='P1'; input.value=opt.code; input.id=`${opt.code}`;
      const lab = document.createElement('label'); lab.setAttribute('for', opt.code); lab.className='text-sm'; lab.textContent = opt.label;
      row.appendChild(input); row.appendChild(lab);
      p1List.appendChild(row);
    });
    p1Box.appendChild(p1List); wrap.appendChild(p1Box);

    // P2 形式（多选）
    const p2Box = document.createElement('div'); p2Box.className='card mt-4';
    p2Box.innerHTML = `<div class="font-medium mb-2">P2 · 呈现形式偏好（可多选）</div>`;
    const p2List = document.createElement('div'); p2List.className='space-y-2';
    state.data.pref.P2.forEach(opt => {
      const row = document.createElement('div'); row.className = 'flex items-center gap-2';
      const input = document.createElement('input'); input.type='checkbox'; input.name='P2'; input.value=opt.code; input.id=`${opt.code}`;
      const lab = document.createElement('label'); lab.setAttribute('for', opt.code); lab.className='text-sm'; lab.textContent = opt.label;
      row.appendChild(input); row.appendChild(lab);
      p2List.appendChild(row);
    });
    p2Box.appendChild(p2List); wrap.appendChild(p2Box);
  }

  function readLikert(name){
    const sel = document.querySelector(`input[name="${name}"]:checked`);
    return sel ? parseInt(sel.value, 10) : null;
  }
  function avg(nums){
    const arr = nums.filter(n=>typeof n==='number'); if(arr.length===0) return null;
    return arr.reduce((a,b)=>a+b,0)/arr.length;
  }

  function computePart1Scores(){
    const scores = []; // {code, label, score}
    state.data.p1.dimensions.forEach(dim => {
      const vals = dim.questions.map(q => {
        let v = readLikert(q.id); if(v==null) return null; if(q.reverse) v = 6 - v; return v;
      });
      const s = avg(vals); scores.push({ code: dim.code, label: dim.label, score: s, meaning: state.data.model.dimension_definitions[dim.code]?.meaning });
    });
    return scores;
  }

  function computeStyles(){
    const styles = []; // {code, label, score, bias}
    state.data.p2.styles.forEach(st => {
      const vals = st.questions.map(q => { let v = readLikert(q.id); if(v==null) return null; if(q.reverse) v = 6 - v; return v; });
      const s = avg(vals);
      const th = st.threshold || { high: 3.5, low: 2.5 };
      let bias = 'neutral';
      if(typeof s === 'number'){
        if(s >= th.high) bias = st.biasHighLabel || 'High';
        else if(s <= th.low) bias = st.biasLowLabel || 'Low';
      }
      styles.push({ code: st.code, label: st.label, score: s, bias });
    });
    return styles;
  }

  function pickTop3Dims(dimScores){
    return dimScores.filter(d=>typeof d.score==='number').sort((a,b)=>b.score-a.score).slice(0,3);
  }

  function buildWeights(topDims, styles, sceneCode){
    const pool = {}; // name -> weight
    const dimScoresMap = Object.fromEntries(topDims.map(d=>[d.code, d.score]));
    const dimPools = state.data.model.dimension_pools || {};
    // base weights
    topDims.forEach(d => {
      const stones = (dimPools[d.code]||[]).map(normalizeName);
      stones.forEach(st => { pool[st] = (pool[st]||0) + (dimScoresMap[d.code]||0); });
    });
    // energy style weights
    const ew = state.data.model.energy_weights || {};
    styles.forEach(st => {
      if(st.bias && st.bias !== 'neutral'){
        const list = ew[st.bias] || [];
        list.map(normalizeName).forEach(stn => { pool[stn] = (pool[stn]||0) + (state.data.model.style_weight_value||1); });
      }
    });
    // P1 scene weights (+0.5)
    const scene = state.data.pref.P1.find(x=>x.code===sceneCode);
    const wScene = state.data.pref.weights?.scene || state.data.model.scene_weight_value || 0.5;
    if(scene){
      (scene.recommend||[]).map(normalizeName).forEach(stn => { pool[stn] = (pool[stn]||0) + wScene; });
    }
    return pool;
  }

  function sortStonesByWeight(pool){
    return Object.entries(pool).sort((a,b)=>b[1]-a[1]).map(([name, w])=>({name, weight:w}));
  }

  function findCrystalInfo(name){
    name = normalizeName(name);
    const list = state.data.crs.crystals;
    let hit = list.find(c=>c.name_zh===name);
    if(!hit){
      // try aliases
      hit = list.find(c=>Array.isArray(c.aliases)&&c.aliases.includes(name));
    }
    return hit || { name_zh: name, name_en: '', keywords: '', category_label: '' };
  }

  function stoneEnergyTags(name){
    const tags = [];
    const ew = state.data.model.energy_weights || {};
    Object.keys(ew).forEach(k => {
      if(ew[k].map(normalizeName).includes(normalizeName(name))){ tags.push(k); }
    });
    return tags;
  }

  function pickCoreAndAux(sorted, styles){
    if(sorted.length===0) return {core:null, aux:[]};
    const core = sorted[0];
    const coreTags = stoneEnergyTags(core.name);
    const aux = [];
    for(let i=1;i<sorted.length && aux.length<2;i++){
      const st = sorted[i];
      const tags = stoneEnergyTags(st.name);
      // prefer complementary coverage (has tag not in coreTags)
      const hasComplement = tags.some(t => !coreTags.includes(t));
      if(hasComplement || aux.length===0){ aux.push(st); }
    }
    return { core, aux };
  }

  function optionalAmplifier(selectedNames, sceneCode){
    const amps = state.data.model.amplifiers || [];
    const scene = state.data.pref.P1.find(x=>x.code===sceneCode);
    const rec = (scene?.recommend||[]).map(normalizeName);
    const opts = amps.map(normalizeName).filter(a => !selectedNames.includes(a) && (rec.includes(a)));
    return opts;
  }

  function toFixed2(n){ return Math.round(n*100)/100; }

  function computeAndRender(){
    // Validate all answered
    const part1Missing = state.data.p1.dimensions.some(dim => dim.questions.some(q => readLikert(q.id)==null));
    if(part1Missing){ alert('Part 1 还有未作答的题目'); return; }
    const part2Missing = state.data.p2.styles.some(st => st.questions.some(q => readLikert(q.id)==null));
    if(part2Missing){ alert('Part 2 还有未作答的题目'); return; }
    const p1Sel = document.querySelector('input[name="P1"]:checked');
    if(!p1Sel){ alert('请选择一个使用场景偏好（P1）'); return; }
    const p2Sel = Array.from(document.querySelectorAll('input[name="P2"]:checked')).map(i=>i.value);

    const dimScores = computePart1Scores();
    const styles = computeStyles();
    const top3 = pickTop3Dims(dimScores);
    const pool = buildWeights(top3, styles, p1Sel.value);
    const sorted = sortStonesByWeight(pool);
    const { core, aux } = pickCoreAndAux(sorted, styles);
    const selectedNames = [core?.name, ...aux.map(a=>a.name)].filter(Boolean);
    const amps = optionalAmplifier(selectedNames, p1Sel.value);

    renderResult({ dimScores, top3, styles, core, aux, amps, p1: p1Sel.value, p2: p2Sel });
  }

  function renderResult({ dimScores, top3, styles, core, aux, amps, p1, p2 }){
    const wrap = el('result-section'); wrap.classList.remove('hidden');
    const topTheme = top3[0];
    const coreInfo = core? findCrystalInfo(core.name): null;
    const auxInfos = aux.map(a=>findCrystalInfo(a.name));
    const ampInfos = amps.map(a=>findCrystalInfo(a));

    const p1Obj = state.data.pref.P1.find(x=>x.code===p1);
    const p2Objs = state.data.pref.P2.filter(x=>p2.includes(x.code));

    const stylesDesc = styles.map(s=>{
      const b = s.bias==='neutral'?'中性':s.bias; return `${s.code} ${s.label}：${b}（均分 ${toFixed2(s.score||0)}）`;
    }).join('；');

    const top3Desc = top3.map(d=>`${d.code} ${d.label}：${toFixed2(d.score)}分`).join('，');

    const suggest = [
      p1Obj?.strategyText || '',
      ...p2Objs.map(o=>o.strategyText||'')
    ].filter(Boolean).join('；');

    const cards = [];
    if(coreInfo){
      cards.push(`<div class="card"><div class="text-xs text-gray-500 mb-1">核心主石</div>
        <div class="text-base font-semibold">${coreInfo.name_zh} <span class="text-gray-500">${coreInfo.name_en||''}</span></div>
        <div class="mt-1 text-sm text-gray-600">关键词：${coreInfo.keywords||''}</div>
        <div class="mt-1 text-xs">类别：${coreInfo.category_label||''}</div>
      </div>`);
    }
    auxInfos.forEach((info, idx)=>{
      cards.push(`<div class="card"><div class="text-xs text-gray-500 mb-1">辅助石 ${idx+1}</div>
        <div class="text-base font-semibold">${info.name_zh} <span class="text-gray-500">${info.name_en||''}</span></div>
        <div class="mt-1 text-sm text-gray-600">关键词：${info.keywords||''}</div>
        <div class="mt-1 text-xs">类别：${info.category_label||''}</div>
      </div>`);
    });
    ampInfos.forEach(info=>{
      cards.push(`<div class="card"><div class="text-xs text-gray-500 mb-1">可选通用放大器</div>
        <div class="text-base font-semibold">${info.name_zh} <span class="text-gray-500">${info.name_en||''}</span></div>
        <div class="mt-1 text-sm text-gray-600">关键词：${info.keywords||''}</div>
        <div class="mt-1 text-xs">类别：${info.category_label||''}</div>
      </div>`);
    });

    const ops = `<div class="flex gap-3 mt-4">
      <button class="btn-primary" id="restart">再测一次</button>
      <button class="btn-primary" id="copy-link">复制测试链接</button>
    </div>`;

    wrap.innerHTML = `<div class="flex items-center gap-2 mb-3">
      <span class="material-symbols-outlined text-[#5a6cff]">diamond</span>
      <h2 class="text-xl font-semibold">为你推荐 · 光匣水晶组合</h2>
    </div>
    <div class="mb-4">
      <div class="text-sm">主题：<span class="font-medium">${topTheme.code} · ${topTheme.label}</span></div>
      <div class="text-xs text-gray-500 mt-1">Top3 维度：${top3Desc}</div>
      <div class="text-xs text-gray-500 mt-1">能量风格：${stylesDesc}</div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${cards.join('')}</div>
    <div class="mt-4 p-3 rounded-lg bg-[#f7f8ff] border border-[#e6e9ff]">
      <div class="text-sm font-medium">使用建议</div>
      <div class="text-sm text-gray-700 mt-1">${suggest || '根据你的使用场景与偏好，建议在保持稳定频率的同时，留意身体与情绪反馈。'}</div>
    </div>
    <div class="mt-4 p-3 rounded-lg bg-[#fff9e9] border border-[#ffe7a8]">
      <div class="text-sm font-medium">解释与透明化</div>
      <div class="text-xs text-gray-700 mt-1">系统依据你的 Top3 维度分数与能量风格（Grounding/Expansion，Yin/Yang，Inner/Outer）进行加权排序：主石取综合权重第一，辅助石尽量覆盖不同能量侧以形成互补。必要时可搭配白水晶或赛琳石作为通用放大器。</div>
    </div>
    ${ops}`;

    // wire buttons
    document.getElementById('restart').onclick = () => { window.scrollTo({top:0,behavior:'smooth'}); location.reload(); };
    document.getElementById('copy-link').onclick = async () => {
      try { await navigator.clipboard.writeText(window.location.origin + window.location.pathname); alert('已复制测试链接'); } catch(e){ alert('复制失败'); }
    };
  }

  // step navigation
  el('to-part2').onclick = () => {
    // quick validation: at least one dimension answered some
    const missing = state.data.p1.dimensions.some(dim => dim.questions.some(q => readLikert(q.id)==null));
    if(missing){ if(!confirm('仍有未答题目，是否继续？')) return; }
    el('part2-section').classList.remove('hidden'); window.scrollTo({top: el('part2-section').offsetTop - 60, behavior:'smooth'});
  };
  el('to-preferences').onclick = () => {
    const missing = state.data.p2.styles.some(st => st.questions.some(q => readLikert(q.id)==null));
    if(missing){ if(!confirm('Part 2 仍有未答题目，是否继续？')) return; }
    el('preferences-section').classList.remove('hidden'); window.scrollTo({top: el('preferences-section').offsetTop - 60, behavior:'smooth'});
  };
  el('compute-result').onclick = computeAndRender;

  loadData().catch(err => { console.error('数据加载失败', err); alert('数据加载失败，请刷新重试'); });
})();
