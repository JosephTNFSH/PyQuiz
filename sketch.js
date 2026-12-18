const banks=[basicTopics,apcsTopics], bankNames=['Python 基礎練習','APCS 程式識讀'];
let bankId=0,topics=banks[0];
function switchBank(id){
 if(phase!=='home')return;
 const old=root.querySelector('#count').value;
 bankId=id;topics=banks[id];home();
 if(old)root.querySelector('#count').value=old;
 root.querySelector('#bank'+id).focus({preventScroll:true});
}
function safeText(s){
 return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
const limits=[0,30,50,80], levels=['','簡單','中等','困難'];
let root,phase='home',mode=-1,deck,q,pos,score,hp,endAt,historyLog=[],clockNode,bar;
const css=`
#pyquiz .modes button{text-align:center;padding:12px 5px;line-height:1.35}
#pyquiz .modes [aria-pressed=true]{background:var(--mint);color:#092a2b}
#pyquiz .steps{color:#adf7e6;white-space:pre-wrap;font:0.94em/1.55 Consolas,monospace}
#pyquiz .solution{border-left:4px solid var(--mint)}
#pyquiz .solution p{color:#f3f5ff}
#pyquiz .solution strong{color:var(--mint)}
#pyquiz .solution strong.wrong{color:#ff9db5}
#pyquiz .bankname{color:var(--mint);font-size:.9em}
body{margin:0;background:#10162b}
#pyquiz{--mint:#69efcb;max-width:960px;margin:auto;padding:clamp(12px,3vw,30px);color:#f3f5ff;font:clamp(19px,2.2vw,23px)/1.5 system-ui,sans-serif;overflow-wrap:anywhere}
#pyquiz *{box-sizing:border-box}
#pyquiz header,.spread{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#pyquiz header{font:bold 18px monospace;letter-spacing:1px;color:var(--mint);margin:6px 0 20px}
#pyquiz h1{font-size:clamp(32px,6vw,52px);margin:0;letter-spacing:-1px}
#pyquiz h2{font-size:1.2em;margin:14px 0 10px}
#pyquiz p{margin:8px 0;color:#c3cee7}
#pyquiz button{font:inherit;font-weight:650;cursor:pointer;touch-action:manipulation;border:1px solid #435172;border-radius:13px;padding:13px;background:#202d4c;color:inherit;text-align:left;min-height:48px}
#pyquiz button:focus-visible{outline:3px solid #ffda7d;outline-offset:2px}
@media(hover:hover){#pyquiz button:hover:enabled{border-color:var(--mint);transform:translateY(-1px)}}
#pyquiz .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
#pyquiz .main,#pyquiz .yes{background:var(--mint);color:#092a2b;border-color:transparent}
#pyquiz .main{width:100%;text-align:center;margin:10px 0}
#pyquiz .no{background:#742e49;border-color:#ff91a7}
#pyquiz .box{background:#192441;border:1px solid #34415e;padding:16px;border-radius:16px;margin:12px 0}
#pyquiz pre{font:clamp(17px,2.6vw,23px)/1.55 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;overflow:auto;background:#090f20;padding:14px;border-radius:14px;color:#adf7e6;tab-size:4;margin:10px 0}
#pyquiz small{font: bold 16px monospace;opacity:.8;margin-right:10px}
#pyquiz .gold{color:#ffda7d}
#pyquiz .pink{color:#ff8caa}
#pyquiz .track{height:6px;background:#34415e;border-radius:6px;margin:10px 0 16px;overflow:hidden}
#pyquiz .track div{height:100%;background:var(--mint)}
#pyquiz .answer{font: bold clamp(23px,3vw,28px) monospace}
#pyquiz summary{cursor:pointer;padding:8px 0}
@media(max-width:600px){#pyquiz .topics{grid-template-columns:1fr}#pyquiz .grid{gap:7px}#pyquiz button{padding:10px}#pyquiz pre{padding:9px}#pyquiz header{margin-bottom:12px}}

#pyquiz .answer{min-width:0;text-align:center;padding:12px 4px}
#pyquiz .answer small{margin-right:6px}
#pyquiz .playarea{min-width:0}
@media(max-width:600px){
 #pyquiz{padding:12px}
 #pyquiz header{font-size:16px;letter-spacing:0}
 #pyquiz .times{display:grid;grid-template-columns:1fr;padding:12px}
 #pyquiz .times span{word-spacing:5px}
 #pyquiz .box{padding:12px}
 #pyquiz .answer{min-height:56px}
}
@media(orientation:landscape) and (max-height:560px) and (min-width:540px){
 #pyquiz{padding:8px 14px;font-size:19px}
 #pyquiz header{margin:0 0 6px;font-size:16px}
 #pyquiz:has(.playarea) header{display:none}
 #pyquiz .track{margin:4px 0 6px}
 #pyquiz h2{font-size:21px;margin:4px 0}
 #pyquiz .playarea{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(202px,1fr);gap:12px;align-items:start}
 #pyquiz .playarea .grid{margin:0;gap:7px;position:sticky;top:6px;grid-template-columns:repeat(2,minmax(0,1fr))}
 #pyquiz pre{margin:0;padding:10px;font-size:clamp(17px,2.2vw,20px);line-height:1.4}
 #pyquiz .answer{font-size:23px;min-height:56px}
 #pyquiz .answer small{display:block;font-size:15px}
 #pyquiz button{padding:8px}
 #pyquiz #quit{margin-top:8px}
 #pyquiz .topics{grid-template-columns:1fr 1fr}
 #pyquiz .times{display:flex}
}
`;
function setup(){
 let viewport=document.querySelector('meta[name="viewport"]');
 if(!viewport){
  viewport=document.createElement('meta');
  viewport.name='viewport';document.head.appendChild(viewport);
 }
 if(!viewport.content.includes('width=device-width'))viewport.content='width=device-width, initial-scale=1';
 if(typeof window.p5==='function')noCanvas();
 const style=document.createElement('style');
 style.textContent=css;document.head.appendChild(style);
 root=document.createElement('main');root.id='pyquiz';document.body.appendChild(root);
 try{historyLog=JSON.parse(localStorage.getItem('pyquiz-v1')||'[]')}catch{}
 home();
}
function show(html){
 root.innerHTML='<header><span>❯_ PY / QUEST</span><span>本模式最高分 '+best()+'</span></header>'+html;
 window.scrollTo(0,0);
}
function best(){return historyLog.reduce((v,a)=>(a[3]??0)===bankId?Math.max(v,a[1]):v,0)}
function title(i,b=bankId){return i<0?'綜合挑戰':banks[b][i][0]}
function bind(id,fn){root.querySelector('#'+id).onclick=fn}
function home(){
 phase='home';
 show(`<h1>Python 闖關練習</h1>
 <div class="grid modes" role="group" aria-label="選擇練習模式">${bankNames.map((name,i)=>`<button id="bank${i}" aria-pressed="${bankId===i}">${name}</button>`).join('')}</div>
 <p class="bankname">${bankId?'APCS 原創模擬題，非官方試題':'Python 基礎題'} · 10 個主題 · 200 題</p>
 <p>每局 3 顆心 · 答對 +10 分 · 答錯或超時 −1 顆心</p>
 <div class="box spread gold times"><span>★ 簡單 30 秒</span><span>★★ 中等 50 秒</span><span>★★★ 困難 80 秒</span></div>
 <form id="mix">
 <label class="spread">綜合挑戰題數（1–200 題）
 <input id="count" type="number" inputmode="numeric" min="1" max="200" step="1" required value="30" style="width:6em;padding:10px;border:1px solid #69efcb;border-radius:10px;background:#202d4c;color:white;font:inherit"></label>
 <button class="main" type="submit">開始隨機綜合挑戰 →</button>
 </form>
 <h2>主題練習 <small>每組 20 題</small></h2>
 <div class="grid topics">${topics.map(([t],i)=>`<button id="t${i}"><small>${String(i+1).padStart(2,'0')}</small>${t}</button>`).join('')}</div>
 <p>按 1–4 作答，Enter 繼續。也可用 Tab 選擇按鈕。</p>
 <details><summary>本機成績紀錄（${historyLog.length}）</summary>${records()}</details>`);
 bankNames.forEach((_,i)=>bind('bank'+i,()=>switchBank(i)));
 root.querySelector('#mix').onsubmit=e=>{
  e.preventDefault();
  start(-1,root.querySelector('#count').valueAsNumber);
 };
 topics.forEach((_,i)=>bind('t'+i,()=>start(i)));
}
function records(){return historyLog.slice(0,20).map(([m,s,d,b=0])=>`<p>${bankNames[b]} · ${title(m,b)} · ${s} 分　${new Date(d).toLocaleDateString()}</p>`).join('')||'尚無紀錄'}
function start(m,count=30){
 if(m<0&&(!Number.isInteger(count)||count<1||count>200))return;
 mode=m;score=0;hp=3;pos=0;
 deck=topics.flatMap(([_,rows],i)=>m<0||i===m?rows.map((r,j)=>[...r,i,j]):[]);
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
 }
 if(m<0)deck=deck.slice(0,count);
 else deck.sort((a,b)=>a[0]-b[0]);
 next();
}
function next(){
 if(!hp||pos===deck.length)return finish();
 q=deck[pos++].slice();
 const options=q[2].slice(),correct=options[q[3]];
 for(let i=options.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [options[i],options[j]]=[options[j],options[i]];
 }
 q[2]=options;q[3]=options.indexOf(correct);phase='play';render();
 endAt=performance.now()+limits[q[0]]*1000;
}
function render(pick){
 const [lv,code,choices,key,why,out,blank,topic,index]=q,live=phase==='play';
 show(`<div class="spread"><strong>${bankId?"APCS":"基礎"} · ${title(topic)} · ${pos}/${deck.length}</strong><b><span class="pink">${'♥'.repeat(hp)+'♡'.repeat(3-hp)}</span>　${score} 分</b></div>
 <div class="spread"><span class="gold">${'★'.repeat(lv)} ${levels[lv]}</span><b id="clock">${live?limits[lv]+' 秒':'已作答'}</b></div>
 <div class="track"><div id="bar"></div></div>
 <h2>${blank?'填入 ___，讓程式輸出 '+out:'這段 Python 會輸出什麼？'}</h2>
 <section class="playarea"><pre></pre><div class="grid">${choices.map((v,i)=>`<button id="a${i}" class="answer ${live?'':i===key?'yes':i===pick?'no':''}" ${live?'':'disabled'}><small>[${i+1}]</small>${v}</button>`).join('')}</div></section>
 ${live?'<button id="quit">結束本局</button>':`<div class="box solution" role="status"><strong class="${pick===key?'':'wrong'}">${pick===key?'答對了！ +10 分':(pick<0?'時間到':'答錯了')+' −1 ♥'}　正解 ${choices[key]}</strong><p>${blank?'將 '+choices[key]+' 填入空格。':''}${safeText(why)}</p>
 ${!bankId&&basicSteps[topic][index]?`<div class="steps">${safeText(basicSteps[topic][index])}</div>`:''}
 <p>程式輸出 <b>${out}</b></p></div><button class="main" id="next">${hp&&pos<deck.length?'下一題':'查看成績'}　↵</button>`}`);
 root.querySelector('pre').textContent=code;
 clockNode=root.querySelector('#clock');bar=root.querySelector('#bar');
 if(live){
  choices.forEach((_,i)=>bind('a'+i,()=>answer(i)));
  bind('quit',()=>{if(performance.now()>=endAt)answer(-1);else finish()});
 }else root.querySelector('#next').onclick=next;
}
function answer(i){
 if(phase!=='play')return;
 if(performance.now()>=endAt)i=-1;
 phase='review';if(i===q[3])score+=10;else hp--;
 render(i);
 root.querySelector('#next').focus({preventScroll:true});
 const explanation=root.querySelector('.solution');
 if(explanation.getBoundingClientRect().bottom>window.innerHeight){
  explanation.scrollIntoView({block:'start'});
 }else root.querySelector('#next').scrollIntoView({block:'nearest'});
}
function draw(){
 if(phase!=='play')return;
 const ms=endAt-performance.now();
 if(ms<=0)return answer(-1);
 clockNode.textContent=Math.ceil(ms/1000)+' 秒';
 bar.style.width=100*ms/(limits[q[0]]*1000)+'%';
 if(ms<6000)bar.style.background='#ff8caa';
}
function finish(){
 const done=pos-(phase==='play'?1:0);
 phase='done';
 historyLog.unshift([mode,score,Date.now(),bankId]);
 try{localStorage.setItem('pyquiz-v1',JSON.stringify(historyLog))}catch{}
 show(`<p>${bankNames[bankId]} · ${title(mode)} · ${!hp?'愛心用完了':done===deck.length?'挑戰完成！':'本局結束'}</p><h1>${score} 分</h1>
 <div class="box">答對 ${score/10} 題 ／ 已作答 ${done} 題</div>
 <button class="main" id="again">再玩一次</button><button id="home">回到主選單</button>
 <h2>最近成績</h2>${records()}`);
 bind('again',()=>start(mode,deck.length));bind('home',home);
}
function keyPressed(e){
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 if(phase==='play'&&/^[1-4]$/.test(e.key)){answer(Number(e.key)-1);return false}
 if(phase==='review'&&e.key==='Enter'){next();return false}
}


if(typeof window.p5!=='function'){
 setup();
 window.addEventListener('keydown',e=>{if(keyPressed(e)===false)e.preventDefault()});
 setInterval(draw,50);
}
