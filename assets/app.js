(function(){
"use strict";
var cfg=window.EXAM_RADAR_CONFIG||{};
var $=function(id){return document.getElementById(id)};
function todayKST(){var n=new Date();var k=new Date(n.getTime()+(9*60+n.getTimezoneOffset())*60000);k.setHours(0,0,0,0);return k}
function parseD(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2])}
function diffDays(s){return Math.round((parseD(s)-todayKST())/86400000)}
function fmt(s){var d=parseD(s),w="일월화수목금토"[d.getDay()];return d.getFullYear()+"."+(d.getMonth()+1)+"."+d.getDate()+"("+w+")"}
function fmtRange(a,b){return a===b?fmt(a):fmt(a)+" ~ "+fmt(b)}
function ddayText(n){return n===0?"D-DAY":n>0?"D-"+n:"마감"}
function statusOf(e){var a=diffDays(e.applyStart),b=diffDays(e.applyEnd);if(b<0)return"ended";if(a<=0)return"open";return"upcoming"}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
// theme
var themeKey=cfg.THEME_STORAGE_KEY||"examRadar.theme";
function applyTheme(t){document.documentElement.setAttribute("data-theme",t);var b=$("themeToggle");if(b){b.setAttribute("aria-pressed",t==="dark");b.setAttribute("aria-label",t==="dark"?"라이트 모드로 전환":"다크 모드로 전환")}}
try{applyTheme(localStorage.getItem(themeKey)||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"))}catch(e){applyTheme("light")}
var tb=$("themeToggle");if(tb)tb.addEventListener("click",function(){var t=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";applyTheme(t);try{localStorage.setItem(themeKey,t)}catch(e){}});
try{var at=document.querySelector(".sister-tab.is-active");if(at&&at.scrollIntoView)at.scrollIntoView({inline:"center",block:"nearest"})}catch(e){}
var y=$("year");if(y)y.textContent=new Date().getFullYear();
if(!$("examGrid"))return;
// bookmarks
var bmKey=cfg.BOOKMARK_STORAGE_KEY||"examRadar.bookmarks.v1",bookmarks={};
try{bookmarks=JSON.parse(localStorage.getItem(bmKey)||"{}")}catch(e){}
function saveBm(){try{localStorage.setItem(bmKey,JSON.stringify(bookmarks))}catch(e){}}
var exams=[],cat="전체",status="전체",query="",sort="deadline",hideEnded=true;
var cats=["전체","국가기술","국가전문","공무원","검정","찜"];
var stats=[["전체","전체"],["upcoming","접수 예정"],["open","접수 중"],["urgent","마감 14일 이내"]];
function chipRow(el,items,cur,fn){el.innerHTML="";items.forEach(function(it){var v=Array.isArray(it)?it[0]:it,label=Array.isArray(it)?it[1]:it;var b=document.createElement("button");b.type="button";b.className="chip";b.textContent=label;b.setAttribute("aria-pressed",v===cur);b.addEventListener("click",function(){fn(v)});el.appendChild(b)})}
function renderChips(){chipRow($("categoryChips"),cats,cat,function(v){cat=v;render()});chipRow($("statusChips"),stats,status,function(v){status=v;render()})}
function filtered(){
  var list=exams.filter(function(e){
    if(hideEnded&&statusOf(e)==="ended")return false;
    if(cat==="찜"&&!bookmarks[e.id])return false;
    if(cat!=="전체"&&cat!=="찜"&&e.category!==cat)return false;
    if(status==="urgent"){var d=diffDays(e.applyEnd);if(!(d>=0&&d<=14))return false}
    else if(status!=="전체"&&statusOf(e)!==status)return false;
    if(query){var hay=(e.title+" "+e.category+" "+e.org+" "+(e.keywords||"")).toLowerCase();if(hay.indexOf(query)<0)return false}
    return true;
  });
  list.sort(function(a,b){
    if(sort==="exam")return a.examStart<b.examStart?-1:1;
    if(sort==="name")return a.title.localeCompare(b.title,"ko");
    if(sort==="applyStart")return a.applyStart<b.applyStart?-1:1;
    return a.applyEnd<b.applyEnd?-1:a.applyEnd>b.applyEnd?1:0;
  });
  return list;
}

/* CP2027 쿠팡 파트너스 (인피드: 카드 12개마다 1개, 최대 3개) */
var CP_DISC="이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
var CP_SETS=[["📚 수험 준비물 추천", [["📘", "자격증 기출문제집", "최신판·개정 확인", "자격증 기출문제집"], ["📗", "수험서", "과목별 기본서", "자격증 수험서"], ["⏱️", "공부 타이머", "시간 재고 풀기", "공부 타이머"], ["🖍️", "형광펜 세트", "핵심 표시용", "형광펜 세트"]]], ["✏️ 집중력 문구 추천", [["📖", "독서대", "목·자세 편하게", "독서대"], ["📓", "오답노트", "틀린 문제 정리", "오답노트"], ["🖊️", "컴퓨터용 사인펜", "OMR 마킹용", "컴퓨터용 사인펜"], ["💡", "책상 스탠드", "밤 공부 조명", "책상 스탠드"]]], ["🎯 인기 자격증 기출 추천", [["🏠", "공인중개사 기출", "기출부터 풀기", "공인중개사 기출"], ["🇰🇷", "한능검 기출", "심화·기본 선택", "한국사능력검정시험 기출"], ["💻", "정보처리기사 수험서", "필기·실기 대비", "정보처리기사 수험서"], ["⏰", "스톱워치", "모의고사 시간 관리", "스톱워치"]]]];
function cpUrl(q){return "https://www.coupang.com/np/search?q="+encodeURIComponent(q)+"&lptag=AF9746612"}
function cpItemsHtml(items){return items.map(function(it){return '<a class="cp-item" target="_blank" rel="noopener sponsored" href="'+cpUrl(it[3])+'"><span class="cp-emoji" aria-hidden="true">'+it[0]+'</span><b>'+esc(it[1])+'</b><span>'+esc(it[2])+'</span><span class="cp-go">쿠팡에서 보기 ↗</span></a>'}).join("")}
function cpBoxHtml(title,items,cls){return '<aside class="'+(cls||"cp-infeed")+'" aria-label="광고 · 쿠팡 파트너스 추천"><div class="cp-head"><span class="cp-badge">광고</span><h3>'+esc(title)+'</h3></div><div class="cp-grid">'+cpItemsHtml(items)+'</div><p class="cp-disclosure partners-disclosure">'+CP_DISC+'</p></aside>'}
function cpInfeed(idx){var s=CP_SETS[idx%CP_SETS.length];return cpBoxHtml(s[0],s[1])}
function withInfeed(cards){var out=[],n=0;cards.forEach(function(c,i){out.push(c);if((i+1)%12===0&&n<3){out.push(cpInfeed(n));n++}});return out.join("")}

function cpModalBox(e){var base=String(e.title||"").replace(/\s*\([^)]*\)\s*/g," ").replace(/제\s*\d+\s*회.*$/,"").replace(/제\s*\d+\s*차.*$/,"").replace(/\s+/g," ").trim()||e.title;
return cpBoxHtml("📚 "+base+" 준비물 추천",[["📘",base+" 기출문제집","최신판·개정 확인",base+" 기출문제집"],["📗",base+" 수험서","기본서·요약집",base+" 수험서"],["⏱️","공부 타이머","시간 재고 풀기","공부 타이머"],["📖","독서대","목·자세 편하게","독서대"]],"cp-infeed cp-modal")}

function card(e){
  var st=statusOf(e),dEnd=diffDays(e.applyEnd),dExam=diffDays(e.examStart);
  var badge=st==="ended"?'<span class="badge ended">접수 마감</span>':st==="open"?'<span class="badge open">접수 중</span>':'<span class="badge">접수 예정</span>';
  if(st!=="ended"&&dEnd<=14)badge+=' <span class="badge urgent">마감 임박</span>';
  var applyD=st==="upcoming"?ddayText(diffDays(e.applyStart)):ddayText(dEnd);
  var applyLabel=st==="upcoming"?"접수 시작까지":st==="open"?"접수 마감까지":"접수";
  return '<article class="card"><div class="card-top"><span class="badge">'+esc(e.category)+'</span>'+badge+
  '<button type="button" class="heart" data-bm="'+esc(e.id)+'" aria-pressed="'+!!bookmarks[e.id]+'" aria-label="'+esc(e.title)+' 찜하기">'+(bookmarks[e.id]?"♥":"♡")+'</button></div>'+
  '<h3>'+esc(e.title)+'</h3><p class="org">'+esc(e.org)+'</p>'+
  '<div class="dday"><div><span>'+applyLabel+'</span><b class="'+(dEnd>=0&&dEnd<=14?"urgent":"")+'">'+applyD+'</b></div>'+
  '<div><span>시험까지</span><b>'+ddayText(dExam)+'</b></div></div>'+
  '<dl class="dates"><dt>원서접수</dt><dd>'+fmtRange(e.applyStart,e.applyEnd)+'</dd>'+
  '<dt>시험일</dt><dd>'+fmtRange(e.examStart,e.examEnd)+'</dd>'+
  '<dt>합격 발표</dt><dd>'+esc(e.result)+'</dd></dl>'+
  '<p class="note">'+esc(e.note)+'</p>'+
  '<div class="card-actions"><a class="btn btn-primary" href="'+esc(e.sourceUrl)+'" target="_blank" rel="noopener">공식 공고 보기</a>'+
  '<button type="button" class="btn" data-detail="'+esc(e.id)+'">자세히</button></div>'+
  '<p class="src">출처: '+esc(e.sourceName)+' · 확인 '+esc(e.checkedAt)+'</p></article>';
}
function render(){
  renderChips();
  var list=filtered();
  $("examGrid").innerHTML=withInfeed(list.map(card));
  $("emptyState").hidden=list.length>0;
  $("resultsCount").textContent="시험 "+list.length+"건 표시 중 (전체 "+exams.length+"건)";
  $("resetFilters").hidden=!(query||cat!=="전체"||status!=="전체");
  Array.prototype.forEach.call(document.querySelectorAll("[data-bm]"),function(b){b.addEventListener("click",function(){var id=b.getAttribute("data-bm");if(bookmarks[id])delete bookmarks[id];else bookmarks[id]=1;saveBm();render()})});
  Array.prototype.forEach.call(document.querySelectorAll("[data-detail]"),function(b){b.addEventListener("click",function(){openDetail(b.getAttribute("data-detail"))})});
}
function openDetail(id){
  var e=exams.filter(function(x){return x.id===id})[0];if(!e)return;
  var back=document.createElement("div");back.className="modal-back";back.setAttribute("role","dialog");back.setAttribute("aria-modal","true");back.setAttribute("aria-label",e.title+" 상세");
  back.innerHTML='<div class="modal"><div class="card-top"><span class="badge">'+esc(e.category)+'</span><button type="button" class="heart" id="modalClose" aria-label="닫기">×</button></div>'+
  '<h3 style="font-size:22px;margin:10px 0 4px">'+esc(e.title)+'</h3><p class="org">'+esc(e.org)+'</p>'+
  '<dl class="dates" style="margin:16px 0"><dt>원서접수</dt><dd>'+fmtRange(e.applyStart,e.applyEnd)+' ('+ddayText(diffDays(e.applyEnd))+' 마감)</dd>'+
  '<dt>시험일</dt><dd>'+fmtRange(e.examStart,e.examEnd)+' ('+ddayText(diffDays(e.examStart))+')</dd>'+
  '<dt>합격 발표</dt><dd>'+esc(e.result)+'</dd></dl><p class="note">'+esc(e.note)+'</p>'+
  '<p class="note">응시자격·응시료·시험 장소 등 세부 사항은 공식 공고에서 최종 확인하세요. 일정은 시행기관 사정에 따라 바뀔 수 있습니다.</p>'+
  '<div class="card-actions"><a class="btn btn-primary" href="'+esc(e.sourceUrl)+'" target="_blank" rel="noopener">공식 공고 보기</a></div>'+
  cpModalBox(e)+'<p class="src">출처: '+esc(e.sourceName)+' · 확인 '+esc(e.checkedAt)+'</p></div>';
  document.body.appendChild(back);
  function close(){back.remove();document.removeEventListener("keydown",onKey)}
  function onKey(ev){if(ev.key==="Escape")close()}
  document.addEventListener("keydown",onKey);
  back.addEventListener("click",function(ev){if(ev.target===back)close()});
  back.querySelector("#modalClose").addEventListener("click",close);
  back.querySelector("#modalClose").focus();
}
$("searchInput").addEventListener("input",function(ev){query=ev.target.value.trim().toLowerCase();$("searchClear").hidden=!query;render()});
$("searchClear").addEventListener("click",function(){$("searchInput").value="";query="";$("searchClear").hidden=true;render();$("searchInput").focus()});
$("sortSelect").addEventListener("change",function(ev){sort=ev.target.value;render()});
$("hideEnded").addEventListener("change",function(ev){hideEnded=ev.target.checked;render()});
function reset(){query="";cat="전체";status="전체";$("searchInput").value="";$("searchClear").hidden=true;render()}
$("resetFilters").addEventListener("click",reset);
$("emptyReset").addEventListener("click",reset);
fetch(cfg.DATA_PATH||"data/exams.json").then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(data){
  exams=data.exams||[];
  var open=exams.filter(function(e){return statusOf(e)==="open"}).length;
  var urgent=exams.filter(function(e){var d=diffDays(e.applyEnd);return d>=0&&d<=14}).length;
  var next=exams.filter(function(e){return diffDays(e.applyEnd)>=0}).sort(function(a,b){return a.applyEnd<b.applyEnd?-1:1})[0];
  $("heroStats").innerHTML='<div class="stat"><b>'+exams.length+'건</b><span>등록된 시험 일정</span></div>'+
  '<div class="stat"><b>'+open+'건</b><span>지금 접수 중</span></div>'+
  '<div class="stat"><b>'+urgent+'건</b><span>14일 이내 접수 마감</span></div>'+
  '<div class="stat"><b>'+(next?ddayText(diffDays(next.applyEnd)):"-")+'</b><span>가장 가까운 접수 마감'+(next?" · "+esc(next.title):"")+'</span></div>';
  $("updatedAt").textContent=(data.updatedAt||"")+" 기준 업데이트 · 출처 확인 "+(data.checkedAt||"");
  render();
}).catch(function(){$("resultsCount").textContent="데이터를 불러오지 못했습니다. 새로고침해 주세요."});
})();

/* 광고 슬롯: 설정값이 비어 있으면 박스 자체를 제거하고, 채워졌을 때만 실제 광고를 마운트합니다. */
(function () {
  var cfg = window.EXAM_RADAR_CONFIG || {};
  var slots = cfg.ADSENSE_SLOTS || {};
  var els = document.querySelectorAll('.ad-slot[data-ad-slot]');
  Array.prototype.forEach.call(els, function (el) {
    var slot = slots[el.getAttribute('data-ad-slot')];
    if (!cfg.ADSENSE_CLIENT_ID || !slot) { el.remove(); return; }
    if (!window.__radarAdsenseLoaded) {
      window.__radarAdsenseLoaded = true;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(cfg.ADSENSE_CLIENT_ID);
      s.crossOrigin = 'anonymous';
      document.head.appendChild(s);
    }
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', cfg.ADSENSE_CLIENT_ID);
    ins.setAttribute('data-ad-slot', slot);
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'true');
    el.textContent = '';
    el.appendChild(ins);
    el.hidden = false;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* noop */ }
  });
})();
