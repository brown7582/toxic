// 사용법: node tools/check-munjin.js <munjin 저장소의 gi/index.html 경로>
// 물질별로 보호자 검색어가 지금 문진표 규칙(ING_RX)에 걸리는지 출력한다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const D=require(path.join(__dirname,'..','data','substances.js'));
const munjin=process.argv[2];
if(!munjin){console.error('munjin 의 gi/index.html 경로를 넣어 주세요');process.exit(1)}
const line=fs.readFileSync(munjin,'utf8').split('\n').find(l=>l.startsWith('const ING_RX='));
const RX=vm.runInNewContext('('+line.replace(/^const ING_RX=/,'').replace(/;\s*$/,'')+')',Object.create(null));
const hit=t=>RX.filter(([l,r])=>r.test(t)).map(([l])=>l);
let tot=0,miss=0;
for(const e of D){const m=e.kw.filter(k=>!hit(k.replace('*','')).length);tot+=e.kw.length;miss+=m.length;if(m.length)console.log(`[위험도 ${e.lv}] ${e.n} — 놓침: ${m.join(', ')}`)}
console.log(`\n물질 ${D.length}개, 검색어 ${tot}개, 놓침 ${miss}개`);
