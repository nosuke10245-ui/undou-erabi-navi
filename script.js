const screen = document.getElementById('screen');
const progressBar = document.getElementById('progress-bar');
const stepLabel = document.getElementById('step-label');
const progressLabel = document.getElementById('progress-label');

const activities = {
  swim:{name:'水泳',icon:'🏊',desc:'水の浮力を利用して、全身を使う運動です。泳ぐ距離や休憩を自分のペースで調整できます。',cost:'施設利用料が必要（施設ごとに異なる）',gear:'水着・水泳帽・ゴーグル',place:'プール'},
  cycle:{name:'サイクリング',icon:'🚲',desc:'自転車で移動しながら体を動かします。距離やペースを調整しやすい運動です。',cost:'自転車・レンタル料金など',gear:'自転車・ヘルメット',place:'自転車道・公園周辺など'},
  tabletennis:{name:'卓球',icon:'🏓',desc:'台をはさんでラリーを楽しむ運動です。短い時間から始めやすく、屋内施設でも行えます。',cost:'施設・用具の利用料（施設ごとに異なる）',gear:'ラケット・室内用シューズ',place:'体育館・卓球場'},
  badminton:{name:'バドミントン',icon:'🏸',desc:'ラケットでシャトルを打ち合う運動です。人数や強度を調整して楽しめます。',cost:'施設・用具の利用料（施設ごとに異なる）',gear:'ラケット・室内用シューズ',place:'体育館・バドミントンコート'},
  yoga:{name:'ヨガ・ストレッチ',icon:'🧘',desc:'呼吸を意識しながら、無理のない範囲で体を動かす活動です。',cost:'自宅なら無料、教室は参加費が必要',gear:'動きやすい服・マット（任意）',place:'自宅・教室・公共施設'},
  walk:{name:'ウォーキング',icon:'🚶',desc:'自分のペースで歩くシンプルな運動です。時間や距離を短く設定することもできます。',cost:'基本無料',gear:'歩きやすい靴',place:'公園・歩道など'},
  strength:{name:'筋力トレーニング',icon:'💪',desc:'自重や軽い器具を使い、無理のない範囲で筋力を高める運動です。',cost:'自宅なら無料、ジムは利用料が必要',gear:'動きやすい服・必要に応じてマット',place:'自宅・トレーニング施設'},
  dance:{name:'ダンス',icon:'💃',desc:'音楽に合わせて体を動かす運動です。好きな曲や振り付けで楽しめます。',cost:'自宅なら無料、教室は参加費が必要',gear:'動きやすい服・室内用シューズ',place:'自宅・ダンススタジオ'},
  chair:{name:'椅子に座って行う体操',icon:'🪑',desc:'椅子に座った姿勢を中心に行う体操です。体調に合わせて動きを調整できます。',cost:'基本無料',gear:'安定した椅子・動きやすい服',place:'自宅・地域施設'}
};

let answers = {};
let locationData = {pref:'', city:''};
let step = 0;
let resultKey = '';

const questions = [
  {key:'water',q:'水の中で体を動かすのは好き？',hint:'プールでの活動をイメージしてね。',yes:'swim',no:'q2'},
  {key:'q2',q:'移動しながら景色を楽しむ運動がいい？',hint:'自転車で移動するような活動です。',yes:'cycle',no:'q3'},
  {key:'q3',q:'ラケットや道具を使う運動に興味がある？',hint:'ボールやシャトルを打ち合う活動など。',yes:'q4',no:'q5'},
  {key:'q4',q:'ネットを越えてシャトルを打ち合う運動がいい？',hint:'ラケットを使う2つのスポーツから選びます。',yes:'badminton',no:'tabletennis'},
  {key:'q5',q:'音楽に合わせて体を動かすのが好き？',hint:'振り付けやリズムに合わせる活動です。',yes:'dance',no:'q6'},
  {key:'q6',q:'ゆっくりした動きや呼吸を意識する運動がいい？',hint:'落ち着いたペースで行う活動です。',yes:'yoga',no:'q7'},
  {key:'q7',q:'道具を使わず、自分の体を使う運動がいい？',hint:'自宅でも取り組みやすい活動です。',yes:'strength',no:'q8'},
  {key:'q8',q:'椅子に座ったまま行える運動がいい？',hint:'立ったり移動したりすることを少なくした活動です。',yes:'chair',no:'walk'}
];

function setProgress(n,label){
  const pct = n===0?0:n===1?12:Math.min(12+(n-1)*11,90);
  progressBar.style.width=pct+'%';
  stepLabel.textContent=n===0?'START':`STEP ${n}`;
  progressLabel.textContent=label;
}
function renderStart(){
  setProgress(0,'地域を入力');
  screen.innerHTML=`
    <div class="kicker">START HERE</div>
    <h2 class="question">まずは、探したい地域を教えてね。</h2>
    <p class="hint">近くで運動できる場所を探すために使います。番地や詳しい住所は入力しないでください。</p>
    <label class="field-label" for="pref">都道府県</label>
    <select id="pref"><option value="">選択してください</option>${prefectures.map(p=>`<option>${p}</option>`).join('')}</select>
    <label class="field-label" for="city">市区町村（任意）</label>
    <input class="field" id="city" placeholder="例：川崎市高津区" maxlength="30">
    <div class="actions"><button class="btn btn-primary" id="start">診断を始める →</button></div>`;
  document.getElementById('start').onclick=()=>{
    const pref=document.getElementById('pref').value;
    if(!pref){alert('都道府県を選択してください。');return;}
    locationData={pref,city:document.getElementById('city').value.trim()};
    step=0;answers={};renderQuestion();
  };
}
function renderQuestion(){
  const q=questions[step];
  setProgress(step+1,`${step+1} / ${questions.length}`);
  screen.innerHTML=`
    <div class="kicker">QUESTION ${step+1} / ${questions.length}</div>
    <h2 class="question">${q.q}</h2><p class="hint">${q.hint}</p>
    <div class="choice-list">
      <button class="choice" id="yes">はい <small>当てはまる・興味がある</small></button>
      <button class="choice" id="no">いいえ <small>当てはまらない・別の方がいい</small></button>
    </div>
    <div class="actions"><button class="btn btn-secondary" id="back">← 戻る</button></div>`;
  document.getElementById('yes').onclick=()=>answer(true);
  document.getElementById('no').onclick=()=>answer(false);
  document.getElementById('back').onclick=()=>{if(step===0)renderStart();else{step--;renderQuestion();}};
}
function answer(yes){
  const q=questions[step];answers[q.key]=yes;
  const next=yes?q.yes:q.no;
  if(activities[next]){resultKey=next;renderSafety();}
  else{step=questions.findIndex(x=>x.key===next);renderQuestion();}
}
function renderSafety(){
  setProgress(questions.length+1,'安全確認');
  screen.innerHTML=`
    <div class="kicker">SAFETY CHECK</div>
    <h2 class="question">運動を始める前に確認しよう。</h2>
    <p class="hint">安全に利用してもらうための大切な確認です。</p>
    <div class="notice">現在、痛み・けが・体調不良がある、または医師などから運動を制限されている場合は、この診断結果だけで運動を決めないでください。始める前に医師などの専門家に相談しましょう。</div>
    <div class="actions"><button class="btn btn-primary" id="show">結果を見る</button><button class="btn btn-secondary" id="restart">最初から</button></div>`;
  document.getElementById('show').onclick=renderResult;
  document.getElementById('restart').onclick=renderStart;
}
function renderResult(){
  const a=activities[resultKey];setProgress(100,'診断完了');progressBar.style.width='100%';
  screen.innerHTML=`
    <div class="kicker">YOUR RESULT</div><div class="result-icon">${a.icon}</div>
    <h2 class="result-title">おすすめは「${a.name}」！</h2>
    <p class="result-desc">${a.desc}</p>
    <div class="info-grid">
      <div class="info"><b>費用の目安</b><span>${a.cost}</span></div>
      <div class="info"><b>必要な道具</b><span>${a.gear}</span></div>
      <div class="info"><b>できる場所</b><span>${a.place}</span></div>
      <div class="info"><b>入力した地域</b><span>${locationData.pref}${locationData.city?' '+escapeHtml(locationData.city):''}</span></div>
    </div>
    <div class="notice">費用や利用条件は施設によって異なります。体調に不安がある場合は、無理に始めず専門家に相談してください。</div>
    <div class="result-actions"><button class="btn btn-primary" id="places">この運動ができる場所を探す</button><button class="btn btn-secondary" id="again">もう一度診断する</button></div>
    <p class="hint" style="margin-top:15px">※施設検索機能は次の開発段階で追加します。現在は地域と運動名を使って検索できます。</p>`;
  document.getElementById('places').onclick=()=>{
    const q=encodeURIComponent(`${locationData.pref} ${locationData.city} ${a.name} できる施設`);
    window.open(`https://www.google.com/search?q=${q}`,'_blank','noopener');
  };
  document.getElementById('again').onclick=renderStart;
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const prefectures=['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
renderStart();
