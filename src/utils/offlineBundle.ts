import { StoreState } from '../types';

function escapeForScriptTag(json: string): string {
  return json.replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

export function buildOfflineHtml(initialStore: StoreState): string {
  const seedJson = escapeForScriptTag(JSON.stringify(initialStore));

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1D5BFF">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Slip Maker">
<title>Slip Maker (Offline Tablet Edition)</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231D5BFF'/%3E%3Crect x='15' y='12' width='34' height='40' rx='4' fill='%23fff'/%3E%3Crect x='20' y='19' width='14' height='3' rx='1.5' fill='%231D5BFF'/%3E%3Crect x='20' y='26' width='24' height='2.5' rx='1' fill='%23CBD5E1'/%3E%3Crect x='20' y='32' width='24' height='2.5' rx='1' fill='%23CBD5E1'/%3E%3Crect x='20' y='43' width='11' height='3' rx='1.5' fill='%23111827'/%3E%3Crect x='34' y='43' width='10' height='3' rx='1.5' fill='%2315803D'/%3E%3C/svg%3E">
<style>
:root{
  --bg:#F4F5F7;--surface:#FFFFFF;--surface2:#F8F9FA;--fg:#111827;--mut:#6B7280;
  --line:#CBD2DC;--line2:#E5E7EB;--pri:#1D5BFF;--pri-h:#184ED9;--pri-soft:#EEF4FF;
  --ok:#15803D;--bad:#DC2626;--bad-bg:#FEF2F2;--bad-line:#FECACA;
  --kp-bg:#E7B647;--kp-line:#CFA033;--key:#FBF0CF;--key-b:#D6A435;--key-fg:#1C1917;
  --clr-bg:#F5D993;--clr-fg:#78350F;--ar-bg:#181C24;--ar-fg:#FFFFFF;
  color-scheme:light;
}
:root.dark{
  --bg:#0E1116;--surface:#161B22;--surface2:#1E242E;--fg:#F3F4F6;--mut:#9CA3AF;
  --line:#2E3542;--line2:#262C36;--pri:#1D5BFF;--pri-h:#3B73FF;--pri-soft:#16233E;
  --ok:#16A34A;--bad:#F87171;--bad-bg:#2B1414;--bad-line:#5C2020;
  --kp-bg:#3A2E14;--kp-line:#5C4A22;--key:#4E3E1C;--key-b:#2C220D;--key-fg:#FEF3C7;
  --clr-bg:#3F3116;--clr-fg:#FDE68A;--ar-bg:#272E3B;--ar-fg:#FFFFFF;
  color-scheme:dark;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:var(--bg);color:var(--fg);font:16px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}
button,input,select{font:inherit;touch-action:manipulation}
button{cursor:pointer}
.num{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums}
#shell{display:flex;height:100%;padding-top:env(safe-area-inset-top,0px)}
#rail{width:84px;flex-shrink:0;background:var(--surface);border-right:1px solid var(--line);padding:10px 8px;display:flex;flex-direction:column;gap:8px}
.brand{display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 4px 10px;font-weight:800;font-size:18px}
.brand-ic{width:40px;height:40px;border-radius:12px;background:var(--pri);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;flex-shrink:0}
.brand-txt{display:none;white-space:nowrap}
.navbtn{min-height:52px;border:0;border-radius:12px;background:transparent;color:var(--fg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px;font-size:11px;font-weight:700;white-space:nowrap}
.navbtn:hover{background:var(--surface2)}
.navbtn.on{background:var(--pri);color:#fff}
.navbtn .ic{font-size:18px;line-height:1}
.rail-foot{margin-top:auto;padding-top:8px;border-top:1px solid var(--line2);display:flex;flex-direction:column;gap:6px}
.navbtn.soft{background:var(--pri-soft);color:var(--pri)}
#topbar{display:none;position:sticky;top:0;z-index:20;background:var(--surface);border-bottom:1px solid var(--line);padding:8px 10px;align-items:center;justify-content:space-between;gap:8px}
#topbar .tabs{display:flex;gap:4px;background:var(--bg);padding:4px;border-radius:12px;overflow-x:auto}
#topbar .tbtn{min-height:40px;padding:0 12px;border:0;border-radius:9px;background:transparent;color:var(--mut);font-weight:700;font-size:13px;white-space:nowrap}
#topbar .tbtn.on{background:var(--pri);color:#fff}
#topbar .acts{display:flex;gap:6px;flex-shrink:0}
#main{flex:1;min-width:0;overflow:auto;padding:16px}
.sheet{max-width:960px;margin:0 auto;background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:18px}
.sheet-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid var(--line2)}
.sheet-head h1{margin:0;font-size:20px;font-weight:800}
.sub{font-size:12px;color:var(--mut);margin-top:2px}
.hdr{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin-bottom:14px}
.hdr-name{grid-column:span 4}
.hdr-place,.hdr-tr,.hdr-mob,.hdr-date{grid-column:span 2}
.f{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:var(--mut)}
.f .row{display:flex;gap:6px}
input,select{width:100%;min-height:48px;padding:8px 10px;border:1.5px solid var(--line);border-radius:11px;background:var(--surface2);color:var(--fg);font-size:16px;font-weight:500}
input:focus,select:focus{outline:none;border-color:var(--pri);box-shadow:0 0 0 3px rgba(29,91,255,.2);background:var(--surface)}
.btn{min-height:48px;padding:0 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface2);color:var(--fg);font-weight:700;font-size:14px;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.btn:active{transform:scale(.98)}
.btn.pri{background:var(--pri);border-color:var(--pri);color:#fff}
.btn.ok{background:var(--ok);border-color:var(--ok);color:#fff}
.btn.bad{background:var(--bad-bg);border-color:var(--bad-line);color:var(--bad)}
.tblwrap{overflow-x:auto;border:1.5px solid var(--line);border-radius:12px}
table{width:100%;border-collapse:collapse;table-layout:fixed;min-width:500px}
th,td{border-bottom:1px solid var(--line2);border-right:1px solid var(--line2);padding:3px;text-align:center}
th:last-child,td:last-child{border-right:0}
tr:last-child td{border-bottom:0}
th{background:var(--surface2);padding:10px 4px;font-size:13px;font-weight:800;color:var(--mut);border-bottom:1.5px solid var(--line)}
td.active-cell{background:var(--pri-soft)}
td input,td select{border:0;background:transparent;border-radius:8px;min-height:46px;padding:6px;text-align:center;font-weight:600}
td input.left{text-align:left}
td input:focus,td select:focus{box-shadow:inset 0 0 0 2px var(--pri);background:transparent}
.szcell{width:100%;min-height:46px;padding:6px 8px;border:0;border-radius:8px;background:transparent;color:var(--fg);font-weight:700;display:flex;align-items:center;justify-content:center;gap:4px;touch-action:manipulation}
.szcell.empty{color:var(--mut);font-weight:600}
.szcell:focus{outline:none;box-shadow:inset 0 0 0 2px var(--pri);background:transparent}
.szcell .chev{font-size:11px;opacity:.65}
.pc{display:flex;align-items:center;gap:4px}
.pkbtn{min-width:38px;min-height:42px;border:0;border-radius:8px;background:var(--surface2);color:var(--fg);font-weight:700}
.rmbtn{min-width:42px;min-height:42px;border:0;border-radius:8px;background:transparent;color:var(--mut);font-size:20px;font-weight:800;line-height:1}
.rmbtn:hover{background:var(--surface2);color:var(--pri)}
.tot{font-weight:800;text-align:right;padding-right:10px}
tfoot td{background:var(--surface2);padding:10px;font-weight:800;border-top:1.5px solid var(--line)}
tfoot .grand{font-size:19px;color:var(--pri);text-align:right}
.foot-actions{margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
#dock{width:288px;flex-shrink:0;background:var(--surface);border-left:1px solid var(--line);padding:14px;display:flex;flex-direction:column;gap:10px;overflow:auto}
#dock .sv{min-height:56px;font-size:18px;border-radius:14px;width:100%}
.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.actlbl{display:flex;justify-content:space-between;font-size:12px;color:var(--mut);padding:0 2px}
.actlbl b{color:var(--fg)}
.szstrip{background:var(--pri-soft);border:1px solid rgba(29,91,255,.28);border-radius:12px;padding:8px}
.szstrip-h{display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;color:var(--pri);margin-bottom:6px}
.szgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.auto-item{color:var(--mut)!important;font-style:italic}
.szbtn{height:42px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font-size:12px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;touch-action:manipulation;user-select:none}
.szbtn small{font-size:9px;opacity:.65;font-weight:700}
.szbtn.on{background:var(--pri);border-color:var(--pri);color:#fff}
.szbtn.on small{color:#fff;opacity:.85}
.szbtn.add{background:transparent;border:1.5px dashed var(--pri);color:var(--pri);flex-direction:row}
.kp{background:var(--kp-bg);border:1px solid var(--kp-line);border-radius:16px;padding:9px;display:grid;grid-template-columns:repeat(3,1fr);gap:7px;touch-action:manipulation;user-select:none}
.kp button{height:54px;border:0;border-bottom:4px solid var(--key-b);border-radius:11px;background:var(--key);color:var(--key-fg);font-size:24px;font-weight:800;touch-action:manipulation;user-select:none;transition:transform 60ms ease}
.kp button:active{transform:translateY(1px) scale(.94)}
.kp button.er{font-size:20px;background:var(--clr-bg);color:var(--clr-fg)}
.kp button.clr{height:60px;font-size:15px;font-weight:800;background:var(--clr-bg);color:var(--clr-fg)}
.kp button.ent{grid-column:span 2;height:60px;font-size:18px;font-weight:800;background:var(--pri);border-bottom-color:#123EAB;color:#fff}
.ar{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;touch-action:manipulation;user-select:none}
.ar button{height:46px;border:0;border-radius:11px;background:var(--ar-bg);color:var(--ar-fg);font-size:20px;font-weight:700;touch-action:manipulation;user-select:none;transition:transform 60ms ease}
.ar button:active{transform:scale(.94)}
.ar .u{grid-column:2;grid-row:1}.ar .l{grid-column:1;grid-row:2}.ar .d{grid-column:2;grid-row:2}.ar .r{grid-column:3;grid-row:2}
#tray{display:none;position:fixed;left:0;right:0;bottom:0;z-index:25;background:var(--surface);border-top:1px solid var(--line);box-shadow:0 -6px 24px rgba(0,0,0,.1);padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}
#tray .bar{display:flex;gap:6px;align-items:center}
#tray .bar .sv{flex:1;min-height:48px}
#tray .deck{margin-top:8px;padding-top:8px;border-top:1px solid var(--line2);display:grid;grid-template-columns:1fr 164px;gap:8px;align-items:center}
#tray .kp button{height:46px;font-size:20px}
#tray .kp button.clr,#tray .kp button.ent{height:50px;font-size:15px}
#tray .ar button{height:42px}
#sugPop,#szPop{position:fixed;z-index:48;background:var(--surface);border:1.5px solid rgba(29,91,255,.45);border-radius:14px;box-shadow:0 14px 36px rgba(0,0,0,.22);overflow:hidden}
#sugPop[hidden],#szPop[hidden]{display:none}
#sugPop{max-height:230px;padding:4px 0;overflow:auto}
.pop-hd{padding:6px 12px;font-size:11px;font-weight:700;color:var(--mut);border-bottom:1px solid var(--line2);display:flex;justify-content:space-between;align-items:center}
.sug-it{width:100%;border:0;background:transparent;color:var(--fg);padding:10px 12px;text-align:left;font-size:14px;font-weight:600;display:flex;justify-content:space-between;align-items:center;gap:10px;touch-action:manipulation}
.sug-it.hi,.sug-it:hover{background:var(--pri);color:#fff}
.sug-it.hi .sc{color:rgba(255,255,255,.9)}
.sug-it .sc{font-size:12px;color:var(--pri);font-weight:700}
#szPop{width:min(330px,calc(100vw - 24px))}
.szpop-hd{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:var(--surface2);border-bottom:1px solid var(--line2)}
.szpop-hd b{font-size:13px;color:var(--fg)}
.szpop-hd span{font-size:11px;color:var(--mut);font-weight:600;margin-left:6px}
.szpop-x{width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:var(--mut);font-size:16px;font-weight:800;display:flex;align-items:center;justify-content:center}
.szpop-x:hover{background:var(--line2);color:var(--fg)}
.szpop-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:10px;max-height:240px;overflow:auto}
.szopt{position:relative;min-height:46px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface2);color:var(--fg);font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:4px;padding:6px 8px;touch-action:manipulation;user-select:none}
.szopt kbd{position:absolute;top:3px;left:5px;font-size:10px;font-weight:700;color:var(--mut);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.szopt.hi{border-color:var(--pri);background:var(--pri-soft);color:var(--pri)}
.szopt.on{background:var(--pri);border-color:var(--pri);color:#fff}
.szopt.on kbd{color:rgba(255,255,255,.8)}
.szpop-ft{display:flex;gap:8px;padding:8px 10px;border-top:1px solid var(--line2);background:var(--surface2)}
.szpop-ft button{flex:1;min-height:40px;border-radius:9px;font-size:13px;font-weight:700;border:1.5px solid var(--line);background:var(--surface);color:var(--fg);touch-action:manipulation}
.szpop-ft button.addnew{border-style:dashed;border-color:var(--pri);color:var(--pri);background:var(--pri-soft)}
.list-wrap{max-width:860px;margin:0 auto}
.list-head{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-bottom:14px;flex-wrap:wrap}
.list-head h1,.list-head h2{margin:0;font-size:22px;font-weight:800}
.cardlist{background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.rowitem{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line2);flex-wrap:wrap}
.rowitem:last-child{border-bottom:0}
.rowitem .acts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.addbar{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:14px;display:grid;grid-template-columns:1fr 150px auto;gap:10px}
.sizebar{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:14px;display:grid;grid-template-columns:1fr auto;gap:10px}
.sizechips{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px}
.sizechip{min-height:46px;padding:0 8px 0 12px;border:1px solid var(--line2);border-radius:11px;background:var(--surface2);display:flex;align-items:center;justify-content:space-between;gap:6px;font-weight:700;font-size:14px}
.sizechip button{min-width:34px;min-height:34px;border:0;border-radius:8px;background:transparent;color:var(--bad);font-weight:800}
.emptybox{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:36px 20px;text-align:center;color:var(--mut)}
#modal{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:14px}
#modal[hidden]{display:none}
.mbox{width:min(480px,100%);max-height:84vh;overflow:auto;background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.25)}
.mbox h2{margin:0 0 12px;font-size:18px}
.mitem{width:100%;min-height:52px;padding:10px 14px;margin:6px 0;border:1px solid var(--line2);border-radius:12px;background:var(--surface2);color:var(--fg);display:flex;justify-content:space-between;align-items:center;text-align:left;font-weight:600}
.mitem:hover{border-color:var(--pri);background:var(--pri-soft)}
.mitem.danger{border-color:var(--bad-line);background:var(--bad-bg);color:var(--bad)}
.mrow{display:flex;justify-content:flex-end;gap:10px;margin-top:16px}
#toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111827;color:#fff;padding:10px 20px;border-radius:99px;font-size:14px;font-weight:700;opacity:0;pointer-events:none;transition:.2s;z-index:60}
#toast.show{opacity:1}
:root.dark #toast{background:#F3F4F6;color:#111827}
#printRoot{display:none}
@media(min-width:1240px){
  #rail{width:210px;padding:14px}
  .brand{justify-content:flex-start}
  .brand-txt{display:inline}
  .navbtn{flex-direction:row;justify-content:flex-start;gap:12px;padding:0 14px;font-size:14px}
}
@media(max-width:1023px){
  #shell{flex-direction:column}
  #rail,#dock{display:none!important}
  #topbar{display:flex}
  body[data-v="slip"] #tray{display:block}
  body[data-v="slip"] #main{padding-bottom:330px}
  body[data-v="slip"].tray-closed #main{padding-bottom:92px}
  .hdr{grid-template-columns:1fr 1fr}
  .hdr-name{grid-column:span 2}
  .hdr-place,.hdr-tr,.hdr-mob,.hdr-date{grid-column:span 1}
  #toast{bottom:84px}
}
@media(max-width:600px){
  #tray .deck{grid-template-columns:1fr}
  .hdr,.addbar,.sizebar{grid-template-columns:1fr}
  .hdr-name,.hdr-place,.hdr-tr,.hdr-mob,.hdr-date{grid-column:span 1}
}
/* Clean A5 Paginated Print Output (Heading: Estimate, Per-Page Page Total Only) */
@media print{
  @page{size:A5 portrait;margin:8mm}
  #shell,#tray,#toast,#modal,#sugPop,#szPop{display:none!important}
  html,body{height:auto!important;background:#fff!important;color:#000!important;margin:0!important;padding:0!important;font-size:11px!important}
  #printRoot{display:block!important;background:#fff!important;color:#000!important}
  .ppage{page-break-after:always;break-after:page;background:#fff;color:#000}
  .ppage:last-child{page-break-after:auto;break-after:auto}
  .phead{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #000;padding-bottom:4px;margin-bottom:7px}
  .phead h1{margin:0;font-size:17px;font-weight:800}
  .pmeta{display:grid;grid-template-columns:1fr 1fr;gap:3px 12px;font-size:11px;margin-bottom:8px}
  .ptbl{width:100%;border-collapse:collapse;table-layout:fixed;border:1.5px solid #000}
  .ptbl th,.ptbl td{border:1px solid #000;padding:3.5px 5px;color:#000;background:#fff;font-size:11px}
  .ptbl th{font-weight:800}
  .ptbl tfoot td{font-weight:800}
}
</style>
</head>
<body data-v="slip">
<div id="shell">
  <aside id="rail">
    <div class="brand"><div class="brand-ic">₹</div><span class="brand-txt">Slip Maker</span></div>
    <button class="navbtn" data-nav="new"><span class="ic">＋</span><span>Slip</span></button>
    <button class="navbtn" data-nav="prev"><span class="ic">📋</span><span>History</span></button>
    <button class="navbtn" data-nav="items"><span class="ic">👕</span><span>Items</span></button>
    <button class="navbtn" data-nav="cust"><span class="ic">👤</span><span>Customers</span></button>
    <div class="rail-foot">
      <button class="navbtn soft" id="bkpBtn"><span class="ic">💾</span><span>Backup</span></button>
      <button class="navbtn" id="thBtn"><span class="ic" id="thIc">🌙</span><span id="thTxt">Dark</span></button>
    </div>
  </aside>

  <header id="topbar">
    <div class="brand-ic" style="width:34px;height:34px;font-size:15px">₹</div>
    <div class="tabs">
      <button class="tbtn" data-nav="new">Slip</button>
      <button class="tbtn" data-nav="prev">History</button>
      <button class="tbtn" data-nav="items">Items</button>
      <button class="tbtn" data-nav="cust">Customers</button>
    </div>
    <div class="acts">
      <button class="btn" id="bkpTop" style="min-height:40px;padding:0 10px;font-size:12px">Backup</button>
      <button class="btn" id="thTop" style="min-height:40px;min-width:40px;padding:0">🌙</button>
    </div>
  </header>

  <main id="main"></main>

  <aside id="dock" onpointerdown="event.preventDefault()">
    <button class="btn pri sv" data-act="save">💾 SAVE SLIP</button>
    <div class="two">
      <button class="btn" data-act="print">🖨 Print</button>
      <button class="btn" data-act="pdf">📄 PDF</button>
    </div>
    <div class="actlbl"><span>Active cell</span><b id="albl1">Row 1 · Rate</b></div>
    <div id="szDock"></div>
    <div class="kp" id="kpDock"></div>
    <div class="ar" id="arDock"></div>
  </aside>
</div>

<div id="tray" onpointerdown="event.preventDefault()">
  <div class="bar">
    <button class="btn pri sv" data-act="save">💾 SAVE</button>
    <button class="btn" data-act="print" style="padding:0 12px">🖨</button>
    <button class="btn" data-act="pdf" style="padding:0 12px">📄</button>
    <button class="btn" id="trayTog" style="background:var(--ar-bg);color:#fff;border-color:var(--ar-bg);padding:0 12px">Keypad ▾</button>
  </div>
  <div id="trayBody">
    <div id="szTray" style="margin-top:8px"></div>
    <div class="deck">
      <div class="kp" id="kpTray"></div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <div class="actlbl" style="justify-content:center"><b id="albl2">Row 1 · Rate</b></div>
        <div class="ar" id="arTray"></div>
      </div>
    </div>
  </div>
</div>

<div id="printRoot"></div>
<div id="sugPop" hidden></div>
<div id="szPop" hidden></div>
<div id="modal" hidden><div class="mbox" id="mbox"></div></div>
<div id="toast"></div>
<input type="file" id="impFile" accept=".json,application/json" hidden>

<script>
const KEY='slipmaker1';
const SEED=${seedJson};
const DEF_SIZES=['S','M','L','XL','XXL','3XL','Free','18/24','26/30','32/36'];
const PRINT_ROWS_PER_PAGE=18;
const $=s=>document.querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const blank=()=>({p:'',r:'',s:'',q:'',auto:false});

let S={slips:[],customers:[],items:[{n:'Hoodie',c:'1120'},{n:'Sweatshirt',c:'1121'},{n:'T-Shirt',c:'1122'}],sizes:DEF_SIZES.slice(),next:1};
try{
  const saved=localStorage.getItem(KEY);
  if(saved){S=Object.assign(S,JSON.parse(saved))}
  else if(SEED&&typeof SEED==='object'){S=Object.assign(S,SEED);localStorage.setItem(KEY,JSON.stringify(S))}
}catch(e){if(SEED)S=Object.assign(S,SEED)}
if(!Array.isArray(S.items))S.items=[];
if(!Array.isArray(S.sizes)||!S.sizes.length)S.sizes=DEF_SIZES.slice();
S.items.forEach(x=>{if(x.c===undefined)x.c=''});
if(navigator.storage&&navigator.storage.persist){navigator.storage.persist().catch(()=>{})}

const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const fresh=()=>({id:Date.now(),name:'',place:'',transport:'',mob:'',date:today(),gst:false,saved:false,rows:[blank(),blank(),blank(),blank(),blank(),blank()]});
const rowUsed=r=>{const hr=Boolean((r.r||'').trim()),hq=Boolean((r.q||'').trim()),hp=Boolean((r.p||'').trim()),hs=Boolean((r.s||'').trim());if(hr||hq)return true;if(r.auto)return hs;return hp};
const used=s=>s.rows.some(rowUsed);
const rowsCalc=(rows,gst)=>{let sub=0,qty=0;rows.forEach(r=>{const rate=+r.r||0,q=+r.q||0;sub+=rate*q;qty+=q});const g=gst?sub*.05:0;return{sub,qty,g,tot:sub+g}};
const slipTotal=s=>rowsCalc(s.rows,s.gst).tot;
const slipQty=s=>rowsCalc(s.rows,s.gst).qty;

let cur=fresh(),view='slip',act=null,isFresh=false,trayOpen=true,pkRow=0,lastSavedAt='',sugRow=-1,sugList=[],sugIdx=0,szOpenRow=-1,szHiIdx=0,szOpenedAt=0;

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._tm);t._tm=setTimeout(()=>t.classList.remove('show'),1800)}
function openM(h){$('#mbox').innerHTML=h;$('#modal').hidden=false}
function closeM(){$('#modal').hidden=true}
function ask(msg,fn){openM('<h2>Please Confirm</h2><p>'+E(msg)+'</p><div class="mrow"><button class="btn" id="mNo">Cancel</button><button class="btn bad" id="mYes">Yes</button></div>');$('#mNo').onclick=closeM;$('#mYes').onclick=()=>{closeM();fn()}}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeM()});

function autoSaveNow(silent){
  if(!used(cur))return false;
  cur.saved=true;
  const cp=JSON.parse(JSON.stringify(cur));
  const k=S.slips.findIndex(x=>x.id===cur.id);
  k>=0?S.slips[k]=cp:S.slips.unshift(cp);
  const n=(cur.name||'').trim();
  if(n){
    const j=S.customers.findIndex(c=>c.name.toLowerCase()===n.toLowerCase());
    const c={name:n,place:(cur.place||'').trim(),mob:(cur.mob||'').trim(),transport:(cur.transport||'').trim()};
    j>=0?S.customers[j]=c:S.customers.push(c);
  }
  persist();
  lastSavedAt=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  const lbl=$('#autoLbl');
  if(lbl)lbl.textContent='Auto-save on · Saved at '+lastSavedAt;
  if(!silent)toast('Slip saved ✓');
  return true;
}

function ensureRowsAhead(rowIdx){
  if(rowIdx<cur.rows.length-2)return false;
  const needed=rowIdx-(cur.rows.length-3);
  if(needed<=0)return false;
  for(let k=0;k<needed;k++)cur.rows.push(blank());
  return true;
}

function buildControls(){
  const keys=[['7','7'],['8','8'],['9','9'],['4','4'],['5','5'],['6','6'],['1','1'],['2','2'],['3','3'],['.','.'],['0','0'],['⌫','B','er'],['CLR','C','clr'],['↵ ENTER','E','ent']];
  const kpHtml=keys.map(([l,v,cls])=>'<button type="button" tabindex="-1" class="'+(cls||'')+'" data-k="'+v+'">'+l+'</button>').join('');
  const arHtml='<button type="button" tabindex="-1" class="u" data-a="u">↑</button><button type="button" tabindex="-1" class="l" data-a="l">←</button><button type="button" tabindex="-1" class="d" data-a="d">↓</button><button type="button" tabindex="-1" class="r" data-a="r">→</button>';
  $('#kpDock').innerHTML=kpHtml;$('#kpTray').innerHTML=kpHtml;
  $('#arDock').innerHTML=arHtml;$('#arTray').innerHTML=arHtml;
}

function sizeButtonsHTML(curSz){
  return S.sizes.map((z,idx)=>{
    const kh=idx<9?String(idx+1):(idx===9?'0':'');
    return '<button type="button" tabindex="-1" class="szbtn '+(z===curSz?'on':'')+'" data-sz="'+E(z)+'">'+(kh?'<small class="num">'+kh+'</small>':'')+'<span>'+E(z)+'</span></button>';
  }).join('')+'<button type="button" tabindex="-1" class="szbtn add" data-addsz="1">+ New</button>';
}

function hideSuggestions(){sugRow=-1;sugList=[];sugIdx=0;$('#sugPop').hidden=true}
function renderSuggestions(r){
  const el=cell(r,1);if(!el){hideSuggestions();return}
  const q=(cur.rows[r]?.p||'').trim().toLowerCase();
  const list=(q?S.items.filter(x=>x.n.toLowerCase().includes(q)||x.c.toLowerCase().includes(q)):S.items.slice())
    .sort((a,b)=>((a.n.toLowerCase().startsWith(q)||a.c.toLowerCase().startsWith(q))?0:1)-((b.n.toLowerCase().startsWith(q)||b.c.toLowerCase().startsWith(q))?0:1))
    .slice(0,8);
  if(!list.length){hideSuggestions();return}
  sugRow=r;sugList=list;if(sugIdx>=list.length)sugIdx=0;
  const pop=$('#sugPop');
  const rc=el.getBoundingClientRect();
  const up=(window.innerHeight-rc.bottom)<220&&rc.top>220;
  pop.style.left=rc.left+'px';
  pop.style.width=Math.max(rc.width+44,220)+'px';
  if(up){pop.style.top='auto';pop.style.bottom=(window.innerHeight-rc.top+4)+'px'}
  else{pop.style.bottom='auto';pop.style.top=(rc.bottom+4)+'px'}
  pop.innerHTML='<div class="pop-hd"><span>Suggestions</span><span>↑↓ · Enter</span></div>'
    +list.map((it,idx)=>'<button type="button" tabindex="-1" class="sug-it'+(idx===sugIdx?' hi':'')+'" data-sug="'+idx+'"><span>'+E(it.n)+'</span>'+(it.c?'<span class="sc num">'+E(it.c)+'</span>':'')+'</button>').join('');
  pop.hidden=false;
}
function pickSuggestion(idx){
  if(sugRow<0||!sugList[idx])return;
  const r=sugRow,name=sugList[idx].n;
  cur.rows[r].p=name;cur.rows[r].auto=false;
  const el=cell(r,1);if(el)el.value=name;
  hideSuggestions();syncCarryUI(r);calc();autoSaveNow(true);
  const sz=cell(r,2);if(sz){sz.focus();act=sz;updateActiveUI()}
}

function hideSizePop(){szOpenRow=-1;$('#szPop').hidden=true}
function renderSizePop(r,keepHighlight){
  const el=cell(r,2);if(!el||view!=='slip'){hideSizePop();return}
  const curSz=cur.rows[r]?.s||'';
  if(!keepHighlight){
    const curIdx=S.sizes.indexOf(curSz);
    szHiIdx=curIdx>=0?curIdx:0;
  }
  if(szHiIdx>=S.sizes.length)szHiIdx=0;
  szOpenRow=r;szOpenedAt=Date.now();
  const pop=$('#szPop');
  const rc=el.getBoundingClientRect();
  const pw=Math.min(330,window.innerWidth-24);
  const left=Math.max(12,Math.min(rc.left+rc.width/2-pw/2,window.innerWidth-pw-12));
  const up=(window.innerHeight-rc.bottom)<290&&rc.top>260;
  pop.style.left=left+'px';
  if(up){pop.style.top='auto';pop.style.bottom=(window.innerHeight-rc.top+6)+'px'}
  else{pop.style.bottom='auto';pop.style.top=(rc.bottom+6)+'px'}
  const tiles=S.sizes.map((z,idx)=>{
    const kh=idx<9?String(idx+1):(idx===9?'0':'');
    const isOn=z===curSz,isHi=idx===szHiIdx&&!isOn;
    return '<button type="button" tabindex="-1" class="szopt'+(isOn?' on':'')+(isHi?' hi':'')+'" data-sz="'+E(z)+'">'+(kh?'<kbd>'+kh+'</kbd>':'')+'<span>'+E(z)+(isOn?' ✓':'')+'</span></button>';
  }).join('');
  pop.innerHTML='<div class="szpop-hd"><div><b>Select Size</b><span>1–0 · Letter · ↑↓</span></div><button type="button" tabindex="-1" class="szpop-x" data-closesz="1" aria-label="Close">✕</button></div>'
    +'<div class="szpop-grid">'+tiles+'</div>'
    +'<div class="szpop-ft">'+(curSz?'<button type="button" tabindex="-1" data-sz="">Clear</button>':'')+'<button type="button" tabindex="-1" class="addnew" data-addsz="1">＋ Add New Size (+)</button></div>';
  pop.hidden=false;
}

function updateActiveUI(){
  document.querySelectorAll('td.active-cell').forEach(td=>td.classList.remove('active-cell'));
  let label='Tap any cell';
  let szHtml='';
  let onSizeRow=-1;
  if(act){
    const td=act.closest('td');if(td)td.classList.add('active-cell');
    if(act.dataset.h){label={name:'Customer Name',place:'Place',transport:'Lorry / Transport',mob:'Mobile No',date:'Date'}[act.dataset.h]||'Header'}
    else if(act.dataset.i!==undefined){
      const r=+act.dataset.i,c=+act.dataset.c;
      label='Row '+(r+1)+' · '+['Rate','Particulars / Code','Size','Qty'][c];
      if(c===2){
        onSizeRow=r;
        const curSz=cur.rows[r]?.s||'';
        szHtml='<div class="szstrip"><div class="szstrip-h"><span>Size (Tap or press 1–0 / letter)</span>'+(curSz?'<button type="button" tabindex="-1" style="border:0;background:none;color:var(--pri);font-weight:700;text-decoration:underline" data-sz="">Clear</button>':'')+'</div><div class="szgrid">'+sizeButtonsHTML(curSz)+'</div></div>';
      }
    }
  }
  $('#albl1').textContent=label;$('#albl2').textContent=label;
  $('#szDock').innerHTML=szHtml;$('#szTray').innerHTML=szHtml;
  if(onSizeRow>=0)renderSizePop(onSizeRow,false);else hideSizePop();
}

function rowHTML(r,i){
  const isAutoHint=Boolean(r.auto&&!(r.r||'').trim()&&!(r.q||'').trim()&&!(r.s||'').trim());
  return '<tr data-row="'+i+'">'
    +'<td class="num" style="color:var(--mut);font-weight:700">'+(i+1)+'</td>'
    +'<td><input class="num" inputmode="none" data-i="'+i+'" data-f="r" data-c="0" value="'+E(r.r)+'"></td>'
    +'<td><div class="pc"><input class="left'+(isAutoHint?' auto-item':'')+'" inputmode="none" data-i="'+i+'" data-f="p" data-c="1" value="'+E(r.p)+'" placeholder="Code or ▾"><button type="button" tabindex="-1" class="pkbtn" data-pk="'+i+'">▾</button></div></td>'
    +'<td><button type="button" role="combobox" aria-haspopup="listbox" class="szcell'+(r.s?'':' empty')+'" data-i="'+i+'" data-f="s" data-c="2"><span>'+E(r.s||'–')+'</span><span class="chev">▾</span></button></td>'
    +'<td><input class="num" inputmode="none" data-i="'+i+'" data-f="q" data-c="3" value="'+E(r.q)+'"></td>'
    +'<td class="tot num"></td>'
    +'<td><button type="button" tabindex="-1" class="rmbtn" data-rmenu="'+i+'" aria-label="Row '+(i+1)+' options">⋮</button></td></tr>';
}
function rowsHTML(){return cur.rows.map((r,i)=>rowHTML(r,i)).join('')}
function appendMissingRows(){
  const tb=$('#tb tbody');if(!tb)return;
  const existing=tb.querySelectorAll('tr').length;
  for(let i=existing;i<cur.rows.length;i++){tb.insertAdjacentHTML('beforeend',rowHTML(cur.rows[i],i))}
}
function carryNext(fromIdx){
  const src=cur.rows[fromIdx];if(!src)return;
  const item=(src.p||'').trim();
  if(fromIdx+1>=cur.rows.length){
    if(!item)return;
    cur.rows.push(blank());
  }
  const nxt=cur.rows[fromIdx+1];
  const nxtUntouched=!(nxt.r||'').trim()&&!(nxt.q||'').trim()&&!(nxt.s||'').trim();
  if(!item){
    if(nxt.auto&&nxtUntouched&&nxt.p){nxt.p='';nxt.auto=false}
    return;
  }
  if(nxtUntouched&&(!(nxt.p||'').trim()||nxt.auto)){
    nxt.p=item;nxt.auto=true;
  }
}
function syncCarryUI(fromIdx){
  carryNext(fromIdx);
  ensureRowsAhead(fromIdx);
  appendMissingRows();
  [fromIdx,fromIdx+1].forEach(idx=>{
    const row=cur.rows[idx],el=cell(idx,1);
    if(!row||!el)return;
    if(idx!==fromIdx&&el.value!==row.p)el.value=row.p;
    el.classList.toggle('auto-item',Boolean(row.auto&&!(row.r||'').trim()&&!(row.q||'').trim()&&!(row.s||'').trim()));
  });
}

function calc(){
  const res=rowsCalc(cur.rows,cur.gst);
  cur.rows.forEach((r,i)=>{
    const t=(+r.r||0)*(+r.q||0);
    const tr=document.querySelector('tr[data-row="'+i+'"]');if(!tr)return;
    tr.querySelector('.tot').textContent=t?fmt(t):'';
  });
  const gv=$('#gv');if(gv)gv.textContent=cur.gst?'₹'+fmt(res.g):'';
  const gt=$('#gt');if(gt){gt.textContent=cur.gst?'GST ON ✓':'GST OFF';gt.className='btn '+(cur.gst?'ok':'');gt.style.minHeight='38px';gt.style.padding='0 12px';gt.style.marginLeft='10px'}
  const qt=$('#qt');if(qt)qt.textContent=fmt(res.qty);
  const ta=$('#ta');if(ta)ta.textContent='₹'+fmt(res.tot);
}

function redraw(keepFocusCoords){
  const tb=$('#tb tbody');if(!tb)return;
  tb.innerHTML=rowsHTML();calc();
  if(keepFocusCoords){
    const el=cell(keepFocusCoords.i,keepFocusCoords.c);
    if(el){act=el;el.focus()}
  }
  updateActiveUI();
}

function buildPrintPages(){
  const activeRows=cur.rows.filter(rowUsed);
  const pages=[];
  if(!activeRows.length){pages.push([])}
  else{for(let i=0;i<activeRows.length;i+=PRINT_ROWS_PER_PAGE)pages.push(activeRows.slice(i,i+PRINT_ROWS_PER_PAGE))}
  $('#printRoot').innerHTML=pages.map((pRows,pIdx)=>{
    const c=rowsCalc(pRows,cur.gst);
    const startSl=pIdx*PRINT_ROWS_PER_PAGE;
    const label=pages.length>1?('Page '+(pIdx+1)+' Total'):'Page Total';
    return '<div class="ppage">'
      +'<div class="phead"><h1>Estimate</h1>'+(pages.length>1?'<span class="num" style="font-size:11px;font-weight:700">Page '+(pIdx+1)+' of '+pages.length+'</span>':'')+'</div>'
      +'<div class="pmeta"><div><b>Name:</b> '+E(cur.name||'—')+'</div><div><b>Mobile:</b> <span class="num">'+E(cur.mob||'—')+'</span></div><div><b>Place:</b> '+E(cur.place||'—')+'</div><div><b>Date:</b> <span class="num">'+E(cur.date||'—')+'</span></div><div style="grid-column:span 2"><b>Lorry / Transport:</b> '+E(cur.transport||'—')+'</div></div>'
      +'<table class="ptbl"><colgroup><col style="width:30px"><col style="width:15%"><col><col style="width:14%"><col style="width:12%"><col style="width:19%"></colgroup>'
      +'<thead><tr><th>Sl</th><th style="text-align:right">Rate</th><th style="text-align:left">Particulars</th><th>Size</th><th style="text-align:right">Qty</th><th style="text-align:right">Total</th></tr></thead>'
      +'<tbody>'+pRows.map((r,idx)=>{const lt=(+r.r||0)*(+r.q||0);return '<tr><td class="num" style="text-align:center">'+(startSl+idx+1)+'</td><td class="num" style="text-align:right">'+(r.r?fmt(r.r):'')+'</td><td style="text-align:left">'+E(r.p)+'</td><td style="text-align:center">'+E(r.s||'-')+'</td><td class="num" style="text-align:right">'+(r.q?fmt(r.q):'')+'</td><td class="num" style="text-align:right;font-weight:700">'+(lt?fmt(lt):'')+'</td></tr>'}).join('')+'</tbody>'
      +'<tfoot>'
      +(cur.gst?'<tr><td colspan="5" style="text-align:right">GST @ 5%</td><td class="num" style="text-align:right">₹'+fmt(c.g)+'</td></tr>':'')
      +'<tr><td colspan="4" style="text-align:right">'+label+'</td><td class="num" style="text-align:right">'+fmt(c.qty)+'</td><td class="num" style="text-align:right;font-size:13px">₹'+fmt(c.tot)+'</td></tr>'
      +'</tfoot></table></div>';
  }).join('');
}

function renderSlip(){
  const autoTxt=lastSavedAt?('Auto-save on · Saved at '+lastSavedAt):(used(cur)?'Auto-save on · Saved offline':'Auto-save on · Saves automatically as you enter items');
  $('#main').innerHTML='<div class="sheet">'
    +'<div class="sheet-head"><div><h1>Estimate</h1><div class="sub" id="autoLbl">'+E(autoTxt)+'</div></div></div>'
    +'<div class="hdr">'
    +'<label class="f hdr-name">Customer Name<span class="row"><input data-h="name" value="'+E(cur.name)+'" placeholder="Customer name"><button type="button" class="btn" id="pickC">Saved</button></span></label>'
    +'<label class="f hdr-place">Place<input data-h="place" value="'+E(cur.place)+'" placeholder="City / Market"></label>'
    +'<label class="f hdr-tr">Lorry / Transport<input data-h="transport" value="'+E(cur.transport||'')+'" placeholder="Lorry / Transport name"></label>'
    +'<label class="f hdr-mob">Mobile No<input class="num" inputmode="none" data-h="mob" value="'+E(cur.mob)+'" placeholder="Use keypad"></label>'
    +'<label class="f hdr-date">Date<input type="date" class="num" data-h="date" value="'+E(cur.date)+'"></label>'
    +'</div>'
    +'<div class="tblwrap"><table id="tb"><colgroup><col style="width:44px"><col style="width:14%"><col><col style="width:14%"><col style="width:11%"><col style="width:17%"><col style="width:46px"></colgroup>'
    +'<thead><tr><th>Sl</th><th>Rate</th><th style="text-align:left;padding-left:10px">Particulars / Code</th><th>Size</th><th>Qty</th><th style="text-align:right;padding-right:10px">Total</th><th></th></tr></thead>'
    +'<tbody>'+rowsHTML()+'</tbody>'
    +'<tfoot>'
    +'<tr id="gr"><td colspan="5" style="text-align:right">GST @ 5% <button type="button" id="gt"></button></td><td id="gv" class="num" style="text-align:right"></td><td></td></tr>'
    +'<tr><td colspan="4" style="text-align:right">Qty Total / Total Amount</td><td id="qt" class="num"></td><td id="ta" class="num grand"></td><td></td></tr></tfoot></table></div>'
    +'<div class="foot-actions"><span class="sub"><b>Enter</b> Next · <b>Bksp (empty)</b> Back · <b>1–0 / Letter</b> Size · <b>Alt+G</b> GST · <b>Ctrl+S</b> Save · <b>Alt+P</b> Print · <b>Alt+N</b> New · <b>⋮</b> Add/Delete Row</span></div>'
    +'</div>';
  hideSuggestions();hideSizePop();
  calc();
  act=cell(0,0);
  updateActiveUI();
}

function renderPrev(){
  $('#main').innerHTML='<div class="list-wrap"><div class="list-head"><div><h1>Previous Slips</h1><div class="sub" id="pMeta"></div></div><button type="button" class="btn pri" data-nav="new">＋ New Slip</button></div>'
    +'<input id="srch" type="search" placeholder="Search by customer name, place, lorry/transport, mobile, or date" style="margin-bottom:14px">'
    +'<div id="plist"></div></div>';
  const draw=()=>{
    const q=($('#srch').value||'').trim().toLowerCase();
    const L=S.slips.filter(s=>(s.name+' '+s.date+' '+s.place+' '+(s.transport||'')+' '+s.mob).toLowerCase().includes(q));
    const vol=L.reduce((a,s)=>a+slipTotal(s),0);
    $('#pMeta').textContent=L.length+' slips · ₹'+fmt(vol);
    $('#plist').innerHTML=L.length
      ?'<div class="cardlist">'+L.map(s=>'<div class="rowitem"><div><div style="font-weight:800">'+E(s.name||'Walk-in Customer')+'</div><div class="sub num">'+E(s.date)+(s.place?' · '+E(s.place):'')+(s.transport?' · '+E(s.transport):'')+' · '+fmt(slipQty(s))+' pcs'+(s.gst?' · GST 5%':'')+' · <b style="color:var(--fg)">₹'+fmt(slipTotal(s))+'</b></div></div><div class="acts"><button type="button" class="btn pri" data-open="'+s.id+'">Open</button><button type="button" class="btn" data-prt="'+s.id+'">🖨 Print</button><button type="button" class="btn bad" data-rm="'+s.id+'">Delete</button></div></div>').join('')+'</div>'
      :'<div class="emptybox">No saved slips yet. Slips auto-save as soon as you enter items.</div>';
  };
  $('#srch').oninput=draw;draw();
}

function renderItems(){
  $('#main').innerHTML='<div class="list-wrap">'
    +'<div class="list-head"><div><h1>Items &amp; Quick Codes</h1><div class="sub">Stored offline on this tablet.</div></div></div>'
    +'<div class="addbar"><input id="ni" placeholder="New item name"><input id="nc" class="num" placeholder="Code (e.g. 1125)"><button type="button" class="btn pri" id="addi">＋ Add</button></div>'
    +(S.items.length?'<div class="cardlist" style="margin-bottom:28px">'+S.items.map((x,i)=>'<div class="rowitem"><b>'+E(x.n)+'</b><div class="acts"><span class="sub">Code</span><input class="num" style="width:110px;text-align:center" data-ir="'+i+'" value="'+E(x.c)+'"><button type="button" class="btn bad" data-ri="'+i+'">Delete</button></div></div>').join('')+'</div>':'<div class="emptybox" style="margin-bottom:28px">No items yet.</div>')
    +'<div class="list-head"><div><h2>Sizes</h2><div class="sub">Add custom sizes for the Size menu and 1-tap Size keypad.</div></div></div>'
    +'<div class="sizebar"><input id="nsz" placeholder="New size (e.g. 4XL, XS, 28/30, 40)"><button type="button" class="btn pri" id="addsz">＋ Add Size</button></div>'
    +(S.sizes.length?'<div class="sizechips">'+S.sizes.map((sz,i)=>'<div class="sizechip"><span>'+E(sz)+'</span><button type="button" data-rsz="'+i+'" aria-label="Remove size">✕</button></div>').join('')+'</div>':'<div class="emptybox">No sizes yet.</div>')
    +'</div>';
}

function renderCust(){
  $('#main').innerHTML='<div class="list-wrap"><div class="list-head"><div><h1>Customers</h1><div class="sub">Saved automatically whenever a slip saves.</div></div></div>'
    +(S.customers.length?'<div class="cardlist">'+S.customers.map((c,i)=>'<div class="rowitem"><div><b>'+E(c.name)+'</b><div class="sub">'+E(c.place||'No place')+(c.transport?' · '+E(c.transport):'')+(c.mob?' · '+E(c.mob):'')+'</div></div><div class="acts"><button type="button" class="btn pri" data-newc="'+i+'">＋ New Slip</button><button type="button" class="btn bad" data-rc="'+i+'">Delete</button></div></div>').join('')+'</div>':'<div class="emptybox">No saved customers yet.</div>')
    +'</div>';
}

function show(v){
  hideSuggestions();hideSizePop();
  view=v;document.body.dataset.v=v;
  document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('on',b.dataset.nav===v||(v==='slip'&&b.dataset.nav==='new')));
  ({slip:renderSlip,prev:renderPrev,items:renderItems,cust:renderCust})[v]();
}

function startNew(pref){
  autoSaveNow(true);
  cur=fresh();lastSavedAt='';
  if(pref){cur.name=pref.name;cur.place=pref.place;cur.mob=pref.mob;cur.transport=pref.transport||''}
  show('slip');
}

function saveAndPrint(isPdf){
  if(!autoSaveNow(true)){toast('Add at least one item first');return}
  buildPrintPages();
  if(isPdf)toast('Select "Save as PDF" (Page Total shown)');
  setTimeout(()=>window.print(),isPdf?600:120);
}

function cell(i,c){return document.querySelector('[data-i="'+i+'"][data-c="'+c+'"]')}
function hdr(f){return document.querySelector('[data-h="'+f+'"]')}
function focusHdr(f){const el=hdr(f);if(el){el.focus();act=el;updateActiveUI()}}
function resolveCode(i,fin){
  const r=cur.rows[i];if(!r)return false;
  const v=(r.p||'').trim();if(!v)return false;
  const m=S.items.find(x=>x.c&&x.c===v);if(!m)return false;
  if(!fin&&S.items.some(x=>x.c!==v&&x.c.startsWith(v)))return false;
  r.p=m.n;r.auto=false;
  const el=cell(i,1);if(el)el.value=m.n;
  hideSuggestions();
  syncCarryUI(i);calc();autoSaveNow(true);
  if(!fin){const n=cell(i,2);if(n){n.focus();act=n;updateActiveUI()}}
  return true;
}

function navGrid(dr,dc,add){
  if(!act||act.dataset.i===undefined){const f=cell(0,0);if(f){f.focus();act=f;updateActiveUI()}return}
  let i=+act.dataset.i+dr,c=+act.dataset.c+dc;
  if(c>3){c=0;i++}if(c<0){c=3;i--}
  if(i<0)i=0;
  if(i>=cur.rows.length){if(add){cur.rows.push(blank())}else i=cur.rows.length-1}
  ensureRowsAhead(i);appendMissingRows();
  const n=cell(i,c);if(n){n.focus();act=n;updateActiveUI()}
}

function pickSizeForRow(r,sz,jumpToQty){
  cur.rows[r].s=sz;
  const btn=cell(r,2);
  if(btn){
    const sp=btn.querySelector('span');
    if(sp)sp.textContent=sz||'–';
    btn.classList.toggle('empty',!sz);
  }
  if(sz&&(cur.rows[r].p||'').trim()){cur.rows[r].auto=false;syncCarryUI(r)}
  calc();autoSaveNow(true);
  if(sz&&jumpToQty){hideSizePop();const q=cell(r,3);if(q){q.focus();act=q}}
  updateActiveUI();
}

function advanceCell(r,c){
  const row=cur.rows[r];
  if(c===0){
    const p=cell(r,1);if(p){p.focus();act=p;updateActiveUI()}
    return;
  }
  if(c===1){
    if(sugRow===r&&sugList[sugIdx]){pickSuggestion(sugIdx);return}
    resolveCode(r,true);
    hideSuggestions();
    if(row&&(row.p||'').trim()){row.auto=false;syncCarryUI(r)}
    const sz=cell(r,2);if(sz){sz.focus();act=sz;updateActiveUI()}
    return;
  }
  if(c===2){
    hideSizePop();
    const q=cell(r,3);if(q){q.focus();act=q;updateActiveUI()}
    return;
  }
  if(row&&(row.p||'').trim())syncCarryUI(r);
  const nr=r+1;
  if(nr>=cur.rows.length)cur.rows.push(blank());
  ensureRowsAhead(nr);appendMissingRows();
  const nxt=cell(nr,0);if(nxt){nxt.focus();act=nxt;updateActiveUI()}
}

function keyPress(k){
  if(k==='E'){
    if(act&&act.dataset.i!==undefined){advanceCell(+act.dataset.i,+act.dataset.c)}
    else if(act&&act.dataset.h){
      const ord=['name','place','transport','mob','date'],idx=ord.indexOf(act.dataset.h);
      if(idx>=0&&idx<ord.length-1)focusHdr(ord[idx+1]);else{const f=cell(0,0);if(f){f.focus();act=f;updateActiveUI()}}
    }
    else{const f=cell(0,0);if(f){f.focus();act=f;updateActiveUI()}}
    return;
  }
  if(!act){const f=cell(0,0);if(f){f.focus();act=f;updateActiveUI()}else return}
  const allow=act.dataset.h==='mob'||(act.dataset.i!==undefined&&act.dataset.c!=='2');
  if(!allow)return;
  let v=act.value;
  if(k==='C'){v='';isFresh=false}
  else if(k==='B'){v=v.slice(0,-1);isFresh=false}
  else{
    let base=isFresh?'':v;
    if(k==='.'){if(act.dataset.h==='mob'||act.dataset.c==='1')return;if(!base.includes('.'))base=(base||'0')+'.'}
    else base+=k;
    v=base;isFresh=false;
  }
  act.value=v;act.dispatchEvent(new Event('input',{bubbles:true}));
}

function openAddSizeModal(){
  openM('<h2>Add New Size</h2>'
    +'<input id="newSzIn" placeholder="e.g. 4XL, XS, 28, 38/42">'
    +'<div class="mrow"><button type="button" class="btn" id="mCl">Cancel</button><button type="button" class="btn pri" id="mAddSz">Add Size</button></div>');
  $('#mCl').onclick=closeM;
  $('#mAddSz').onclick=()=>{
    const sz=($('#newSzIn').value||'').trim();
    if(!sz){toast('Enter a size first');return}
    if(S.sizes.some(x=>x.toLowerCase()===sz.toLowerCase())){toast('Size already exists');return}
    S.sizes.push(sz);persist();closeM();
    if(view==='slip'&&act&&act.dataset.i!==undefined&&act.dataset.c==='2'){
      const r=+act.dataset.i;cur.rows[r].s=sz;
      if((cur.rows[r].p||'').trim()){cur.rows[r].auto=false;carryNext(r)}
      autoSaveNow(true);
      redraw({i:r,c:3});
    }else if(view==='slip'){redraw()}
    else if(view==='items'){renderItems()}
    toast('Added size '+sz);
  };
}

function openRowMenuModal(rowIdx){
  const r=cur.rows[rowIdx]||{};
  const lt=(+r.r||0)*(+r.q||0);
  const sub=(r.p||r.r||r.q)?('<div class="sub" style="margin-bottom:12px">'+E(r.p||'Item')+(r.r?' · ₹'+fmt(r.r):'')+(r.s?' · '+E(r.s):'')+(r.q?' · Qty '+fmt(r.q):'')+(lt?' · ₹'+fmt(lt):'')+'</div>'):'';
  openM('<h2>Row '+(rowIdx+1)+' Options</h2>'+sub
    +'<button type="button" class="btn pri" style="width:100%;margin-bottom:8px" id="rmBelow">＋ Add New Row Below</button>'
    +'<button type="button" class="btn" style="width:100%;margin-bottom:8px" id="rmAbove">＋ Add New Row Above</button>'
    +'<button type="button" class="btn bad" style="width:100%" id="rmDel">🗑 Delete Row '+(rowIdx+1)+'</button>'
    +'<div class="mrow"><button type="button" class="btn" id="mCl">Cancel</button></div>');
  $('#mCl').onclick=closeM;
  $('#rmBelow').onclick=()=>{cur.rows.splice(rowIdx+1,0,blank());closeM();redraw();toast('Row added')};
  $('#rmAbove').onclick=()=>{cur.rows.splice(rowIdx,0,blank());closeM();redraw();toast('Row added')};
  $('#rmDel').onclick=()=>{if(cur.rows.length>1)cur.rows.splice(rowIdx,1);else cur.rows[0]=blank();closeM();redraw();autoSaveNow(true);toast('Row '+(rowIdx+1)+' deleted')};
}

function openBackupModal(){
  openM('<h2>Offline Backup &amp; Restore</h2>'
    +'<p class="sub" style="font-size:14px;margin-bottom:14px">Everything is saved offline inside this tablet ('+S.slips.length+' slips, '+S.items.length+' items, '+S.sizes.length+' sizes, '+S.customers.length+' customers).</p>'
    +'<button type="button" class="btn pri" style="width:100%;margin-bottom:8px" id="doExp">⬇ Export Backup (.json)</button>'
    +'<button type="button" class="btn" style="width:100%" id="doImp">⬆ Restore Backup (.json)</button>'
    +'<div class="mrow"><button type="button" class="btn" id="mCl">Close</button></div>');
  $('#mCl').onclick=closeM;
  $('#doExp').onclick=()=>{
    const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
    const u=URL.createObjectURL(blob);const a=document.createElement('a');
    a.href=u;a.download='slip-maker-backup-'+today()+'.json';a.click();URL.revokeObjectURL(u);
    toast('Backup exported');
  };
  $('#doImp').onclick=()=>$('#impFile').click();
}

$('#impFile').addEventListener('change',e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const d=JSON.parse(String(rd.result));
      if(!Array.isArray(d.slips)||!Array.isArray(d.items)){toast('Invalid backup file');return}
      S=Object.assign(S,d);if(!Array.isArray(S.sizes)||!S.sizes.length)S.sizes=DEF_SIZES.slice();
      persist();closeM();show(view);toast('Restored '+S.slips.length+' slips');
    }catch(err){toast('Could not read backup')}
  };
  rd.readAsText(f);e.target.value='';
});

document.addEventListener('focusin',e=>{
  const t=e.target;
  if(t.matches&&t.matches('#main input,#main button.szcell')){
    act=t;
    const numTarget=t.dataset.h==='mob'||(t.dataset.i!==undefined&&t.dataset.c!=='2');
    isFresh=numTarget&&!!t.value;
    if(!(t.dataset.i!==undefined&&t.dataset.c==='1'&&+t.dataset.i===sugRow))hideSuggestions();
    if(t.dataset.i!==undefined){
      const r=+t.dataset.i,c=+t.dataset.c;
      if(ensureRowsAhead(r))appendMissingRows();
      if(c===1&&cur.rows[r]&&cur.rows[r].p){
        try{t.select()}catch(err){}
      }
    }
    updateActiveUI();
  }
});

$('#main').addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.h){cur[t.dataset.h]=t.value;autoSaveNow(true);return}
  if(t.dataset.f&&t.tagName==='INPUT'){
    const r=+t.dataset.i;
    const f=t.dataset.f;
    cur.rows[r][f]=t.value;
    if(f==='p'){
      cur.rows[r].auto=false;
      const resolved=resolveCode(r,false);
      if(!resolved){
        const trimmed=t.value.trim();
        if(!trimmed||/[^0-9.]/.test(trimmed))syncCarryUI(r);
        else{ensureRowsAhead(r);appendMissingRows();t.classList.remove('auto-item')}
        sugIdx=0;renderSuggestions(r);
      }
    }else{
      if(t.value.trim()&&(cur.rows[r].p||'').trim()){
        cur.rows[r].auto=false;syncCarryUI(r);
      }else{
        ensureRowsAhead(r);appendMissingRows();
      }
    }
    calc();autoSaveNow(true);
  }
  if(t.dataset.ir!==undefined){S.items[+t.dataset.ir].c=t.value.trim();persist()}
});
$('#main').addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.f==='p'&&t.tagName==='INPUT'){
    const r=+t.dataset.i;
    resolveCode(r,true);
    if((cur.rows[r].p||'').trim()&&!cur.rows[r].auto)syncCarryUI(r);
  }
});
$('#main').addEventListener('keydown',e=>{
  const t=e.target;if(!t)return;
  if(t.dataset.h){
    const ord=['name','place','transport','mob','date'],idx=ord.indexOf(t.dataset.h);
    if(e.key==='Enter'){
      e.preventDefault();
      if(e.shiftKey){if(idx>0)focusHdr(ord[idx-1])}
      else if(idx<ord.length-1)focusHdr(ord[idx+1]);
      else{const f=cell(0,0);if(f){f.focus();act=f;updateActiveUI()}}
      return;
    }
    if(e.key==='Backspace'&&t.value===''&&idx>0){e.preventDefault();focusHdr(ord[idx-1])}
    return;
  }
  if(t.dataset.i===undefined)return;
  const r=+t.dataset.i,c=+t.dataset.c,isSz=c===2;
  // Inline Particulars suggestion navigation
  if(c===1&&sugRow===r&&sugList.length){
    if(e.key==='ArrowDown'){e.preventDefault();sugIdx=(sugIdx+1)%sugList.length;renderSuggestions(r);return}
    if(e.key==='ArrowUp'){e.preventDefault();sugIdx=(sugIdx-1+sugList.length)%sugList.length;renderSuggestions(r);return}
    if(e.key==='Escape'){e.preventDefault();hideSuggestions();return}
    if(e.key==='Enter'||(e.key==='Tab'&&!e.shiftKey)){e.preventDefault();pickSuggestion(sugIdx);return}
  }
  // Custom Size Picker menu keyboard shortcuts (1-9, 0, letter cycling, arrows, Enter/Space, +, Backspace, Escape)
  if(isSz&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
    if(/^[0-9]$/.test(e.key)){
      const idx=e.key==='0'?9:(+e.key-1);
      if(S.sizes[idx]){e.preventDefault();pickSizeForRow(r,S.sizes[idx],true)}
      return;
    }
    if(e.key==='+'){e.preventDefault();openAddSizeModal();return}
    if(e.key==='Escape'){e.preventDefault();hideSizePop();return}
    if(e.key===' '){
      e.preventDefault();
      if(szOpenRow===r&&S.sizes[szHiIdx])pickSizeForRow(r,S.sizes[szHiIdx],true);
      else renderSizePop(r,false);
      return;
    }
    if(e.key==='ArrowDown'&&S.sizes.length){
      e.preventDefault();
      if(szOpenRow!==r)renderSizePop(r,false);
      else{szHiIdx=(szHiIdx+1)%S.sizes.length;renderSizePop(r,true)}
      return;
    }
    if(e.key==='ArrowUp'&&S.sizes.length){
      e.preventDefault();
      if(szOpenRow!==r)renderSizePop(r,false);
      else{szHiIdx=(szHiIdx-1+S.sizes.length)%S.sizes.length;renderSizePop(r,true)}
      return;
    }
    if(e.key==='Enter'){
      e.preventDefault();
      if(e.shiftKey){hideSizePop();navGrid(0,-1);return}
      if(szOpenRow===r&&S.sizes[szHiIdx]&&S.sizes[szHiIdx]!==cur.rows[r].s){
        pickSizeForRow(r,S.sizes[szHiIdx],true);
      }else{
        advanceCell(r,c);
      }
      return;
    }
    if(e.key==='Backspace'||e.key==='Delete'){
      e.preventDefault();
      if(cur.rows[r].s){pickSizeForRow(r,'',false)}
      else{hideSizePop();const p=cell(r,1);if(p){p.focus();act=p;updateActiveUI()}}
      return;
    }
    if(/^[a-zA-Z]$/.test(e.key)){
      const lt=e.key.toLowerCase();
      const ms=S.sizes.filter(z=>z.toLowerCase().startsWith(lt));
      if(ms.length){
        e.preventDefault();
        const curS=(cur.rows[r].s||'').toLowerCase();
        const ci=ms.findIndex(m=>m.toLowerCase()===curS);
        const picked=ms[(ci+1)%ms.length];
        szHiIdx=Math.max(0,S.sizes.indexOf(picked));
        pickSizeForRow(r,picked,false);
      }
      return;
    }
  }
  // Tally Prime: Backspace on empty cell steps back to previous cell
  if(e.key==='Backspace'&&!isSz&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&t.value===''){
    e.preventDefault();
    if(c===0){if(r>0){const pv=cell(r-1,3);if(pv){pv.focus();act=pv;updateActiveUI()}}else focusHdr('date')}
    else{const pv=cell(r,c-1);if(pv){pv.focus();act=pv;updateActiveUI()}}
    return;
  }
  if(e.key==='Tab'){
    if(!e.shiftKey){
      if(c===0||c===1||c===2||c===3){e.preventDefault();act=t;advanceCell(r,c);return}
    }else if(c===0&&r>0){
      e.preventDefault();const pv=cell(r-1,3);if(pv){pv.focus();act=pv;updateActiveUI()}return;
    }
    return;
  }
  if(e.key==='Enter'){
    e.preventDefault();act=t;
    if(e.shiftKey){if(c===0&&r===0)focusHdr('date');else navGrid(0,-1)}
    else advanceCell(r,c);
    return;
  }
  if(e.key==='ArrowUp'&&!isSz){e.preventDefault();act=t;navGrid(-1,0);return}
  if(e.key==='ArrowDown'&&!isSz){e.preventDefault();act=t;navGrid(1,0);return}
  if(e.key==='ArrowLeft'){
    if(isSz){e.preventDefault();hideSizePop();act=t;navGrid(0,-1);return}
    const atStart=t.selectionStart===0&&t.selectionEnd===0;
    const allSel=t.selectionStart===0&&t.selectionEnd===t.value.length;
    if(atStart||allSel){e.preventDefault();act=t;navGrid(0,-1)}
    return;
  }
  if(e.key==='ArrowRight'){
    if(isSz){e.preventDefault();hideSizePop();act=t;navGrid(0,1);return}
    const len=t.value.length;
    const atEnd=t.selectionStart===len&&t.selectionEnd===len;
    const allSel=t.selectionStart===0&&t.selectionEnd===len;
    if(atEnd||allSel){e.preventDefault();act=t;navGrid(0,1)}
  }
});

// Global Tally Prime shortcuts
document.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(e.key==='Escape'){
    if(!$('#modal').hidden){e.preventDefault();closeM();return}
    if(!$('#sugPop').hidden){e.preventDefault();hideSuggestions();return}
    if(!$('#szPop').hidden){e.preventDefault();hideSizePop();return}
    return;
  }
  if(!$('#modal').hidden)return;
  if((e.ctrlKey||e.metaKey||e.altKey)&&k==='s'&&view==='slip'){e.preventDefault();if(!autoSaveNow(false))toast('Add at least one item first');return}
  if((e.altKey||e.ctrlKey||e.metaKey)&&k==='p'&&view==='slip'){e.preventDefault();saveAndPrint(false);return}
  if((e.altKey&&k==='n')||e.key==='F2'){e.preventDefault();startNew();return}
  if((e.altKey&&k==='h')||e.key==='F4'){e.preventDefault();show('prev');return}
  if(((e.altKey&&k==='g')||e.key==='F5')&&view==='slip'){e.preventDefault();cur.gst=!cur.gst;calc();autoSaveNow(true);return}
  if((e.altKey&&k==='i')||e.key==='F6'){e.preventDefault();show('items');return}
  if((e.altKey&&k==='c')||e.key==='F7'){e.preventDefault();show('cust');return}
  if(e.altKey&&k==='k'&&view==='slip'){e.preventDefault();const pc=$('#pickC');if(pc)pc.click();return}
  if(((e.ctrlKey&&e.key==='Enter')||(e.altKey&&e.key==='Insert'))&&view==='slip'&&act&&act.dataset.i!==undefined){
    e.preventDefault();const r=+act.dataset.i;cur.rows.splice(r+1,0,blank());redraw({i:r+1,c:0});toast('Row added');return;
  }
  if(e.altKey&&k==='d'&&view==='slip'&&act&&act.dataset.i!==undefined){
    e.preventDefault();const r=+act.dataset.i;
    if(cur.rows.length>1)cur.rows.splice(r,1);else cur.rows[0]=blank();
    redraw({i:Math.max(0,r-1),c:0});autoSaveNow(true);toast('Row '+(r+1)+' deleted');
  }
});

// Zero-latency pointerdown handler for keypad, arrows, sizes, and inline suggestions
document.addEventListener('pointerdown',e=>{
  const t=e.target;
  if(!$('#szPop').hidden&&!t.closest('#szPop')&&!t.closest('.szcell')&&!t.closest('#szDock')&&!t.closest('#szTray')){
    hideSizePop();
  }
  const b=t.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.closesz){e.preventDefault();hideSizePop();return}
  if(d.k){e.preventDefault();keyPress(d.k);return}
  if(d.a){e.preventDefault();({u:()=>navGrid(-1,0),d:()=>navGrid(1,0),l:()=>navGrid(0,-1),r:()=>navGrid(0,1)})[d.a]();return}
  if(d.sug!==undefined){e.preventDefault();pickSuggestion(+d.sug);return}
  if(d.addsz){e.preventDefault();hideSizePop();openAddSizeModal();return}
  if(d.sz!==undefined){
    e.preventDefault();
    const targetRow=szOpenRow>=0?szOpenRow:(act&&act.dataset.i!==undefined?+act.dataset.i:-1);
    if(targetRow>=0)pickSizeForRow(targetRow,d.sz,Boolean(d.sz));
    return;
  }
});

document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset,id=b.id;
  if(d.k||d.a||d.sug!==undefined||d.addsz||d.sz!==undefined||d.closesz)return;
  if(b.classList.contains('szcell')){
    const r=+d.i;act=b;
    if(szOpenRow===r&&!$('#szPop').hidden&&Date.now()-szOpenedAt>250)hideSizePop();
    else renderSizePop(r,false);
    return;
  }
  if(id==='thBtn'||id==='thTop'){S.theme=isDark()?'light':'dark';persist();applyTheme();return}
  if(id==='bkpBtn'||id==='bkpTop'){openBackupModal();return}
  if(d.rmenu!==undefined){openRowMenuModal(+d.rmenu);return}
  if(id==='trayTog'){trayOpen=!trayOpen;$('#trayBody').hidden=!trayOpen;document.body.classList.toggle('tray-closed',!trayOpen);b.textContent=trayOpen?'Keypad ▾':'Keypad ▴';return}
  if(d.nav){d.nav==='new'?startNew():show(d.nav);return}
  if(d.act==='save'){if(!autoSaveNow(false))toast('Add at least one item first');return}
  if(d.act==='print'){saveAndPrint(false);return}
  if(d.act==='pdf'){saveAndPrint(true);return}
  if(id==='gt'){cur.gst=!cur.gst;calc();autoSaveNow(true);return}
  if(d.delrow!==undefined){
    const idx=+d.delrow;
    if(cur.rows.length>1)cur.rows.splice(idx,1);else cur.rows[0]=blank();
    closeM();redraw();autoSaveNow(true);toast('Row '+(idx+1)+' deleted');return;
  }
  if(d.pk!==undefined){
    pkRow=+d.pk;
    openM('<h2>Choose Item</h2><input id="ipS" type="search" placeholder="Tap to filter or type custom item..." style="margin-bottom:8px"><div id="ipCust"></div><div id="ipL"></div><div class="mrow"><button type="button" class="btn" id="mCl">Close</button></div>');
    const draw=()=>{
      const raw=($('#ipS').value||'').trim(),q=raw.toLowerCase();
      $('#ipCust').innerHTML=raw?'<button type="button" class="mitem" style="background:var(--pri-soft);color:var(--pri)" id="useCust">Use &ldquo;'+E(raw)+'&rdquo; directly</button>':'';
      if($('#useCust'))$('#useCust').onclick=()=>{cur.rows[pkRow].p=raw;cur.rows[pkRow].auto=false;carryNext(pkRow);ensureRowsAhead(pkRow);closeM();autoSaveNow(true);redraw({i:pkRow,c:2})};
      const L=S.items.map((x,k)=>({x,k})).filter(o=>(o.x.n+' '+o.x.c).toLowerCase().includes(q));
      $('#ipL').innerHTML=L.length?L.map(o=>'<button type="button" class="mitem" data-pi="'+o.k+'"><span>'+E(o.x.n)+'</span><span class="num" style="color:var(--pri)">'+E(o.x.c)+'</span></button>').join(''):'<p class="sub">No matching items.</p>';
    };
    $('#ipS').oninput=draw;$('#mCl').onclick=closeM;draw();return;
  }
  if(d.pi!==undefined){cur.rows[pkRow].p=S.items[+d.pi].n;cur.rows[pkRow].auto=false;carryNext(pkRow);ensureRowsAhead(pkRow);closeM();autoSaveNow(true);redraw({i:pkRow,c:2});return}
  if(id==='pickC'){
    openM('<h2>Saved Customers</h2>'+(S.customers.length?'<input id="cpS" type="search" placeholder="Tap to search customer..." style="margin-bottom:8px"><div id="cpL"></div>':'<p class="sub">No saved customers yet.</p>')+'<div class="mrow"><button type="button" class="btn" id="mCl">Close</button></div>');
    $('#mCl').onclick=closeM;
    if(S.customers.length){
      const draw=()=>{const q=($('#cpS').value||'').toLowerCase();const L=S.customers.map((c,i)=>({c,i})).filter(o=>(o.c.name+' '+o.c.place+' '+(o.c.transport||'')+' '+o.c.mob).toLowerCase().includes(q));$('#cpL').innerHTML=L.length?L.map(o=>'<button type="button" class="mitem" data-cu="'+o.i+'"><span>'+E(o.c.name)+'<br><small class="sub">'+E(o.c.place)+(o.c.transport?' · '+E(o.c.transport):'')+(o.c.mob?' · '+E(o.c.mob):'')+'</small></span></button>').join(''):'<p class="sub">No matches.</p>'};
      $('#cpS').oninput=draw;draw();
    }return;
  }
  if(d.cu!==undefined){const c=S.customers[+d.cu];Object.assign(cur,{name:c.name,place:c.place,mob:c.mob,transport:c.transport||''});closeM();autoSaveNow(true);renderSlip();return}
  if(d.open||d.prt){const s=S.slips.find(x=>x.id==+(d.open||d.prt));if(!s)return;cur=Object.assign(fresh(),JSON.parse(JSON.stringify(s)));show('slip');if(d.prt){buildPrintPages();setTimeout(()=>window.print(),250)}return}
  if(d.rm){ask('Delete this slip permanently?',()=>{S.slips=S.slips.filter(x=>x.id!==+d.rm);persist();renderPrev();toast('Deleted')});return}
  if(id==='addi'){
    const n=($('#ni').value||'').trim(),c=($('#nc').value||'').trim();
    if(!n){toast('Enter item name');return}
    if(c&&S.items.some(x=>x.c===c)){toast('Code already in use');return}
    S.items.push({n,c});persist();renderItems();toast('Added '+n);return;
  }
  if(id==='addsz'){
    const sz=($('#nsz').value||'').trim();
    if(!sz){toast('Enter a size');return}
    if(S.sizes.some(x=>x.toLowerCase()===sz.toLowerCase())){toast('Size already exists');return}
    S.sizes.push(sz);persist();renderItems();toast('Added size '+sz);return;
  }
  if(d.rsz!==undefined){ask('Remove size "'+S.sizes[+d.rsz]+'"?',()=>{S.sizes.splice(+d.rsz,1);persist();renderItems();toast('Size removed')});return}
  if(d.ri!==undefined){ask('Delete this item?',()=>{S.items.splice(+d.ri,1);persist();renderItems()});return}
  if(d.rc!==undefined){ask('Delete this customer?',()=>{S.customers.splice(+d.rc,1);persist();renderCust()});return}
  if(d.newc!==undefined){startNew(S.customers[+d.newc]);return}
});

function isDark(){return S.theme==='dark'||(!S.theme&&matchMedia('(prefers-color-scheme:dark)').matches)}
function applyTheme(){
  const dk=isDark();document.documentElement.classList.toggle('dark',dk);
  $('#thIc').textContent=dk?'☀️':'🌙';$('#thTxt').textContent=dk?'Light':'Dark';$('#thTop').textContent=dk?'☀️':'🌙';
}
buildControls();applyTheme();show('slip');
</script>
</body>
</html>`;
}

export function downloadOfflineHtml(store: StoreState): void {
  const html = buildOfflineHtml(store);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Slip-Maker-Tablet-Offline.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
