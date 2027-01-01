// 사용법: node tools/build.js <munjin 저장소의 gi/index.html 경로>
// data/ 의 내용과 munjin 소화기 문진표의 이물 칸 검색 규칙(ING_RX)을 읽어 index.html 을 만든다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..'),req=f=>require(path.join(ROOT,'data',f));
const SRC=req('sources.js'),D=req('substances.js'),FP=req('false-positives.js'),C=req('clinical.js'),E=req('timeline.js'),P=req('phases.js'),T=req('detail.js'),GL=req('glossary.js'),K=req('calculator.js'),ST=req('clinic-stock.js');
const munjin=process.argv[2];
if(!munjin){console.error('munjin 의 gi/index.html 경로를 넣어 주세요');process.exit(1)}
const line=fs.readFileSync(munjin,'utf8').split('\n').find(l=>l.startsWith('const ING_RX='));
if(!line){console.error('ING_RX 를 찾지 못했습니다');process.exit(1)}
const RX=vm.runInNewContext('('+line.replace(/^const ING_RX=/,'').replace(/;\s*$/,'')+')',Object.create(null));
const rxj=RX.map(([l,r])=>[l,r.source]);
const hits=Object.fromEntries(D.map(e=>[e.n,e.kw.map(k=>{const w=k.replace('*','');return [k,RX.filter(([l,r])=>r.test(w)).map(([l])=>l)]})]));
const rows=D.map(e=>{const c=C[e.n];return {id:E[e.n].id,ev:E[e.n].ev,ph:P[e.n]||[],dt:T[e.n]||{},cx:K[e.n]||null,alt:ST.alt.map((a,i)=>(a.for?a.for.includes(e.n):a.when.some(w=>(c.tx||'').includes(w)))?i:-1).filter(i=>i>=0),n:e.n,g:e.g,sp:e.sp,lv:e.lv,dose:e.dose,onset:e.onset,note:e.note,h:hits[e.n].map(([k,h])=>[k,h.length?1:0]),fp:FP[e.n]||[],tx:c.tx,an:c.an,tl:c.tl,lab:c.lab,src:[...new Set([...e.src,...(c.s||[]),...ST.alt.filter(a=>a.for?a.for.includes(e.n):a.when.some(w=>(c.tx||'').includes(w))).flatMap(a=>a.src)])]}});
let tot=0,caught=0;rows.forEach(r=>r.h.forEach(([k,c])=>{tot++;caught+=c}));
const ORDER=['음식','사람 약','동물 약','기호품·마약류','쥐약·살충제','생활화학','원예·비료','식물','동물 독','이물'];
const groups=[...new Set(D.map(e=>e.g))].sort((a,b)=>(ORDER.indexOf(a)+99)%99-(ORDER.indexOf(b)+99)%99);
const stk=Object.fromEntries([...ST.have.map(k=>[k,['h','원내 있음']]),...ST.none.map(k=>[k,['n','원내 없음']]),...ST.psy.map(k=>[k,['p','원내 없음 (향정)']])]);
const gstat=groups.map(g=>{let t=0,c=0;rows.filter(r=>r.g===g).forEach(r=>r.h.forEach(x=>{t++;c+=x[1]}));return [g,t,c]});
const gk=GL.map(x=>x[0]).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
const S=Object.fromEntries(Object.entries(SRC).filter(([k])=>rows.some(r=>r.src.includes(k))));
const html=`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>반려동물 독성 물질 한글 검색어표</title>
<meta name="claude:search" content="개와 고양이 중독 물질과 삼킨 이물 ${D.length}가지의 진료 참고표입니다. 왼쪽 목록에서 고르면 오른쪽에 위험 기준 눈금과 체중·먹은 양을 넣는 용량 계산기, 해독제, 병원 상비약 표시가 붙은 처치 방향, 검사와 시기, 시간대별 중독 경과 그림, 보호자가 적을 법한 한글 검색어가 나옵니다. 큰 글씨와 여백의 발표 슬라이드 같은 화면입니다. 중독 처치 요약, 독성 물질 사전이라고도 할 수 있습니다.">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css">
<style>
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#000000);--side:light-dark(#f5f5f7,#111113);--pan:light-dark(#f5f5f7,#1c1c1e);--ink:light-dark(#1d1d1f,#f5f5f7);--mut:light-dark(#6e6e73,#98989d);--hair:light-dark(#d2d2d7,#38383a);--red:light-dark(#e30000,#ff453a);--org:light-dark(#c25e00,#ff9f0a);--blue:light-dark(#0066cc,#2997ff);--gray:light-dark(#86868b,#8e8e93);--sel:light-dark(#0071e3,#0a84ff)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 "Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",system-ui,sans-serif;letter-spacing:-.01em;word-break:keep-all;overflow-x:clip;-webkit-font-smoothing:antialiased}
.app{display:grid;grid-template-columns:340px minmax(0,1fr);min-height:100vh}
aside{background:var(--side);position:sticky;top:0;height:100vh;overflow:auto;padding:28px 16px 40px;border-right:1px solid var(--hair)}
aside h1{font-size:26px;line-height:1.15;font-weight:700;letter-spacing:-.025em;margin:0 6px 2px}
aside .sub{color:var(--mut);font-size:14px;margin:0 6px 18px}
input[type=search]{width:100%;font:inherit;font-size:16px;padding:9px 14px;border:0;border-radius:10px;background:light-dark(#e8e8ed,#2c2c2e);color:var(--ink);min-height:40px}
input[type=search]::placeholder{color:var(--mut)}
.seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:light-dark(#e8e8ed,#2c2c2e);border-radius:9px;padding:2px;margin:12px 0 8px}
.seg label{position:relative;text-align:center;font-size:14px;font-weight:500;border-radius:7px;min-height:32px;display:grid;place-items:center;cursor:pointer}
.seg input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.seg label:has(input:checked){background:light-dark(#fff,#636366);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.tog{display:flex;gap:6px;flex-wrap:wrap}
.tog label{position:relative;font-size:13.5px;font-weight:500;padding:6px 13px;border-radius:99px;border:1px solid var(--hair);cursor:pointer;min-height:32px;display:flex;align-items:center}
.tog input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.tog label:has(input:checked){background:var(--ink);color:var(--bg);border-color:var(--ink)}
label:has(input:focus-visible),a:focus-visible,button:focus-visible,input[type=search]:focus-visible{outline:3px solid var(--sel);outline-offset:2px}
#probe{font-size:13px;color:var(--mut);margin:10px 6px 0;line-height:1.45}#probe:empty{display:none}#probe b{color:var(--ink);font-weight:600}
nav{margin-top:14px}
nav h2{font-size:12.5px;font-weight:600;color:var(--mut);margin:18px 10px 4px}
nav a{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;color:inherit;text-decoration:none;font-size:15px;line-height:1.3;min-height:40px}
nav a:hover{background:light-dark(#e8e8ed,#2c2c2e)}
nav a[aria-current]{background:var(--sel);color:#fff}
nav a[aria-current] .an{color:#fff}
.dot{width:8px;height:8px;border-radius:50%;flex:none}
.d3{background:var(--red)}.d2{background:var(--org)}.d1{background:var(--gray)}
nav .an{margin-left:auto;font-size:12px;color:var(--blue);font-weight:600;flex:none}
nav .chk{margin-top:22px;font-weight:600}
.cnt{font-size:12.5px;color:var(--mut);margin:12px 10px 0}
main{padding:56px clamp(20px,5vw,72px) 90px;max-width:1080px;width:100%}
.back{display:none}
.eyebrow{color:var(--mut);font-size:17px;font-weight:500;margin:0 0 6px}
.title{font-size:clamp(38px,5.4vw,64px);line-height:1.06;font-weight:700;letter-spacing:-.035em;margin:0 0 18px}
.status{display:flex;flex-wrap:wrap;gap:10px 28px;font-size:19px;font-weight:600;margin:0 0 34px}
.status .lv3{color:var(--red)}.status .lv2{color:var(--org)}.status .lv1{color:var(--mut)}
.status .anti{color:var(--blue)}.status .noan{color:var(--mut);font-weight:500}
.lede{font-size:clamp(21px,2.4vw,28px);line-height:1.38;font-weight:600;letter-spacing:-.02em;margin:0 0 40px;max-width:30em}
.lede small{display:block;font-size:15px;font-weight:500;color:var(--mut);letter-spacing:0;margin-bottom:6px}
.pan{background:var(--pan);border-radius:22px;padding:28px clamp(18px,3vw,34px);margin:0 0 20px}
.pan h3{font-size:22px;font-weight:700;letter-spacing:-.02em;margin:0 0 16px}
.two{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:20px}
.two .pan{margin:0}
ol.steps{list-style:none;counter-reset:s;margin:0;padding:0}
ol.steps li{counter-increment:s;position:relative;padding:0 0 14px 34px;font-size:16px;line-height:1.55}
ol.steps li::before{content:counter(s);position:absolute;left:0;top:1px;width:23px;height:23px;border-radius:50%;background:var(--ink);color:var(--bg);font-size:13px;font-weight:700;display:grid;place-items:center}
ul.ticks{list-style:none;margin:0;padding:0}
ul.ticks li{padding:0 0 12px 18px;position:relative;font-size:16px;line-height:1.55}
ul.ticks li::before{content:"";position:absolute;left:2px;top:.62em;width:7px;height:7px;border-radius:50%;background:var(--blue)}
.tl{display:grid;gap:9px}
.tr{display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px;align-items:center}
.tr span{font-size:14.5px;line-height:1.35}
.trk{position:relative;height:22px}
.trk::before{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:var(--hair)}
.trk i{position:absolute;top:3px;height:16px;border-radius:99px;min-width:8px}
.trk i.pt{width:14px;height:14px;top:4px;margin-left:-7px;min-width:0}
.trk i.k{width:3px;height:22px;top:0;border-radius:2px;margin-left:-1.5px;min-width:0}
.cw{background:var(--blue)}.ct{background:light-dark(#b3d3f5,#1d4f80)}.cs{background:var(--org)}.co{background:var(--red)}.ck{background:var(--red)}.cl{background:var(--ink)}.cr{background:var(--gray)}
.axis{position:relative;height:20px;margin-left:236px;font-size:12px;color:var(--mut)}
.axis b{position:absolute;transform:translateX(-50%);font-weight:500;white-space:nowrap}
.axis b:first-child{transform:none}.axis b:last-child{transform:translateX(-100%)}
.leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;color:var(--mut);margin-top:16px}
.leg i{display:inline-block;width:18px;height:8px;border-radius:99px;margin-right:6px;vertical-align:1px}
.txt{font-size:16px;color:var(--ink);margin:0}

.risk{margin:0 0 40px;max-width:46em}
.risk .rh{font-size:15px;font-weight:600;color:var(--mut);margin:0 0 10px;letter-spacing:0}
dl.rr{margin:0}
dl.rr>div{display:grid;grid-template-columns:5em minmax(0,1fr);gap:18px;padding:12px 0;border-top:1px solid var(--hair)}
dl.rr>div:first-child{border-top:0;padding-top:2px}
dl.rr.nolab>div{grid-template-columns:minmax(0,1fr)}dl.rr.nolab dt{display:none}
dl.rr dt{font-size:15px;font-weight:600;color:var(--mut);padding-top:4px}
dl.rr dd{margin:0;font-size:clamp(19px,2.1vw,24px);font-weight:600;line-height:1.38;letter-spacing:-.02em}
.calc .hd{display:flex;flex-wrap:wrap;align-items:flex-end;gap:6px 22px;margin:0 0 6px}
.calc .val.vs{color:var(--org)}.calc .val.vl{color:var(--red)}
.calc .tot{margin:0 0 6px}.calc .tot b{color:var(--ink);font-weight:600}
.calc .row{background:var(--pan);border-radius:16px;padding:16px 18px;margin-top:18px}
.calc .rl{width:100%;font-size:13px;font-weight:700;color:var(--mut);margin-bottom:-4px}
.calc .row input[type=number],.calc .row select{background:var(--bg)}
.calc .sp2{background:var(--bg)}
ul.ths li .v small{font-size:12px;font-weight:500;color:var(--mut)}
.stk{display:inline-block;font-size:11px;font-weight:700;padding:1px 7px;border-radius:99px;margin-left:5px;vertical-align:2px;letter-spacing:0;white-space:nowrap}
.stk.h{background:light-dark(#e3f1e6,#163d22);color:light-dark(#1d7a35,#5fd37f)}
.stk.n{background:light-dark(#fde7e5,#4a1a17);color:var(--red)}
.stk.p{background:var(--hair);color:var(--mut)}
p.alt{margin:16px 0 0;padding:14px 16px;border-radius:14px;background:var(--bg);font-size:15px;line-height:1.5}
.uh,.un,.up{text-decoration-line:underline;text-decoration-thickness:2px;text-underline-offset:4px;text-decoration-skip-ink:none}
.uh{text-decoration-color:light-dark(#2e9e4f,#5fd37f)}
.un,.up{text-decoration-color:light-dark(#8a4fd1,#c39bff)}
.ko{font-size:.7em;font-weight:400;color:var(--mut);opacity:.8;margin-left:.25em;letter-spacing:0}
.calc .row{display:flex;flex-wrap:wrap;gap:12px 14px;align-items:flex-end}
.calc .f{display:grid;gap:5px;font-size:13px;font-weight:600;color:var(--mut)}
.calc input[type=number],.calc select{font:inherit;font-size:16px;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:var(--bg);color:var(--ink)}
.calc input[type=number]{width:7.5em}
.calc select{max-width:100%}
.calc .sp2{display:inline-grid;grid-template-columns:1fr 1fr;background:var(--bg);border-radius:9px;padding:2px}
.calc .sp2 label{position:relative;font-size:14px;font-weight:600;padding:0 16px;min-height:40px;display:grid;place-items:center;border-radius:7px;cursor:pointer;color:var(--ink)}
.calc .sp2 input{position:absolute;opacity:0;inset:0;margin:0}
.calc .sp2 label:has(input:checked){background:var(--ink);color:var(--bg)}
.calc .out{margin-top:24px}
.calc .val{font-size:clamp(40px,6vw,64px);font-weight:700;letter-spacing:-.04em;line-height:1}
.calc .val small{font-size:.32em;font-weight:600;color:var(--mut);letter-spacing:0;margin-left:6px}
.calc .tot{font-size:15px;color:var(--mut);margin:6px 0 18px}
.scale{position:relative;height:34px;margin:8px 0 6px}
.scale::before{content:"";position:absolute;left:0;right:0;top:15px;height:4px;border-radius:99px;background:linear-gradient(90deg,var(--hair),light-dark(#ffc9c4,#5a1f1c))}
.scale i{position:absolute;top:8px;width:2px;height:18px;margin-left:-1px;background:var(--org)}
.scale i.l{background:var(--red)}
.scale b{position:absolute;top:5px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 4px var(--pan)}
ul.ths{list-style:none;margin:10px 0 0;padding:0}
ul.ths li{display:grid;grid-template-columns:7.5em minmax(0,1fr) auto;gap:12px;padding:9px 0;border-top:1px solid var(--hair);font-size:15px;align-items:baseline}
ul.ths li .v{font-weight:700}
ul.ths li .k{font-size:13px;font-weight:700;white-space:nowrap}
ul.ths li.over .k{color:var(--red)}ul.ths li.under .k{color:var(--mut)}
ul.ths li.l .v{color:var(--red)}
.calc .nt{font-size:13.5px;color:var(--mut);margin:14px 0 0}
details.more{margin:0 0 20px}
details.more>summary{list-style:none;display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:17px;font-weight:600;color:var(--blue);min-height:44px;padding:0 20px;border-radius:99px;border:1.5px solid var(--blue)}
details.more>summary::-webkit-details-marker{display:none}
details.more>summary::after{content:"›";font-size:22px;line-height:1;transform:rotate(90deg);transition:transform .2s}
details.more[open]>summary::after{transform:rotate(-90deg)}
details.more[open]>summary{background:var(--blue);color:light-dark(#fff,#000)}
.deep{margin-top:20px;display:grid;gap:0}
.deep div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:20px;padding:22px 0;border-top:1px solid var(--hair)}
.deep div:first-child{border-top:0}
.deep h4{margin:0;font-size:15px;font-weight:700;color:var(--mut)}
.deep p{margin:0;font-size:17px;line-height:1.7}
@media(max-width:640px){.deep div{grid-template-columns:minmax(0,1fr);gap:6px}}
.phs{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:0;margin:0}
.ph{padding:4px 22px 6px 0;border-left:0}
.ph+.ph{padding-left:22px;border-left:1px solid var(--hair)}
.ph .no{font-size:44px;font-weight:300;line-height:1;letter-spacing:-.04em;color:var(--mut)}
.ph h4{font-size:18px;font-weight:700;margin:8px 0 2px;letter-spacing:-.015em}
.ph .when{font-size:14px;font-weight:600;color:var(--blue);margin:0 0 8px}
.ph p{font-size:15px;margin:0;line-height:1.55}
@media(max-width:640px){.ph+.ph{border-left:0;padding-left:0;border-top:1px solid var(--hair);padding-top:16px;margin-top:16px}.ph{padding-right:0}}
.muted{color:var(--mut)}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chips span{font-size:14px;padding:4px 11px;border-radius:99px;background:var(--bg)}
.chips .x{color:var(--red);box-shadow:inset 0 0 0 1px light-dark(#f3c0c0,#5c2222)}
.chips .f{text-decoration:underline dotted;text-underline-offset:3px}
mark{background:light-dark(#fff2a8,#5a4b00);color:inherit;border-radius:3px;padding:0 2px}
.fpn{font-size:13.5px;color:var(--mut);margin:12px 0 0}
.src{font-size:13.5px;margin-top:24px;color:var(--mut)}.src a{color:var(--blue);text-decoration:none;margin-right:16px;display:inline-block}
.src a:hover{text-decoration:underline}
.big{font-size:clamp(72px,12vw,150px);font-weight:700;letter-spacing:-.05em;line-height:.95;margin:6px 0 8px}
.bars .r{display:grid;grid-template-columns:7.5em minmax(0,1fr) 4.5em;gap:14px;align-items:center;margin:12px 0;font-size:16px}
.track{height:12px;background:light-dark(#e8e8ed,#2c2c2e);border-radius:99px;overflow:hidden}.track i{display:block;height:100%;background:var(--blue);border-radius:99px}
.bars .n{font-size:14px;color:var(--mut);text-align:end}
ol.fix{margin:0;padding-left:1.3em;font-size:17px}ol.fix li{margin:0 0 14px;padding-left:4px}
.foot{font-size:13.5px;color:var(--mut);margin-top:36px;line-height:1.6}
@media(max-width:860px){
.app{grid-template-columns:minmax(0,1fr)}
aside{position:static;height:auto;border-right:0;padding-top:22px}
body.show aside{display:none}body:not(.show) main{display:none}
.back{display:inline-flex;align-items:center;min-height:44px;color:var(--blue);text-decoration:none;font-size:17px;margin:-34px 0 14px}
main{padding-top:48px}
.two{grid-template-columns:minmax(0,1fr)}
.tr{grid-template-columns:minmax(0,1fr);gap:3px}
.axis{margin-left:0}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
:root.pc[data-theme=dark]{--bg:#0B1220;--side:#0F1726;--pan:#141D2E;--hair:rgba(255,255,255,.12)}:root.pc main{zoom:.86;max-width:none;padding:34px clamp(18px,3vw,40px) 70px}:root.pc .title{font-size:clamp(32px,3.8vw,48px)}:root.pc .lede{max-width:none}:root.pc .risk{max-width:none}:root.pc .big{font-size:clamp(60px,8vw,104px)}:root.pc .app{grid-template-columns:280px minmax(0,1fr)}:root.pc aside{overflow-x:hidden;padding-left:14px;padding-right:14px}:root.pc .tog{gap:5px;flex-wrap:nowrap}:root.pc .tog label{padding:5px 10px;font-size:12.5px;min-height:30px}:root.pc,:root.pc *{scrollbar-width:thin;scrollbar-color:rgba(127,140,160,.35) transparent}.tog label[data-ko]{position:relative}.tog label[data-ko]:hover::after{content:attr(data-ko);position:absolute;left:50%;top:calc(100% + 6px);transform:translateX(-50%);background:var(--ink);color:var(--bg);font-size:12px;font-weight:600;line-height:1.4;padding:4px 8px;border-radius:6px;white-space:nowrap;z-index:5;pointer-events:none}</style><script>/* PC 앱 안에서 열 때(?pc=1) PC 앱의 밝게·어둡게와 색을 따름 (12/31 원장). 내용은 그대로 */(function(){try{var q=new URLSearchParams(location.search);if(q.get("pc")!=="1")return;var d=document.documentElement;d.classList.add("pc");d.setAttribute("data-theme",q.get("theme")==="dark"?"dark":"light");var t=q.get("tc");if(t&&/^[0-9a-fA-F]{6}$/.test(t))d.style.setProperty("--sel","#"+t)}catch(e){}})();</script></head><body>
<div class="app">
<aside>
<h1>중독 참고표</h1>
<p class="sub">개·고양이 중독·이물 ${D.length}가지 · 처치와 검사 시기</p>
<input id="q" type="search" placeholder="물질 또는 보호자 문장 검색" aria-label="검색">
<div class="seg" role="radiogroup" aria-label="종"><label><input type="radio" name="sp" id="sp0" value="" checked>전체</label><label><input type="radio" name="sp" id="sp1" value="d">개</label><label><input type="radio" name="sp" id="sp2" value="c">고양이</label></div>
<div class="tog"><label data-ko="응급만"><input type="checkbox" id="em" aria-label="응급만">Emergency</label><label data-ko="해독제 있음"><input type="checkbox" id="an" aria-label="해독제 있음">Antidote</label><label data-ko="놓친 검색어"><input type="checkbox" id="ms" aria-label="놓친 검색어">Keyword</label></div>
<p id="probe"></p>
<nav id="nav" aria-label="물질 목록"></nav>
</aside>
<main id="main"></main>
</div>
<script>
{
const D=${JSON.stringify(rows)};
const S=${JSON.stringify(S)};
const G=${JSON.stringify(groups)};
const GS=${JSON.stringify(gstat)};
const TOT=${tot},CAUGHT=${caught};
const RX=${JSON.stringify(rxj)}.map(([l,s])=>[l,new RegExp(s)]);
const SPN={d:'개',c:'고양이',dc:'개·고양이'};
const LVN={3:'적은 양도 응급',2:'양에 따라 위험',1:'대개 가벼움'};
const TK=[0,1,2,4,6,12,24,48,72,168,336,720,1008],TL=['0','1h','2h','4h','6h','12h','24h','48h','72h','1주','2주','30일','6주'];
const TN={w:'제거 가능 시간',t:'치료 기간',s:'증상',o:'장기 손상·위험',k:'마감선',l:'검사',r:'회복'};
const GM=${JSON.stringify(Object.fromEntries(GL))},GRX=new RegExp(${JSON.stringify(gk)},'g');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=i=>document.getElementById(i);
const gl=t=>esc(t).replace(GRX,m=>GM[m]+'<span class="ko">'+m+'</span>');
const norm=s=>String(s).replace(/\\*/g,'').replace(/\\s+/g,'').toLowerCase();
const split=t=>String(t||'').split(/\\.\\s+/).map(x=>x.replace(/\\.$/,'').trim()).filter(Boolean);
function match(e,n){if(!n)return true;if(norm(e.n).includes(n)||n.includes(norm(e.n))||norm(e.an).includes(n))return true;return e.h.some(([k])=>{const w=norm(k);return w&&(w.includes(n)||n.includes(w))})}
function filt(){const n=norm($('q').value.trim()),sp=document.querySelector('input[name=sp]:checked').value;
 return D.filter(e=>(!sp||e.sp.includes(sp))&&(!$('em').checked||e.lv===3)&&(!$('an').checked||e.an)&&(!$('ms').checked||e.h.some(x=>!x[1]))&&match(e,n))}
function pos(h,mi){h=Math.min(h,TK[mi]);let i=0;while(i<mi-1&&h>TK[i+1])i++;return (i+(h-TK[i])/(TK[i+1]-TK[i]))/mi*100}
function chart(ev){if(!ev.length)return '';const mx=Math.max(...ev.map(x=>x[2]));let mi=TK.findIndex(t=>t>=mx);if(mi<8)mi=8;
 const rows=ev.map(([t,a,b,l])=>{const x1=pos(a,mi),x2=pos(b,mi);let bar;
  if(t==='k')bar='<i class="k ck" style="left:'+x1+'%"></i>';else if(a===b)bar='<i class="pt c'+t+'" style="left:'+x1+'%"></i>';else bar='<i class="c'+t+'" style="left:'+x1+'%;width:'+Math.max(x2-x1,1.2)+'%"></i>';
  return '<div class="tr"><span>'+esc(l)+'</span><div class="trk" role="img" aria-label="'+esc(TN[t]+', '+l)+'">'+bar+'</div></div>'}).join('');
 const ax=TK.slice(0,mi+1).map((t,i)=>'<b style="left:'+(i/mi*100)+'%">'+TL[i]+'</b>').join('');
 const used=[...new Set(ev.map(x=>x[0]))];
 return '<section class="pan"><h3>시간축</h3><div class="tl">'+rows+'</div><div class="axis" aria-hidden="true">'+ax+'</div><div class="leg">'+used.map(t=>'<span><i class="c'+t+'"></i>'+TN[t]+'</span>').join('')+'</div><p class="foot" style="margin-top:12px">가로축은 섭취 후 시간이며 앞쪽을 넓게 그렸습니다.</p></section>'}
const STK=${JSON.stringify(stk)},ALT=${JSON.stringify(ST.alt.map(a=>a.text))},STP=new RegExp('(?<![가-힣A-Za-z])('+${JSON.stringify(Object.keys(stk).filter(k=>!GL.some(g=>g[0]===k)).join('|'))}+')(?![가-힣A-Za-z])'),STPG=new RegExp(STP.source,'g');
const CS={};let CURID='';
const fmt=v=>!isFinite(v)?'–':v>=100?Math.round(v).toLocaleString():v>=10?v.toFixed(1).replace(/\\.0$/,''):v>=1?v.toFixed(2).replace(/\\.?0+$/,''):String(+v.toPrecision(2));
function cst(e){const x=e.cx;return CS[e.id]||(CS[e.id]={w:'',p:0,a:'',c:x.p[0][3]??'',sp:e.sp==='c'?'c':'d'})}
function thr(x,pi,sp){const T=x.pth?x.pth[pi]:x.th;return (T.a||T[sp]||[]).slice().sort((a,b)=>a[0]-b[0])}
function hasSp(x){return [].concat(x.pth||[x.th]).some(T=>!T.a&&(T.d||T.c))}
function calc(e){const x=e.cx;const st=cst(e),pr=x.p[st.p];
 const sps=e.sp==='dc'&&hasSp(x)?'<div class="f">종<span class="sp2" role="radiogroup" aria-label="종">'+[['d','개'],['c','고양이']].map(([v,l])=>'<label><input type="radio" name="csp" id="csp'+v+'" value="'+v+'"'+(st.sp===v?' checked':'')+'>'+l+'</label>').join('')+'</span></div>':'';
 return '<section class="risk calc" id="calc"><h3 class="rh">위험 기준</h3><div class="out" id="cout">'+cout(e)+'</div>'
 +'<div class="row"><span class="rl">환자 대입</span>'+sps
 +'<label class="f">체중 (kg)<input type="number" id="cw" inputmode="decimal" min="0" step="any" value="'+esc(st.w)+'" placeholder="예: 5"></label>'
 +(x.p.length>1?'<label class="f">무엇을<select id="cp">'+x.p.map((p,i)=>'<option value="'+i+'"'+(i===st.p?' selected':'')+'>'+esc(p[0])+'</option>').join('')+'</select></label>':'')
 +'<label class="f">먹은 양 ('+esc(pr[2])+')<input type="number" id="ca" inputmode="decimal" min="0" step="any" value="'+esc(st.a)+'"></label>'
 +(pr[3]!==undefined?'<label class="f">농도 (%)<input type="number" id="cc" inputmode="decimal" min="0" max="100" step="any" value="'+esc(st.c)+'" placeholder="포장 표시"></label>':'')
 +'</div><p class="nt"><b>원문 요약</b> '+gl(e.dose)+(x.note?'<br>'+gl(x.note):'')+'</p></section>'}
function cout(e){const x=e.cx,st=cst(e),pr=x.p[st.p],w=parseFloat(st.w),a=parseFloat(st.a),c=pr[3]!==undefined?parseFloat(st.c):100;
 const L=thr(x,st.p,st.sp),un=x.per,uu=un.split('/')[0];
 if(!L.length)return '<p class="nt" style="margin:0 0 18px">'+(st.sp==='c'?'고양이':'개')+' 기준선은 원문에 없습니다. '+gl(e.dose)+'</p>';
 const ok=w>0&&a>=0&&!isNaN(a)&&c>=0&&!isNaN(c);const tot=ok?a*pr[1]*c/100:NaN,v=ok?tot/w:NaN;
 const lo=L[0][0]/3,hi=L[L.length-1][0]*2,P=t=>t<=0?0:Math.max(0,Math.min(100,Math.log(t/lo)/Math.log(hi/lo)*100));
 const top=L.filter(t=>ok&&v>=t[0]).pop();
 const head=ok?'<div class="hd"><div class="val'+(top?(top[2]==='l'?' vl':' vs'):'')+'">'+fmt(v)+'<small>'+un+'</small></div><p class="tot">'+gl(x.what)+' 총 '+fmt(tot)+' '+uu+(pr[3]!==undefined?' · '+fmt(a)+' '+esc(pr[2])+' × '+fmt(c)+'%':'')+'<br><b>'+(top?gl(top[1])+' 기준을 넘습니다':'가장 낮은 기준 아래입니다')+'</b></p></div>':'';
 const sc='<div class="scale" aria-hidden="true">'+L.map(t=>'<i class="'+(t[2]==='l'?'l':'')+'" style="left:'+P(t[0])+'%"></i>').join('')+(ok&&v>0?'<b style="left:'+P(v)+'%"></b>':'')+'</div>';
 const li='<ul class="ths">'+L.map(t=>{const o=ok&&v>=t[0];return '<li class="'+(t[2]==='l'?'l ':'')+(ok?(o?'over':'under'):'')+'"><span class="v">'+fmt(t[0])+'<small> '+un+'</small></span><span>'+gl(t[1])+'</span><span class="k">'+(ok?(o?'넘음':'아래'):(t[2]==='l'?'치사':''))+'</span></li>'}).join('')+'</ul>';
 return head+sc+li}
function riskRows(e){const P=String(e.dose||'').split(/\\.\\s+/).map(s=>s.replace(/\\.$/,'').trim()).filter(Boolean);
 const R=P.map(s=>{const m=s.match(/^(개|고양이|D3|원소 철 기준)\\s*[:：]\\s*/);return m?[m[1],s.slice(m[0].length)]:['',s]});
 const lab=R.some(r=>r[0]);
 return '<section class="risk"><h3 class="rh">위험 기준</h3><dl class="rr'+(lab?'':' nolab')+'">'+R.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+gl(v)+'</dd></div>').join('')+'</dl></section>'}
function risk(e){return e.cx?calc(e):riskRows(e)}
function gtx(x){return esc(x).replace(GRX,m=>{const c=STK[m],h=GM[m]+'<span class="ko">'+m+'</span>';return c?'<span class="u'+c[0]+'" title="'+c[1]+'">'+h+'</span>':h}).replace(STPG,m=>'<span class="u'+STK[m][0]+'" title="'+STK[m][1]+'">'+m+'</span>')}
function bindCalc(){$('main').addEventListener('input',ev=>{const t=ev.target;if(!t.closest('#calc'))return;const e=D.find(x=>x.id===CURID);if(!e||!e.cx)return;const st=cst(e);
 if(t.id==='cw')st.w=t.value;else if(t.id==='ca')st.a=t.value;else if(t.id==='cc')st.c=t.value;else if(t.name==='csp')st.sp=t.value;else if(t.id==='cp'){st.p=+t.value;st.c=e.cx.p[st.p][3]??'';$('calc').outerHTML=calc(e);$('cp').focus();return}
 if(t.name==='csp'){$('calc').outerHTML=calc(e);$('csp'+st.sp).focus();return}
 $('cout').innerHTML=cout(e)})}
function detail(e){const nq=norm($('q').value.trim());const fk=new Set(e.fp.map(x=>x[0]));
 const chips=e.h.map(([k,c])=>{const w=norm(k),hit=nq&&w&&nq.includes(w);return '<span class="'+(c?'':'x')+(fk.has(k)?' f':'')+'">'+(hit?'<mark>'+esc(k)+'</mark>':esc(k))+'</span>'}).join('');
 const nm=e.h.filter(x=>!x[1]).length;
 const tl=[e.onset&&'시작: '+e.onset,e.tl].filter(Boolean).join('. ');
 return '<a class="back" href="#">‹ 목록</a><p class="eyebrow">'+esc(e.g)+' · '+SPN[e.sp]+'</p><h2 class="title">'+gl(e.n)+'</h2>'
 +'<div class="status"><span class="lv'+e.lv+'">● '+LVN[e.lv]+'</span>'+(e.an?'<span class="anti">해독제 · '+gl(e.an)+'</span>':'<span class="noan">특이 해독제 없음</span>')+'</div>'
 +risk(e)
 +(e.ph.length?'<section class="pan"><h3>병기별 경과</h3><div class="phs">'+e.ph.map((p,i)=>'<div class="ph"><div class="no">'+(i+1)+'</div><h4>'+gl(p[0])+'</h4><p class="when">'+esc(p[1])+'</p><p>'+gl(p[2])+'</p></div>').join('')+'</div></section>':'')
 +chart(e.ev)
 +(tl&&!e.ev.length?'<section class="pan"><h3>경과</h3><p class="txt">'+gl(tl)+'</p></section>':'')
 +'<div class="two"><section class="pan"><h3>처치 방향</h3><ol class="steps">'+split(e.tx).map(x=>'<li>'+gtx(x)+'</li>').join('')+'</ol>'+e.alt.map(i=>'<p class="alt">'+gtx(ALT[i])+'</p>').join('')+'</section>'
 +'<section class="pan"><h3>검사와 시기</h3><ul class="ticks">'+(split(e.lab).map(x=>'<li>'+gl(x)+'</li>').join('')||'<li class="muted">원문에 정해진 검사 없음</li>')+'</ul>'
 +(e.ev.length&&tl?'<h3 style="margin-top:22px">시간 메모</h3><ul class="ticks">'+split(tl).map(x=>'<li>'+gl(x)+'</li>').join('')+'</ul>':'')+'</section></div>'
 +(()=>{const d=e.dt,L=[['기전',d.mech],['체내 동태',d.kin],['진단·감별',d.dx],['예후',d.px]].filter(x=>x[1]);return L.length?'<details class="more" style="margin-top:20px"><summary>자세히 보기</summary><section class="pan deep">'+L.map(([h,t])=>'<div><h4>'+h+'</h4><p>'+gl(t)+'</p></div>').join('')+'</section></details>':''})()
 +(e.note?'<section class="pan" style="margin-top:20px"><h3>참고</h3><p class="txt">'+gl(e.note)+'</p></section>':'')
 +'<section class="pan" style="margin-top:20px"><h3>보호자 검색어 <span class="muted" style="font-size:15px;font-weight:500">· 지금 문진표가 놓치는 말 '+nm+'개 (빨간 글씨)</span></h3><div class="chips">'+chips+'</div>'
 +(e.fp.length?'<p class="fpn">'+e.fp.map(([k,t])=>'<b>'+esc(k)+'</b> '+esc(t)).join(' · ')+'</p>':'')+'</section>'
 +'<p class="src">출처 '+e.src.map(s=>'<a href="'+esc(S[s][1])+'">'+esc(S[s][0])+'</a>').join('')+'</p>'}
function check(){const p=Math.round(CAUGHT/TOT*100);
 return '<a class="back" href="#">‹ 목록</a><p class="eyebrow">문진표 검색어 점검</p><h2 class="title">보호자 검색어 '+TOT+'개 중<br>지금 문진표가 잡는 말</h2><p class="big">'+p+'%</p><p class="lede" style="margin-bottom:34px">'+CAUGHT+'개만 걸리고 '+(TOT-CAUGHT)+'개는 놓칩니다.</p>'
 +'<section class="pan"><h3>분류별</h3><div class="bars">'+GS.map(([g,t,c])=>'<div class="r"><span>'+esc(g)+'</span><div class="track" role="img" aria-label="'+esc(g)+' '+t+'개 중 '+c+'개"><i style="width:'+(c/t*100).toFixed(1)+'%"></i></div><span class="n">'+c+' / '+t+'</span></div>').join('')+'</div></section>'
 +'<section class="pan"><h3>먼저 고칠 곳</h3><ol class="fix"><li><b>집에서 먹인 약 칸은 검사하지 않습니다.</b> "타이레놀 반 알"은 사람 약 묶음에 걸리는 말이지만, 소화기 문진표는 이물 칸과 구토·변 설명만, 항문 문진표는 먹은 것 칸만 봅니다. 비뇨기·호흡기 문진표에는 검색 규칙이 없습니다.</li><li><b>사람 약은 진통·감기약만 있습니다.</b> 바클로펜, ADHD 약, 코감기약, 항우울제, 수면제, 혈압약, 비타민D가 빠졌습니다.</li><li><b>통째로 없는 응급 물질:</b> 술, 소철, 협죽도, 부동액의 다른 이름(냉각수).</li><li><b>표기 차이:</b> 초콜렛·쵸콜릿, 자이리톨, 카사블랑카·원추리, 파전·달래.</li><li><b>이물:</b> 이물 칸 규칙에는 실·끈, 건전지·자석, 바늘 묶음만 있어 양말, 뼈, 옥수수, 과일 씨, 꼬치, 장난감·비닐, 기저귀를 적으면 걸리지 않습니다. 유박비료·퇴비도 없습니다.</li><li><b>오탐:</b> 피스릴리(스파티필름)가 백합 알림에 걸립니다.</li></ol></section>'
 +'<p class="foot">소화기·항문 문진표의 이물 칸 검사 규칙(13개 묶음, 2026년 12월 29일 저장소 기준)에 검색어를 하나씩 넣어 본 결과입니다. 백합 규칙의 고양이 조건은 판정에서 뺐습니다. 검색어 끝 *는 이번에 성분을 다시 확인하지 못한 국내 브랜드, 점선 밑줄은 다른 말과 겹쳐 조건이 필요한 말입니다. 수치는 모두 출처 원문이며 진료 판단을 대신하지 않습니다.</p>'}
function draw(){const L=filt();const h=location.hash.slice(1);const wide=matchMedia('(min-width:861px)').matches;
 let cur=h==='check'?'check':(D.find(e=>e.id===h)?h:'');
 if(!cur&&wide)cur=(L[0]||D[0]).id;CURID=cur;
 document.body.classList.toggle('show',!!h);
 let nav='';G.forEach(g=>{const it=L.filter(e=>e.g===g);if(!it.length)return;nav+='<h2>'+esc(g)+'</h2>'+it.map(e=>'<a href="#'+e.id+'"'+(cur===e.id?' aria-current="page"':'')+'><i class="dot d'+e.lv+'" aria-label="'+LVN[e.lv]+'"></i><span>'+gl(e.n)+'</span>'+(e.an?'<span class="an">해독제</span>':'')+'</a>').join('')});
 nav+=(L.length?'':'<p class="cnt">맞는 물질이 없습니다.</p>')+'<p class="cnt">'+L.length+'개 표시 · <i class="dot d3" style="display:inline-block"></i> 응급 <i class="dot d2" style="display:inline-block"></i> 양 따라 <i class="dot d1" style="display:inline-block"></i> 경미<br>처치의 약 이름: <span class="uh">초록 밑줄</span> 원내 있음, <span class="un">보라 밑줄</span> 원내 없음</p><a class="chk" href="#check"'+(cur==='check'?' aria-current="page"':'')+'>문진표 검색어 점검</a>';
 $('nav').innerHTML=nav;
 const q=$('q').value.trim();
 if(q){const hh=[...new Set(RX.filter(([l,r])=>r.test(q)).map(([l])=>l))];$('probe').innerHTML='지금 문진표 규칙: '+(hh.length?'<b>'+esc(hh.join(', '))+'</b> 묶음에 걸림':'<b>어느 묶음에도 안 걸림</b>');}else $('probe').textContent='';
 const e=D.find(x=>x.id===cur);
 $('main').innerHTML=cur==='check'?check():e?detail(e):'';
}
let last=location.hash;
addEventListener('hashchange',()=>{draw();if(location.hash!==last){last=location.hash;if(!matchMedia('(min-width:861px)').matches)scrollTo(0,0);else document.getElementById('main').scrollIntoView({block:'start'})}});
for(const i of ['q','em','an','ms','sp0','sp1','sp2'])$(i).addEventListener('input',draw);
let WIDE=matchMedia('(min-width:861px)').matches;addEventListener('resize',()=>{const w=matchMedia('(min-width:861px)').matches;if(w!==WIDE){WIDE=w;draw()}});
bindCalc();draw();
}
</script>
<script type="module">const h=self.claude?.hot,$=i=>document.getElementById(i),v=e=>/checkbox|radio/.test(e.type)?e.checked:e.value,was={},t={},L=new Promise(r=>addEventListener('DOMContentLoaded',r)).then(()=>document.querySelectorAll('input,textarea,select').forEach(e=>{if(/^[cr]|-o/.test(e.type)||!/[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\\W_]*n(um(ber)?|o)|one-time)[^a-z]/i.test(['',e.type,e.id,e.name,e.autocomplete,e.ariaLabel,e.placeholder,e.labels?.[0]?.textContent,''].join().replace(/[A-Z]+/g,c=>' '+c)))was[e.id]=v(e)}));let n=0;for(const x of['keydown','pointerdown'])addEventListener(x,e=>e.isTrusted&&(n=0),true);addEventListener('input',e=>{t[e.target.id]=1;h?.snapshot(()=>({_:Object.keys(t).filter(i=>i in was&&$(i)).map(i=>[i,was[i],v($(i))]),n:n+1}))},true);h?.ready(async d=>{await L;if((n=d.n|0)<9)d._?.forEach(([i,a,b])=>{const e=$(i),c=e&&v(e);if(e&&was[i]===a&&c!==b)if(b===!!b)e.click();else if(e.value=b,e.value!==b)e.value=c;else for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))})})</script>
</body></html>`;
fs.writeFileSync(path.join(ROOT,'index.html'),html);console.log('index.html',html.length,'bytes, 물질',D.length,'검색어',tot,'잡힘',caught);
