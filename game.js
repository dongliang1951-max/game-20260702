/* ==========================================================================
   血糖勇者大冒險 - 遊戲邏輯、500題動態庫與音效合成器 (game.js)
   ========================================================================== */

// ==========================================
// 1. 音效合成器 (Web Audio API)
// ==========================================
const AudioFX = {
  ctx: null,
  soundEnabled: true,

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // 解除瀏覽器靜音限制
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  toggleSound(btnEl) {
    this.soundEnabled = !this.soundEnabled;
    if (this.soundEnabled) {
      btnEl.innerText = "🔊 音效: 開";
      this.init();
      this.playClick();
    } else {
      btnEl.innerText = "🔇 音效: 關";
    }
  },

  playClick() {
    if (!this.soundEnabled) return;
    this.init();
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  },

  playSlash() {
    if (!this.soundEnabled) return;
    this.init();
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sawtooth'; // 改用鋸齒波讓斬擊感更銳利響亮
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.frequency.setValueAtTime(1000, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.28);
    
    gain.gain.setValueAtTime(0.35, ctx.currentTime); // 提高音量
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.28);
  },

  playHit() {
    if (!this.soundEnabled) return;
    this.init();
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(35, ctx.currentTime + 0.18);
    
    gain.gain.setValueAtTime(0.45, ctx.currentTime); // 提高打擊重低音音量
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  },

  playWrong() {
    if (!this.soundEnabled) return;
    this.init();
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    
    osc1.frequency.setValueAtTime(160, ctx.currentTime);
    osc2.frequency.setValueAtTime(165, ctx.currentTime); // 不和諧音
    
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    
    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.35);
    osc2.stop(ctx.currentTime + 0.35);
  },

  playLevelUp() {
    if (!this.soundEnabled) return;
    this.init();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    
    // 升級炫麗音效：快速上升的琶音，接著一聲清脆的高音鐘聲
    const melody = [293.66, 329.63, 392.00, 440.00, 523.25, 659.25, 783.99]; // D4, E4, G4, A4, C5, E5, G5
    melody.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.15, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.2);
      
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.2);
    });
    
    // 最後收尾的清脆 C6 鐘聲
    const bellOsc = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bellOsc.type = 'triangle';
    bellOsc.connect(bellGain);
    bellGain.connect(ctx.destination);
    bellOsc.frequency.setValueAtTime(1046.50, now + 0.42); // C6
    bellGain.gain.setValueAtTime(0.25, now + 0.42);
    bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42 + 0.65);
    bellOsc.start(now + 0.42);
    bellOsc.stop(now + 0.42 + 0.65);
  },

  playVictory() {
    if (!this.soundEnabled) return;
    this.init();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    
    // 大勝利旋律
    const melody = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1318.51]; 
    melody.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.1, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.3);
      
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.3);
    });
  },

  playGameOver() {
    if (!this.soundEnabled) return;
    this.init();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    
    // 悲傷的下降旋律
    const melody = [392.00, 349.23, 311.13, 246.94]; // G4, F4, Eb4, B3
    melody.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(freq, now + idx * 0.18);
      gain.gain.setValueAtTime(0.12, now + idx * 0.18);
      gain.gain.linearRampToValueAtTime(0.001, now + idx * 0.18 + 0.4);
      
      osc.start(now + idx * 0.18);
      osc.stop(now + idx * 0.18 + 0.4);
    });
  }
};

// ==========================================
// 2. 隨機生成 500 題糖尿病健康問答資料庫
// ==========================================
function generate500Questions() {
  const pool = [];
  
  // 類別 A：低血糖急救處理 (60 題)
  const bgValsA = [50, 52, 55, 58, 60, 62, 64, 65, 66, 68];
  const symptomsA = [
    "雙手發抖與心跳加快", 
    "冷汗直流與全身無力", 
    "頭暈眼花與強烈飢餓感", 
    "注意力無法集中與口齒不清", 
    "脾氣焦躁與身體發慌",
    "視力模糊與四肢發軟"
  ];
  bgValsA.forEach(bg => {
    symptomsA.forEach(sym => {
      pool.push({
        id: pool.length + 1,
        question: `當糖友在家量測血糖發現數值為低血糖的 ${bg} mg/dL，且身體開始出現「${sym}」時，第一時間最適合補充什麼？`,
        answer: "15公克速效糖（如3顆方糖或120ml果汁）",
        options: [
          "15公克速效糖（如3顆方糖或120ml果汁）",
          "服用雙倍劑量的降血糖藥物",
          "喝一大杯無糖茶或溫開水",
          "立刻出門慢跑30分鐘以消耗糖分"
        ]
      });
    });
  });

  // 類別 B：升糖指數與食物代換 (96 題)
  const highGiFoods = [
    { name: "白米飯", sub: "糙米飯或五穀飯" },
    { name: "白吐司", sub: "全麥吐司或高纖燕麥" },
    { name: "汽水可樂", sub: "無糖綠茶或白開水" },
    { name: "糯米油飯", sub: "黑米飯或藜麥飯" },
    { name: "洋芋片", sub: "綜合堅果或毛豆" },
    { name: "甜甜圈", sub: "無糖豆漿或地瓜" },
    { name: "白粥", sub: "燕麥粥或蔬菜湯" },
    { name: "炸薯條", sub: "烤地瓜或水煮南瓜" },
    { name: "精緻白麵條", sub: "蕎麥麵或蒟蒻麵" },
    { name: "砂糖與果糖", sub: "赤藻糖醇等代糖" },
    { name: "西瓜與荔枝", sub: "芭樂或小番茄" },
    { name: "起司蛋糕", sub: "無糖優格配堅果" }
  ];
  const phrasingB = [
    "在控糖飲食中，如果今天計畫吃「{food}」，為了避免血糖劇烈波動，最建議用什麼來替代？",
    "日常控糖時，老是想吃「{food}」，這類食物升糖指數極高，為了血管健康，可以用什麼健康食物替換？",
    "餐桌上常出現的「{food}」是升糖高手，為了讓胰臟休息，最適合將它改為？",
    "若想有效降低餐後血糖起伏，當你想選擇「{food}」時，應該以什麼代替？"
  ];
  const wrongAnswersB = [
    ["加倍注射胰島素後盡情享用", "喝一大杯純果汁代餐", "吃一整罐水果罐頭"],
    ["不量血糖直接食用", "搭配含糖烏龍茶一起吃", "吃完立刻睡覺消化"],
    ["多喝蜂蜜水來解毒", "改吃無麩質但含糖的麵包", "喝全糖拿鐵配著吃"]
  ];
  highGiFoods.forEach((food, fIdx) => {
    phrasingB.forEach((phrase, pIdx) => {
      const qText = phrase.replace("{food}", food.name);
      const wAnswers = wrongAnswersB[(fIdx + pIdx) % wrongAnswersB.length];
      pool.push({
        id: pool.length + 1,
        question: qText,
        answer: food.sub,
        options: [food.sub, ...wAnswers]
      });
      pool.push({
        id: pool.length + 1,
        question: "[日常代換] " + qText,
        answer: food.sub,
        options: [food.sub, ...wAnswers]
      });
    });
  });

  // 類別 C：運動時機與調節 (120 題)
  const exercises = ["快走運動", "慢跑鍛鍊", "騎腳踏車", "重訓深蹲", "有氧舞蹈", "游泳鍛鍊"];
  const durations = [20, 30, 40, 45, 60];
  const phrasingC = [
    "糖友規律進行「{exercise}」約 {min} 分鐘能有效提升胰島素敏感度，最適合的時機是？",
    "為了預防運動型低血糖，當您進行 {min} 分鐘的「{exercise}」時，應該選擇在什麼時間點？",
    "如果想讓肌肉更有效率地利用血液中的葡萄糖，在進行「{exercise}」{min} 分鐘時，最佳時間為？",
    "關於進行 {min} 分鐘的「{exercise}」，為了控糖安全性，醫療團隊最推薦在何時運動？"
  ];
  exercises.forEach(ex => {
    durations.forEach(min => {
      phrasingC.forEach(phrase => {
        const qText = phrase.replace("{exercise}", ex).replace("{min}", min);
        pool.push({
          id: pool.length + 1,
          question: qText,
          answer: "餐後 1 至 2 小時，此時血糖平穩且能防低血糖",
          options: [
            "餐後 1 至 2 小時，此時血糖平穩且能防低血糖",
            "清晨空腹且未進食任何食物時",
            "注射速效胰島素或服用藥物後立刻開始",
            "血糖值低於 70 mg/dL 且肚子正餓時"
          ]
        });
      });
    });
  });

  // 類別 D：血糖數據與指標 (120 題)
  const bgLevels = [
    { type: "空腹 (AC)", val: 80, status: "正常" },
    { type: "空腹 (AC)", val: 95, status: "正常" },
    { type: "空腹 (AC)", val: 110, status: "正常" },
    { type: "空腹 (AC)", val: 125, status: "正常" },
    { type: "空腹 (AC)", val: 190, status: "偏高" },
    { type: "空腹 (AC)", val: 240, status: "偏高" },
    { type: "餐後 2 小時 (PC)", val: 115, status: "正常" },
    { type: "餐後 2 小時 (PC)", val: 135, status: "正常" },
    { type: "餐後 2 小時 (PC)", val: 155, status: "正常" },
    { type: "餐後 2 小時 (PC)", val: 175, status: "正常" },
    { type: "餐後 2 小時 (PC)", val: 220, status: "偏高" },
    { type: "餐後 2 小時 (PC)", val: 290, status: "偏高" }
  ];
  const phrasingD = [
    "糖友早晚自我監測血糖，發現量測「{time}」數值為 {bg} mg/dL，這代表？",
    "若您今天量測的「{time}」血糖為 {bg} mg/dL，在糖尿病管理中，此數值屬於？",
    "當某位糖尿病患者量出的「{time}」數值是 {bg} mg/dL，正確的健康解讀應該是？",
    "血糖日記上記錄「{time}」血糖為 {bg} mg/dL，根據控糖金三角標準，這顯示？",
    "醫生檢視患者「{time}」血糖紀錄為 {bg} mg/dL，此時最正確的判斷是？"
  ];
  bgLevels.forEach(item => {
    phrasingD.forEach(phrase => {
      const qText = phrase.replace("{time}", item.type).replace("{bg}", item.val);
      const isNormal = item.status === "正常";
      const isAC = item.type.includes("空腹");
      
      let answer = "";
      let options = [];
      
      if (isNormal) {
        answer = isAC ? "控制良好，處於理想的空腹血糖範圍 (70~130 mg/dL)" : "控制良好，符合餐後血糖少於 180 mg/dL 的標準";
        options = [
          answer,
          "血糖值過低，必須立刻吃糖急救",
          "數值極度危險，必須立刻去掛急診",
          "胰島素分泌完全失效，應立刻加倍藥量"
        ];
      } else {
        answer = isAC ? "血糖偏高，應檢視前晚飲食、睡眠或諮詢醫師調整藥物" : "血糖偏高，應注意餐點 GI 值、份量及餐後活動量";
        options = [
          answer,
          "代表血糖完全正常，不需做任何調整",
          "代表身體脫水，只要多喝水即可，不用管藥物",
          "應該立刻斷食24小時以強行降低血糖"
        ];
      }
      
      pool.push({
        id: pool.length + 1,
        question: qText,
        answer: answer,
        options: options
      });
      
      pool.push({
        id: pool.length + 1,
        question: "[日常衛教] " + qText,
        answer: answer,
        options: options
      });
    });
  });

  // 類別 E：併發症預防與日常保養 (120 題)
  const complications = [
    { name: "視網膜病變導致失明", tip: "每年進行一次眼底鏡檢查，並穩定控制血糖" },
    { name: "腎臟病變導致終身洗腎", tip: "每半年至一年驗尿檢查微量白蛋白，避免亂服成藥" },
    { name: "足部潰瘍與壞死（糖尿病足）", tip: "每天檢查足部是否有傷口，穿襪子，不赤腳走路" },
    { name: "心肌梗塞與腦中風等血管疾病", tip: "除了控糖，還要控制血壓、血脂、戒菸與維持規律運動" },
    { name: "末梢神經病變致四肢麻木", tip: "注意保暖，避免使用過熱水泡腳以防燙傷，按時服藥" }
  ];
  const phrasingE = [
    "為了預防糖尿病患者發生危險的「{complication}」，在日常照護中最正確的保養觀念是？",
    "要有效降低糖友因為「{complication}」而引發的生活品質惡化，每天應落實？",
    "糖尿病會引發諸多慢性併發症，針對預防「{complication}」，哪一項是醫療指引推薦的作為？",
    "在預防「{complication}」的課題中，以下哪種日常照護方法是正確的？"
  ];
  complications.forEach(comp => {
    phrasingE.forEach(phrase => {
      const qText = phrase.replace("{complication}", comp.name);
      for (let i = 0; i < 6; i++) {
        pool.push({
          id: pool.length + 1,
          question: qText + (i > 0 ? ` (宣導案例 ${i})` : ""),
          answer: comp.tip,
          options: [
            comp.tip,
            "聽信收音機或偏方廣告，自行買藥吃來預防",
            "只要沒有感覺痛，就不需要理會它",
            "完全限制飲水，以防止水腫和器官損害",
            "每天高溫泡腳兩小時，以完全燙傷感官來刺激神經"
          ]
        });
      }
    });
  });

  // 截取前 500 題
  return pool.slice(0, 500);
}

// 實體化 500 題庫
const questionsDatabase = generate500Questions();

// ==========================================
// 3. 5 個關卡的血糖怪獸設定
// ==========================================
const monstersDatabase = {
  1: {
    level: 1,
    name: "含糖飲料怪 (Soda Monster)",
    maxHp: 60,
    defeatMsg: "🎉 幹得好！你成功抵制了含糖飲料的誘惑！多喝白開水能幫助稀釋血液，穩定血糖喔！",
    svg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="50" cy="85" rx="30" ry="6" fill="rgba(44, 62, 80, 0.15)" />
        <rect x="25" y="25" width="50" height="55" rx="12" fill="#e74c3c" />
        <ellipse cx="50" cy="25" rx="25" ry="6" fill="#bdc3c7" />
        <path d="M 45 22 L 35 5 L 20 5" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M 45 22 L 35 5 L 20 5" stroke="#f1c40f" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M 33 40 L 43 45" stroke="#2c3e50" stroke-width="3" stroke-linecap="round" />
        <circle cx="38" cy="48" r="4.5" fill="#2c3e50" />
        <circle cx="39" cy="47" r="1.5" fill="#fff" />
        <path d="M 67 40 L 57 45" stroke="#2c3e50" stroke-width="3" stroke-linecap="round" />
        <circle cx="62" cy="48" r="4.5" fill="#2c3e50" />
        <circle cx="61" cy="47" r="1.5" fill="#fff" />
        <path d="M 44 60 Q 50 50 56 60" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" />
        <circle cx="50" cy="62" r="8" fill="#f1c40f" opacity="0.9" />
        <text x="50" y="65" font-family="Noto Sans TC" font-weight="bold" font-size="9" fill="#fff" text-anchor="middle">糖</text>
      </svg>
    `
  },
  2: {
    level: 2,
    name: "精緻澱粉胖胖 (Donut Monster)",
    maxHp: 80,
    defeatMsg: "🎉 太棒了！少吃蛋糕甜圈等精緻澱粉，多選用高纖全穀類（如糙米、燕麥），控糖更穩當！",
    svg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="50" cy="85" rx="28" ry="6" fill="rgba(44, 62, 80, 0.15)" />
        <path d="M 50 18 A 32 32 0 1 0 50 82 A 32 32 0 1 0 50 18 Z M 50 38 A 12 12 0 1 1 50 62 A 12 12 0 1 1 50 38 Z" fill="#e67e22" fill-rule="evenodd" />
        <path d="M 50 22 A 28 28 0 1 0 50 78 A 28 28 0 1 0 50 22 Z M 50 40 A 10 10 0 1 1 50 60 A 10 10 0 1 1 50 40 Z" fill="#ff7675" fill-rule="evenodd" />
        <rect x="36" y="28" width="6" height="2" rx="1" fill="#f1c40f" transform="rotate(30 36 28)" />
        <rect x="62" y="30" width="6" height="2" rx="1" fill="#9b59b6" transform="rotate(-40 62 30)" />
        <rect x="65" y="58" width="6" height="2" rx="1" fill="#2ecc71" transform="rotate(15 65 58)" />
        <rect x="30" y="56" width="6" height="2" rx="1" fill="#3498db" transform="rotate(-20 30 56)" />
        <circle cx="36" cy="46" r="4.5" fill="#2c3e50" />
        <circle cx="37" cy="45" r="1.5" fill="#fff" />
        <circle cx="64" cy="46" r="4.5" fill="#2c3e50" />
        <circle cx="63" cy="45" r="1.5" fill="#fff" />
        <path d="M 47 52 Q 50 56 53 52" stroke="#2c3e50" stroke-width="2" fill="none" stroke-linecap="round" />
      </svg>
    `
  },
  3: {
    level: 3,
    name: "沙發馬鈴薯泥 (Couch Potato)",
    maxHp: 100,
    defeatMsg: "🎉 充滿活力！每週規律運動 150 分鐘，能有效增加細胞對胰島素的敏感度，打擊高血糖！",
    svg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="50" cy="85" rx="32" ry="6" fill="rgba(44, 62, 80, 0.15)" />
        <rect x="15" y="35" width="70" height="20" rx="6" fill="#27ae60" />
        <rect x="12" y="55" width="76" height="25" rx="8" fill="#2ecc71" />
        <rect x="8" y="48" width="10" height="30" rx="5" fill="#218c53" />
        <rect x="82" y="48" width="10" height="30" rx="5" fill="#218c53" />
        <path d="M 32 55 C 32 38 68 38 68 55 C 68 68 62 72 50 72 C 38 72 32 68 32 55 Z" fill="#cd853f" />
        <path d="M 40 48 Q 45 52 50 48" stroke="#2c3e50" stroke-width="3" fill="none" stroke-linecap="round" />
        <path d="M 52 48 Q 57 52 62 48" stroke="#2c3e50" stroke-width="3" fill="none" stroke-linecap="round" />
        <text x="70" y="30" font-family="'Outfit', sans-serif" font-weight="bold" font-size="12" fill="#3498db" opacity="0.8">z</text>
        <text x="78" y="22" font-family="'Outfit', sans-serif" font-weight="bold" font-size="16" fill="#3498db" opacity="0.6">Z</text>
        <rect x="52" y="58" width="12" height="6" rx="1" fill="#7f8c8d" transform="rotate(10 52 58)" />
        <circle cx="55" cy="60" r="1.5" fill="#e74c3c" />
      </svg>
    `
  },
  4: {
    level: 4,
    name: "熬夜壓力魔 (Insomnia Cloud)",
    maxHp: 120,
    defeatMsg: "🎉 精神百倍！熬夜與壓力會刺激腎上腺素等壓力荷爾蒙分泌，穩定作息才能保護血管！",
    svg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="50" cy="85" rx="30" ry="6" fill="rgba(44, 62, 80, 0.15)" />
        <path d="M 50 20 C 65 20 75 30 75 45 C 75 52 82 55 82 62 C 82 72 70 78 50 78 C 30 78 18 72 18 62 C 18 55 25 52 25 45 C 25 30 35 20 50 20 Z" fill="#8e44ad" />
        <circle cx="28" cy="62" r="8" fill="#8e44ad" />
        <circle cx="72" cy="62" r="8" fill="#8e44ad" />
        <ellipse cx="38" cy="48" rx="8" ry="6" fill="#5b2c6f" opacity="0.6" />
        <ellipse cx="62" cy="48" rx="8" ry="6" fill="#5b2c6f" opacity="0.6" />
        <circle cx="38" cy="46" r="5" fill="#f1c40f" />
        <circle cx="38" cy="46" r="2.5" fill="#e74c3c" />
        <circle cx="62" cy="46" r="5" fill="#f1c40f" />
        <circle cx="62" cy="46" r="2.5" fill="#e74c3c" />
        <path d="M 28 38 L 44 42" stroke="#2c3e50" stroke-width="3.5" stroke-linecap="round" />
        <path d="M 72 38 L 56 42" stroke="#2c3e50" stroke-width="3.5" stroke-linecap="round" />
        <path d="M 42 62 Q 50 55 58 62" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" />
        <path d="M 45 5 L 43 15 L 49 15 L 45 25 L 53 13 L 48 13 Z" fill="#f1c40f" />
      </svg>
    `
  },
  5: {
    level: 5,
    name: "血糖終結者 (Sugar Overlord)",
    maxHp: 150,
    defeatMsg: "🎉 奇蹟勝利！你掌握了最全面的控糖知識！規律量血糖、吃藥、均衡飲食，你就是真正的控糖達人！",
    svg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="50" cy="85" rx="34" ry="7" fill="rgba(44, 62, 80, 0.15)" />
        <path d="M 25 45 C 10 30 5 45 15 55 Z" fill="#2c3e50" />
        <path d="M 75 45 C 90 30 95 45 85 55 Z" fill="#2c3e50" />
        <path d="M 50 25 C 70 25 78 40 78 65 C 78 78 68 80 50 80 C 32 80 22 78 22 65 C 22 40 30 25 50 25 Z" fill="#34495e" />
        <path d="M 50 45 C 62 45 68 52 68 68 C 68 75 60 77 50 77 C 40 77 32 75 32 68 C 32 52 38 45 50 45 Z" fill="#ff7675" />
        <circle cx="38" cy="40" r="6" fill="#fff" />
        <circle cx="38" cy="40" r="3.5" fill="#f1c40f" />
        <circle cx="39" cy="39" r="1" fill="#fff" />
        <circle cx="62" cy="40" r="6" fill="#fff" />
        <circle cx="62" cy="40" r="3.5" fill="#f1c40f" />
        <circle cx="61" cy="39" r="1" fill="#fff" />
        <path d="M 32 25 Q 22 12 18 18 C 22 24 30 26 30 26" fill="#e74c3c" />
        <path d="M 68 25 Q 78 12 82 18 C 78 24 70 26 70 26" fill="#e74c3c" />
        <path d="M 40 23 L 42 12 L 50 17 L 58 12 L 60 23 Z" fill="#f1c40f" stroke="#d35400" stroke-width="1.5" />
        <circle cx="50" cy="17" r="2.5" fill="#e74c3c" />
        <circle cx="42" cy="12" r="2" fill="#3498db" />
        <circle cx="58" cy="12" r="2" fill="#2ecc71" />
        <path d="M 38 52 Q 50 62 62 52 Z" fill="#c0392b" />
        <polygon points="42,52 44,55 46,52" fill="#fff" />
        <polygon points="54,52 56,55 58,52" fill="#fff" />
        <g transform="translate(82, 60) rotate(15)">
          <line x1="0" y1="-25" x2="0" y2="15" stroke="#7f8c8d" stroke-width="3" />
          <path d="M -8 -25 L -8 -15 Q 0 -10 8 -15 L 8 -25" stroke="#7f8c8d" stroke-width="2" fill="none" />
          <line x1="-8" y1="-25" x2="-8" y2="-28" stroke="#7f8c8d" stroke-width="2" />
          <line x1="0" y1="-25" x2="0" y2="-29" stroke="#7f8c8d" stroke-width="2" />
          <line x1="8" y1="-25" x2="8" y2="-28" stroke="#7f8c8d" stroke-width="2" />
        </g>
      </svg>
    `
  }
};

// ==========================================
// 4. 四個角色的 Q 版 SVG 造型
// ==========================================
const heroSVG = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="85" rx="25" ry="6" fill="rgba(44, 62, 80, 0.15)" />
    <path d="M 50 15 C 75 15 85 35 80 65 C 75 80 50 85 50 85 C 50 85 25 80 20 65 C 15 35 25 15 50 15 Z" fill="#2ecc71" />
    <path d="M 50 15 C 75 15 82 30 75 45 C 65 38 50 40 50 40 C 50 40 35 38 25 45 C 18 30 25 15 50 15 Z" fill="#f1c40f" />
    <rect x="47" y="10" width="6" height="15" rx="3" fill="#e74c3c" />
    <circle cx="40" cy="52" r="5" fill="#2c3e50" />
    <circle cx="40" cy="51" r="1.5" fill="#fff" />
    <circle cx="60" cy="52" r="5" fill="#2c3e50" />
    <circle cx="60" cy="51" r="1.5" fill="#fff" />
    <circle cx="33" cy="58" r="4" fill="#ff7675" opacity="0.6" />
    <circle cx="67" cy="58" r="4" fill="#ff7675" opacity="0.6" />
    <path d="M 46 59 Q 50 63 54 59" stroke="#2c3e50" stroke-width="3" fill="none" stroke-linecap="round" />
    <g transform="translate(12, 50)">
      <path d="M 0 0 C 15 0 20 10 15 25 C 10 32 0 35 0 35 C 0 35 -10 32 -15 25 C -20 10 -15 0 0 0 Z" fill="#3498db" stroke="#fff" stroke-width="2" />
      <path d="M -5 12 H 5 M 0 7 V 17" stroke="#fff" stroke-width="3" stroke-linecap="round" />
    </g>
    <g transform="translate(85, 52) rotate(15)">
      <path d="M -4 5 H 4 V -25 L 0 -32 L -4 -25 Z" fill="#bdc3c7" stroke="#2c3e50" stroke-width="2" />
      <rect x="-6" y="5" width="12" height="3" rx="1.5" fill="#d35400" />
      <rect x="-2" y="8" width="4" height="10" rx="2" fill="#7f8c8d" />
    </g>
  </svg>
`;

const elfSVG = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="85" rx="25" ry="6" fill="rgba(44, 62, 80, 0.15)" />
    <path d="M 50 20 C 70 20 78 35 75 65 C 72 78 50 82 50 82 C 50 82 28 78 25 65 C 22 35 30 20 50 20 Z" fill="#2ecc71" />
    <path d="M 35 50 L 50 82 L 65 50 Z" fill="#27ae60" />
    <circle cx="50" cy="40" r="22" fill="#ffe0bd" />
    <path d="M 28 40 Q 15 32 20 46 Z" fill="#ffe0bd" />
    <path d="M 72 40 Q 85 32 80 46 Z" fill="#ffe0bd" />
    <path d="M 28 35 C 35 20 65 20 72 35 C 70 28 60 25 50 28 C 40 25 30 28 28 35 Z" fill="#f1c40f" />
    <path d="M 28 35 Q 35 42 38 35" fill="none" stroke="#f1c40f" stroke-width="4" stroke-linecap="round" />
    <path d="M 72 35 Q 65 42 62 35" fill="none" stroke="#f1c40f" stroke-width="4" stroke-linecap="round" />
    <circle cx="42" cy="40" r="4" fill="#2c3e50" />
    <circle cx="42" cy="39" r="1.2" fill="#fff" />
    <circle cx="42" cy="42" r="1.5" fill="#2ecc71" />
    <circle cx="58" cy="40" r="4" fill="#2c3e50" />
    <circle cx="58" cy="39" r="1.2" fill="#fff" />
    <circle cx="58" cy="42" r="1.5" fill="#2ecc71" />
    <circle cx="34" cy="46" r="3" fill="#ff7675" opacity="0.6" />
    <circle cx="66" cy="46" r="3" fill="#ff7675" opacity="0.6" />
    <path d="M 47 47 Q 50 51 53 47" stroke="#2c3e50" stroke-width="2" fill="none" stroke-linecap="round" />
    <path d="M 38 24 Q 50 20 62 24" stroke="#27ae60" stroke-width="3" fill="none" />
    <circle cx="50" cy="20" r="3" fill="#f1c40f" />
    <g transform="translate(80, 50)">
      <line x1="0" y1="-20" x2="-10" y2="30" stroke="#d35400" stroke-width="3" stroke-linecap="round" />
      <circle cx="0" cy="-20" r="6" fill="#3498db" opacity="0.8" />
      <circle cx="0" cy="-20" r="3" fill="#fff" />
    </g>
  </svg>
`;

const archerSVG = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="85" rx="25" ry="6" fill="rgba(44, 62, 80, 0.15)" />
    <path d="M 50 20 C 70 20 78 35 75 65 C 72 78 50 82 50 82 C 50 82 28 78 25 65 C 22 35 30 20 50 20 Z" fill="#d35400" />
    <path d="M 30 32 L 50 24 L 70 32 L 65 60 L 35 60 Z" fill="#27ae60" />
    <circle cx="50" cy="40" r="22" fill="#ffe0bd" />
    <path d="M 28 32 C 30 15 70 15 72 32 C 60 22 40 22 28 32 Z" fill="#2ecc71" />
    <path d="M 60 22 Q 70 5 72 5 Q 67 15 60 22 Z" fill="#e74c3c" />
    <circle cx="42" cy="42" r="3.5" fill="#2c3e50" />
    <circle cx="42" cy="41" r="1" fill="#fff" />
    <circle cx="58" cy="42" r="3.5" fill="#2c3e50" />
    <circle cx="58" cy="41" r="1" fill="#fff" />
    <path d="M 47 48 Q 50 52 53 48" stroke="#2c3e50" stroke-width="2.5" fill="none" stroke-linecap="round" />
    <g transform="translate(15, 52)">
      <path d="M 0 -22 Q -12 0 0 22" fill="none" stroke="#e67e22" stroke-width="3" stroke-linecap="round" />
      <line x1="0" y1="-22" x2="0" y2="22" stroke="#bdc3c7" stroke-width="1.5" />
    </g>
    <g transform="translate(75, 55) rotate(-30)">
      <line x1="-15" y1="0" x2="15" y2="0" stroke="#7f8c8d" stroke-width="2" />
      <polygon points="15,0 10,-3 10,3" fill="#bdc3c7" />
      <polygon points="-15,0 -12,-3 -12,3" fill="#e74c3c" />
    </g>
  </svg>
`;

const mageSVG = `
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="85" rx="25" ry="6" fill="rgba(44, 62, 80, 0.15)" />
    <path d="M 50 20 C 70 20 78 35 75 65 C 72 78 50 82 50 82 C 50 82 28 78 25 65 C 22 35 30 20 50 20 Z" fill="#9b59b6" />
    <path d="M 35 35 L 50 48 L 65 35 Z" fill="#f1c40f" />
    <circle cx="50" cy="40" r="22" fill="#ffe0bd" />
    <path d="M 24 30 L 76 30 L 50 2 Z" fill="#8e44ad" />
    <path d="M 24 30 Q 50 25 76 30 Z" fill="#f1c40f" />
    <ellipse cx="50" cy="30" rx="28" ry="4" fill="#8e44ad" />
    <polygon points="50,10 52,14 56,14 53,17 54,21 50,19 46,21 47,17 44,14 48,14" fill="#f1c40f" />
    <circle cx="42" cy="42" r="4.5" fill="#2c3e50" />
    <circle cx="42" cy="41" r="1.2" fill="#fff" />
    <circle cx="42" cy="44" r="1.5" fill="#9b59b6" />
    <circle cx="58" cy="42" r="4.5" fill="#2c3e50" />
    <circle cx="58" cy="41" r="1.2" fill="#fff" />
    <circle cx="58" cy="44" r="1.5" fill="#9b59b6" />
    <path d="M 46 49 Q 50 54 54 49" stroke="#2c3e50" stroke-width="2" fill="none" stroke-linecap="round" />
    <g transform="translate(82, 50)">
      <line x1="0" y1="-25" x2="-8" y2="30" stroke="#7f8c8d" stroke-width="3" stroke-linecap="round" />
      <polygon points="0,-25 -6,-18 6,-18" fill="#f1c40f" />
      <circle cx="0" cy="-28" r="6" fill="#9b59b6" opacity="0.8" />
      <circle cx="0" cy="-28" r="3" fill="#fff" />
    </g>
  </svg>
`;

const charactersDatabase = {
  1: { name: "勇者", svg: heroSVG },
  2: { name: "精靈", svg: elfSVG },
  3: { name: "弓箭手", svg: archerSVG },
  4: { name: "魔法師", svg: mageSVG }
};

// 偵測是否為觸控/手機裝置
const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

// ==========================================
// 5. 遊戲狀態變數與控制元件
// ==========================================
let gameState = {
  currentScreen: 'start-screen',
  playerName: '血糖勇者',
  selectedCharacter: 1, // 預設為勇者 (1)
  hearts: 5,
  maxHearts: 5,
  currentLevel: 1,
  monsterHp: 60,
  monsterMaxHp: 60,
  combo: 0,
  correctCount: 0,
  wrongCount: 0,
  questionsPool: [],
  currentQuestion: null,
  isAnimating: false
};

// DOM 元素選取器
const DOM = {
  startScreen: document.getElementById('start-screen'),
  battleScreen: document.getElementById('battle-screen'),
  resultScreen: document.getElementById('result-screen'),
  btnStart: document.getElementById('btn-start'),
  btnRestart: document.getElementById('btn-restart'),
  btnSound: document.getElementById('btn-sound'),
  btnPlayAgain: document.getElementById('btn-play-again'),
  heartsContainer: document.getElementById('hearts-container'),
  stageBadge: document.getElementById('stage-badge'),
  playerCharacter: document.getElementById('player-character'),
  heroSprite: document.getElementById('hero-sprite'),
  comboBadge: document.getElementById('combo-badge'),
  monsterCharacter: document.getElementById('monster-character'),
  monsterLevelName: document.getElementById('monster-level-name'),
  monsterSprite: document.getElementById('monster-sprite'),
  monsterHpBar: document.getElementById('monster-hp-bar'),
  monsterHpText: document.getElementById('monster-hp-text'),
  effectLayer: document.getElementById('effect-layer'),
  questionText: document.getElementById('question-text'),
  cardsContainer: document.getElementById('cards-container'),
  resultTitle: document.getElementById('result-title'),
  resultDesc: document.getElementById('result-desc'),
  certHonor: document.getElementById('cert-honor'),
  statCorrect: document.getElementById('stat-correct'),
  statWrong: document.getElementById('stat-wrong')
};

// ==========================================
// 6. 遊戲主流程與初始邏輯
// ==========================================
function initGame() {
  // 渲染開始畫面上的角色頭像預覽
  const previewHero = document.getElementById('preview-hero');
  const previewElf = document.getElementById('preview-elf');
  const previewArcher = document.getElementById('preview-archer');
  const previewMage = document.getElementById('preview-mage');

  if (previewHero) previewHero.innerHTML = heroSVG;
  if (previewElf) previewElf.innerHTML = elfSVG;
  if (previewArcher) previewArcher.innerHTML = archerSVG;
  if (previewMage) previewMage.innerHTML = mageSVG;

  // 監聽角色選擇面板點擊
  const charOptions = document.querySelectorAll('.char-option');
  charOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      AudioFX.playClick();
      charOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      gameState.selectedCharacter = parseInt(opt.getAttribute('data-char'));
    });
  });

  // 監聽開始按鈕
  if (DOM.btnStart) {
    DOM.btnStart.addEventListener('click', () => {
      AudioFX.init(); // 藉由點擊啟動音效環境
      AudioFX.playClick();
      
      // 獲取姓名輸入
      const inputEl = document.getElementById('player-name-input');
      const inputVal = inputEl ? inputEl.value.trim() : '';
      gameState.playerName = inputVal || "血糖勇者";
      
      // 設定戰鬥畫面的勇者圖案與名稱
      if (DOM.heroSprite) DOM.heroSprite.innerHTML = charactersDatabase[gameState.selectedCharacter].svg;
      const charNameEl = DOM.playerCharacter ? DOM.playerCharacter.querySelector('.character-name') : null;
      if (charNameEl) charNameEl.innerText = gameState.playerName;
      
      switchScreen('battle-screen');
    });
  }
  
  if (DOM.btnRestart) {
    DOM.btnRestart.addEventListener('click', () => {
      AudioFX.playClick();
      resetGame();
    });
  }
  
  if (DOM.btnPlayAgain) {
    DOM.btnPlayAgain.addEventListener('click', () => {
      AudioFX.playClick();
      resetGame();
    });
  }

  if (DOM.btnSound) {
    DOM.btnSound.addEventListener('click', () => {
      AudioFX.toggleSound(DOM.btnSound);
    });
  }

  // 初始化問題池並重置狀態
  resetGameData();
}

function resetGame() {
  resetGameData();
  switchScreen('start-screen'); // 重新開始回到大廳，以便玩家重新命名與選擇角色
}

function resetGameData() {
  gameState.hearts = gameState.maxHearts;
  gameState.currentLevel = 1;
  gameState.combo = 0;
  gameState.correctCount = 0;
  gameState.wrongCount = 0;
  gameState.isAnimating = false;

  // 複製並隨機排列問題庫
  gameState.questionsPool = shuffleArray([...questionsDatabase]);

  // 設定第一關怪獸血量與名稱
  setupMonsterForCurrentLevel();
  updateHeartsHUD();
  updateComboHUD();
  
  // 載入第一個問題
  loadNextQuestion();
}

function setupMonsterForCurrentLevel() {
  const monster = monstersDatabase[gameState.currentLevel];
  if (!monster) return;
  gameState.monsterMaxHp = monster.maxHp;
  gameState.monsterHp = monster.maxHp;
  
  if (DOM.monsterLevelName) DOM.monsterLevelName.innerText = monster.name;
  if (DOM.monsterSprite) DOM.monsterSprite.innerHTML = monster.svg;
  if (DOM.stageBadge) DOM.stageBadge.innerText = `關卡 ${gameState.currentLevel} / 5`;
  
  updateMonsterHpBar();
}

// ==========================================
// 7. UI 更新輔助函式
// ==========================================
function switchScreen(screenId) {
  DOM.startScreen.classList.remove('active');
  DOM.battleScreen.classList.remove('active');
  DOM.resultScreen.classList.remove('active');

  if (screenId === 'start-screen') DOM.startScreen.classList.add('active');
  if (screenId === 'battle-screen') DOM.battleScreen.classList.add('active');
  if (screenId === 'result-screen') {
    DOM.resultScreen.classList.add('active');
    renderCertificate();
  }
  gameState.currentScreen = screenId;
}

function updateHeartsHUD() {
  DOM.heartsContainer.innerHTML = '';
  for (let i = 0; i < gameState.maxHearts; i++) {
    const heart = document.createElement('span');
    heart.className = 'heart-icon';
    heart.innerText = '❤️';
    if (i >= gameState.hearts) {
      heart.classList.add('lost');
    }
    DOM.heartsContainer.appendChild(heart);
  }
}

function updateMonsterHpBar() {
  const pct = Math.max(0, (gameState.monsterHp / gameState.monsterMaxHp) * 100);
  DOM.monsterHpBar.style.width = `${pct}%`;
  DOM.monsterHpText.innerText = `${gameState.monsterHp} / ${gameState.monsterMaxHp}`;
  
  // 如果血量低於 30%，血條呈橘色，否則紅色
  if (pct < 30) {
    DOM.monsterHpBar.style.background = 'linear-gradient(90deg, hsl(37, 90%, 51%) 0%, #ffeaa7 100%)';
  } else {
    DOM.monsterHpBar.style.background = 'linear-gradient(90deg, var(--accent) 0%, #ff7675 100%)';
  }
}

function updateComboHUD() {
  if (gameState.combo > 0) {
    DOM.comboBadge.innerText = `Combo x${gameState.combo}`;
    DOM.comboBadge.classList.add('show');
  } else {
    DOM.comboBadge.classList.remove('show');
  }
}

// ==========================================
// 8. 答題與卡牌處理邏輯
// ==========================================
function loadNextQuestion() {
  if (gameState.questionsPool.length === 0) {
    gameState.questionsPool = shuffleArray([...questionsDatabase]);
  }
  
  gameState.currentQuestion = gameState.questionsPool.pop();
  
  DOM.questionText.innerText = `[No.${500 - gameState.questionsPool.length}] ${gameState.currentQuestion.question}`;
  
  const shuffledOptions = shuffleArray([...gameState.currentQuestion.options]);
  renderCards(shuffledOptions);
  
  gameState.isAnimating = false;
}

function renderCards(options) {
  DOM.cardsContainer.innerHTML = '';
  options.forEach((optText, idx) => {
    const cardEl = document.createElement('div');
    cardEl.className = 'card';
    cardEl.innerText = optText;
    cardEl.addEventListener('click', () => handleCardClick(cardEl, optText));
    
    // 如果是電腦裝置，加入熱鍵提示
    if (!isTouchDevice) {
      const hint = document.createElement('span');
      hint.className = 'key-hint';
      hint.innerText = `${idx + 1}`;
      cardEl.appendChild(hint);
    }
    
    DOM.cardsContainer.appendChild(cardEl);
  });
}

function handleCardClick(cardEl, chosenText) {
  if (gameState.isAnimating) return;
  
  const isCorrect = (chosenText === gameState.currentQuestion.answer);
  
  if (isCorrect) {
    gameState.isAnimating = true;
    gameState.correctCount++;
    gameState.combo++;
    updateComboHUD();
    
    // 正確卡牌發光
    cardEl.classList.add('correct');
    AudioFX.playClick();
    
    // 排除其他卡牌
    const allCards = DOM.cardsContainer.querySelectorAll('.card');
    allCards.forEach(c => {
      if (c !== cardEl) c.classList.add('fade-out');
    });
    
    triggerAttackEffect();
  } else {
    // 答錯處理
    if (cardEl.classList.contains('wrong')) return;
    
    gameState.wrongCount++;
    gameState.combo = 0; // Combo 中斷
    updateComboHUD();
    
    cardEl.classList.add('wrong');
    AudioFX.playWrong();
    
    // 1. 鎖定並觸發怪獸攻擊動畫 (向左突進)
    gameState.isAnimating = true;
    DOM.monsterCharacter.classList.add('attack');
    
    setTimeout(() => {
      DOM.monsterCharacter.classList.remove('attack');
      
      // 2. 勇者受創震動與受擊音效
      DOM.playerCharacter.classList.add('hurt');
      AudioFX.playHit();
      
      // 扣除愛心
      gameState.hearts--;
      updateHeartsHUD();
      
      // 顯示受創飄字 (🛡️ Miss/受傷)
      spawnDamageNumber(DOM.playerCharacter, '💥 HP -1', false);
      
      setTimeout(() => {
        DOM.playerCharacter.classList.remove('hurt');
        
        // 3. 檢查生命是否歸零
        if (gameState.hearts <= 0) {
          AudioFX.playGameOver();
          setTimeout(() => {
            switchScreen('result-screen');
          }, 800);
        } else {
          gameState.isAnimating = false; // 未死則解鎖，可繼續選擇其他答案
        }
      }, 500);
      
    }, 250);
  }
}

// ==========================================
// 9. 戰鬥動畫與特效觸發
// ==========================================
function triggerAttackEffect() {
  // 1. 勇者前進攻擊動畫
  DOM.playerCharacter.classList.add('attack');
  AudioFX.playSlash();
  
  setTimeout(() => {
    DOM.playerCharacter.classList.remove('attack');
    
    // 2. 怪獸受創晃動
    DOM.monsterCharacter.classList.add('hurt');
    AudioFX.playHit();
    
    // 傷害計算 (Combo >= 3 暴擊)
    const isCrit = gameState.combo >= 3;
    const baseDmg = isCrit ? 40 : 20;
    const damage = baseDmg + Math.floor(Math.random() * 6);
    
    gameState.monsterHp = Math.max(0, gameState.monsterHp - damage);
    updateMonsterHpBar();
    
    // 3. 特效層加入斬擊與傷害漂浮數字
    spawnSlashEffect(DOM.monsterCharacter);
    spawnDamageNumber(DOM.monsterCharacter, isCrit ? `🔥 CRIT -${damage}` : `⚡ -${damage}`, isCrit);
    
    setTimeout(() => {
      DOM.monsterCharacter.classList.remove('hurt');
      
      // 4. 判斷怪獸是否死亡
      if (gameState.monsterHp <= 0) {
        handleMonsterDefeat();
      } else {
        setTimeout(loadNextQuestion, 400);
      }
    }, 450);
    
  }, 250);
}

function spawnSlashEffect(targetEl) {
  const rect = targetEl.getBoundingClientRect();
  const arenaRect = DOM.effectLayer.getBoundingClientRect();
  
  const slash = document.createElement('div');
  slash.className = 'slash-effect';
  
  const x = rect.left - arenaRect.left + (rect.width / 2) - 40;
  const y = rect.top - arenaRect.top + (rect.height / 2) - 40;
  
  slash.style.left = `${x}px`;
  slash.style.top = `${y}px`;
  
  DOM.effectLayer.appendChild(slash);
  setTimeout(() => slash.remove(), 300);
}

function spawnDamageNumber(targetEl, text, isCrit) {
  const rect = targetEl.getBoundingClientRect();
  const arenaRect = DOM.effectLayer.getBoundingClientRect();
  
  const num = document.createElement('div');
  num.className = `damage-number ${isCrit ? 'crit' : ''}`;
  num.innerText = text;
  
  const x = rect.left - arenaRect.left + (rect.width / 2) - 30;
  const y = rect.top - arenaRect.top - 20;
  
  num.style.left = `${x}px`;
  num.style.top = `${y}px`;
  
  DOM.effectLayer.appendChild(num);
  setTimeout(() => num.remove(), 800);
}

// ==========================================
// 10. 關卡結算與稱號判定
// ==========================================
function handleMonsterDefeat() {
  DOM.monsterCharacter.classList.add('die');
  AudioFX.playLevelUp();
  
  setTimeout(() => {
    DOM.monsterCharacter.classList.remove('die');
    
    const currentMonster = monstersDatabase[gameState.currentLevel];
    
    showLevelUpModal(currentMonster.defeatMsg, () => {
      if (gameState.currentLevel < 5) {
        gameState.currentLevel++;
        setupMonsterForCurrentLevel();
        loadNextQuestion();
      } else {
        AudioFX.playVictory();
        switchScreen('result-screen');
      }
    });
    
  }, 600);
}

function showLevelUpModal(message, callback) {
  const modalBg = document.createElement('div');
  modalBg.style.position = 'absolute';
  modalBg.style.top = '0';
  modalBg.style.left = '0';
  modalBg.style.width = '100%';
  modalBg.style.height = '100%';
  modalBg.style.backgroundColor = 'rgba(44, 62, 80, 0.7)';
  modalBg.style.display = 'flex';
  modalBg.style.justifyContent = 'center';
  modalBg.style.alignItems = 'center';
  modalBg.style.zIndex = '100';
  modalBg.style.padding = '20px';
  modalBg.style.backdropFilter = 'blur(5px)';
  
  const modal = document.createElement('div');
  modal.className = 'intro-card';
  modal.style.maxWidth = '450px';
  modal.style.width = '100%';
  modal.style.textAlign = 'center';
  modal.style.marginBottom = '0';
  modal.style.animation = 'correctBounce 0.4s ease-out';
  modal.style.border = '4px solid var(--primary)';
  
  const title = document.createElement('h3');
  title.innerText = '⚔️ 血糖怪獸已被擊退！';
  title.style.fontSize = '1.3rem';
  title.style.color = 'var(--primary-dark)';
  title.style.marginBottom = '12px';
  
  const text = document.createElement('p');
  text.innerText = message;
  text.style.fontSize = '1rem';
  text.style.lineHeight = '1.6';
  text.style.color = 'var(--dark)';
  text.style.marginBottom = '20px';
  
  const btn = document.createElement('button');
  btn.className = 'btn btn-primary';
  btn.innerText = gameState.currentLevel === 5 ? '查看終極稱號 🏆' : '前往下一關 ➡️';
  btn.style.padding = '10px 24px';
  btn.addEventListener('click', () => {
    AudioFX.playClick();
    modalBg.remove();
    callback();
  });
  
  modal.appendChild(title);
  modal.appendChild(text);
  modal.appendChild(btn);
  modalBg.appendChild(modal);
  document.getElementById('game-container').appendChild(modalBg);
}

function renderCertificate() {
  const isVictory = gameState.hearts > 0 && gameState.currentLevel === 5;
  
  DOM.statCorrect.innerText = gameState.correctCount;
  DOM.statWrong.innerText = gameState.wrongCount;
  
  // 更新證書姓名
  document.getElementById('cert-player-name').innerText = gameState.playerName;
  
  // 獲取當前所選角色名稱
  const roleName = charactersDatabase[gameState.selectedCharacter].name;
  
  if (isVictory) {
    DOM.resultTitle.innerText = `🏆 血糖${roleName}誕生！`;
    DOM.resultDesc.innerText = '你展現了無與倫比的健康與控糖知識，成功擊退所有血糖怪獸！';
    DOM.certHonor.innerText = `✨ 血糖${roleName} ✨`;
    DOM.certHonor.style.color = 'var(--primary)';
  } else {
    DOM.resultTitle.innerText = '💀 冒險尚未成功！';
    DOM.resultDesc.innerText = '別灰心！再接再厲，豐富控糖知識，就能再次發起挑戰！';
    
    if (gameState.correctCount >= 20) {
      DOM.certHonor.innerText = `🌟 控糖${roleName}大師 🌟`;
      DOM.certHonor.style.color = 'var(--primary)';
    } else if (gameState.correctCount >= 10) {
      DOM.certHonor.innerText = `🌱 控糖${roleName}實習生 🌱`;
      DOM.certHonor.style.color = 'var(--secondary)';
    } else {
      DOM.certHonor.innerText = `🥚 萌新${roleName} 🥚`;
      DOM.certHonor.style.color = '#7f8c8d';
    }
  }
}

// ==========================================
// 11. 通用洗牌與排序輔助函式
// ==========================================
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// 電腦裝置的鍵盤快捷鍵監聽 (按鍵 1, 2, 3, 4)
window.addEventListener('keydown', (e) => {
  if (isTouchDevice) return; // 手機裝置不啟用
  
  // 僅在戰鬥畫面且未播放動畫時響應
  if (gameState.currentScreen !== 'battle-screen' || gameState.isAnimating) return;
  
  const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3 };
  const cardIndex = keyMap[e.key];
  
  if (cardIndex !== undefined && DOM.cardsContainer) {
    const cards = DOM.cardsContainer.querySelectorAll('.card');
    if (cards && cards[cardIndex]) {
      cards[cardIndex].click(); // 模擬按鍵點擊卡牌
    }
  }
});

window.addEventListener('DOMContentLoaded', initGame);
