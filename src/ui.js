// Interfața web (SPA vanilla, fără dependențe externe) servită de Worker.
// Notă: în scriptul client evităm template literals ca să nu intre în conflict
// cu template literal-ul exterior din acest fișier.

export function renderUI() {
  return `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#2f6df6">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="icon" href="/icon-192.png">
<link rel="apple-touch-icon" href="/icon-192.png">
<title>WSD Logistics — Depozitare & Transport Marfă</title>
<style>
  /* Temă fixă, fundal alb (nu urmează dark mode-ul sistemului) */
  :root{
    color-scheme: light;
    --bg:#ffffff; --app-bg:#eef1f8; --panel:#ffffff; --panel-2:#f4f6fb; --text:#141b2b; --muted:#68738a;
    --border:#e5e9f2; --brand:#2f6df6; --brand-2:#1e51d6; --good:#12a150; --warn:#e0902a; --bad:#d64545;
    --brand-grad:linear-gradient(135deg,#3b78ff 0%,#1e51d6 100%);
    --ring:0 0 0 3px rgba(47,109,246,.22);
    --shadow:0 1px 2px rgba(20,30,60,.06),0 6px 20px rgba(20,30,60,.06);
    --shadow-lg:0 10px 30px -8px rgba(20,30,60,.22);
    --radius:14px;
  }
  *{box-sizing:border-box}
  body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:var(--bg);color:var(--text);font-size:14px}
  a{color:var(--brand);text-decoration:none}
  button{font:inherit;cursor:pointer;border:none;border-radius:10px;padding:9px 15px;background:var(--brand-grad);color:#fff;font-weight:600;box-shadow:0 2px 8px -2px rgba(47,109,246,.5);transition:transform .08s ease,box-shadow .15s ease,background .15s ease,opacity .15s}
  button:hover{box-shadow:0 6px 16px -4px rgba(47,109,246,.55);transform:translateY(-1px)}
  button:active{transform:translateY(0)}
  button:focus-visible{outline:none;box-shadow:var(--ring)}
  button.ghost{background:transparent;color:var(--text);border:1px solid var(--border);box-shadow:none}
  button.ghost:hover{background:var(--panel-2);border-color:#cfd7e6;transform:translateY(-1px);box-shadow:none}
  button.sm{padding:5px 11px;font-size:12.5px;border-radius:8px}
  button.ico{padding:5px 0;min-width:30px;font-size:13px;text-align:center}
  .rowacts{display:inline-flex;flex-wrap:wrap;gap:5px;justify-content:flex-end;max-width:230px}
  .tscroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
  button.danger{background:linear-gradient(135deg,#e25c5c,#d64545);box-shadow:0 2px 8px -2px rgba(214,69,69,.5)}
  button:disabled{opacity:.5;cursor:not-allowed;box-shadow:none;transform:none}
  input,select,textarea{font:inherit;width:100%;padding:9px 11px;border:1px solid var(--border);border-radius:10px;background:var(--panel-2);color:var(--text);transition:border-color .15s,box-shadow .15s,background .15s}
  input:focus,select:focus,textarea:focus{outline:none;border-color:var(--brand);background:var(--panel);box-shadow:var(--ring)}
  label{display:block;font-size:12.5px;color:var(--muted);margin:0 0 4px}
  table{width:100%;border-collapse:collapse}
  th,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--border);white-space:nowrap}
  th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);font-weight:700;background:var(--panel-2)}
  th:first-child{border-top-left-radius:10px} th:last-child{border-top-right-radius:10px}
  tbody tr{transition:background .12s}
  tr:hover td{background:var(--panel-2)}
  .card{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow)}
  .pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:600}
  .pill.good{background:rgba(18,161,80,.14);color:var(--good)} .pill.bad{background:rgba(214,69,69,.14);color:var(--bad)}
  .pill.warn{background:rgba(224,144,42,.16);color:var(--warn)} .pill.mut{background:var(--panel-2);color:var(--muted)}
  .row{display:flex;gap:14px;flex-wrap:wrap} .grid{display:grid;gap:14px}
  .field{margin-bottom:12px}
  .fhint{font-size:11.5px;color:var(--muted);margin-top:4px;line-height:1.4}
  /* Login */
  #login{min-height:100vh;display:grid;grid-template-columns:1.1fr .9fr}
  .login-hero{position:relative;display:flex;align-items:center;padding:48px;color:#fff;overflow:hidden;
    background:linear-gradient(130deg, rgba(9,20,34,.86) 0%, rgba(13,35,80,.62) 55%, rgba(24,52,110,.40) 100%), url('/assets/login-bg.png') center/cover no-repeat, #0b1a2b;}
  .login-hero::after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:38px 38px;opacity:.5;pointer-events:none}
  .login-hero-inner{position:relative;max-width:460px;z-index:1}
  .login-hero h1{font-size:34px;line-height:1.15;margin:16px 0 12px;letter-spacing:-.02em;color:#fff}
  .login-hero p{font-size:16px;line-height:1.6;opacity:.92;margin:0}
  .login-feats{list-style:none;padding:0;margin:26px 0 0;display:grid;gap:13px}
  .login-feats li{display:flex;gap:11px;align-items:center;font-size:15px;opacity:.95}
  .login-feats .ic{width:34px;height:34px;border-radius:9px;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font-size:17px;flex:0 0 auto}
  .login-form{display:grid;place-items:center;padding:24px;background:var(--bg)}
  .login-form .card{padding:32px;width:100%;max-width:380px}
  @media(max-width:860px){ #login{grid-template-columns:1fr} .login-hero{display:none} }
  .site-hero{position:relative;color:#fff;border-radius:16px;overflow:hidden;margin:6px 0 8px;text-align:center;padding:66px 30px;
    background:linear-gradient(120deg, rgba(9,20,34,.80), rgba(15,40,95,.52)), url('/assets/site-hero.png') center/cover no-repeat, #0b1a2b;}
  .site-hero h1{color:#fff} .site-hero p{color:rgba(255,255,255,.92)}
  .gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
  .gallery figure{margin:0;border-radius:12px;overflow:hidden;position:relative;box-shadow:var(--shadow)}
  .gallery img{width:100%;height:190px;object-fit:cover;display:block}
  .gallery figcaption{position:absolute;left:0;right:0;bottom:0;padding:10px 12px;color:#fff;font-size:13px;font-weight:600;background:linear-gradient(transparent, rgba(0,0,0,.65))}
  /* Navbar flotant (site public) — logo + iconițe SVG + buton login integrate */
  .fnav-wrap{padding:6px 0 0}
  .fnav-band{background:#e7eafb;border-radius:30px;padding:32px 16px 16px;display:flex}
  .fnav{display:flex;align-items:center;justify-content:space-between;gap:4px;flex:1;background:#fff;border-radius:46px;box-shadow:0 10px 26px rgba(20,30,60,.10),0 2px 8px rgba(20,30,60,.06);padding:9px 16px;max-width:100%}
  .fnav-logo{display:flex;align-items:center;padding:0 12px 0 8px;margin-right:4px;border-right:1px solid var(--border);cursor:pointer}
  .fnav-logo img{height:30px;display:block}
  .fitem{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 14px;color:var(--muted);font-weight:600;font-size:12px;text-decoration:none;cursor:pointer}
  .fitem .fic{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:transparent;transition:transform .28s cubic-bezier(.34,1.56,.64,1),background .25s,color .25s,box-shadow .25s}
  .fitem .fic svg{width:22px;height:22px}
  .fitem .flbl{transition:transform .28s cubic-bezier(.34,1.56,.64,1)}
  .fitem.active{color:var(--brand)}
  .fitem.active .fic{transform:translateY(-34px);background:#fff;color:var(--brand);box-shadow:0 0 0 8px #e7eafb,0 12px 22px rgba(20,30,60,.18)}
  .fitem.active .flbl{transform:translateY(-10px)}
  @media(max-width:720px){ .fitem .flbl{display:none} .fnav-logo img{height:26px} .fitem{padding:6px 10px} .fitem .fic{width:40px;height:40px} .fitem.active .fic{transform:translateY(-30px)} }
  /* Trust bar sub hero */
  .trustbar{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin:20px 0 6px}
  .trust{display:flex;align-items:center;gap:13px;padding:15px 16px}
  .trust .ti{width:46px;height:46px;border-radius:13px;background:rgba(47,109,246,.10);color:var(--brand);display:flex;align-items:center;justify-content:center;flex:0 0 auto}
  .trust .ti svg{width:24px;height:24px}
  .trust b{display:block;font-size:14px;line-height:1.2}
  .trust small{font-size:12px;color:var(--muted)}
  /* Secțiuni landing suplimentare */
  .eyebrow{display:inline-block;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--brand);background:rgba(47,75,255,.09);padding:5px 13px;border-radius:999px;margin-bottom:12px}
  .stat-strip{background:linear-gradient(135deg,#2f4bff 0%,#1e33c4 100%);border-radius:22px;color:#fff;display:grid;grid-template-columns:repeat(4,1fr);padding:34px 18px;margin:26px 0;box-shadow:0 16px 34px -12px rgba(47,75,255,.5)}
  .stat-item{text-align:center;padding:6px 12px;border-right:1px solid rgba(255,255,255,.2)}
  .stat-item:last-child{border-right:none}
  .stat-num{font-size:34px;font-weight:800;line-height:1;letter-spacing:-.02em}
  .stat-num span{font-size:19px;font-weight:700;opacity:.9}
  .stat-lbl{margin-top:9px;font-size:12px;font-weight:500;color:rgba(255,255,255,.85);text-transform:uppercase;letter-spacing:.03em}
  .checkwrap{display:grid;grid-template-columns:1fr 1fr;gap:14px 28px}
  .checkitem{display:flex;gap:11px;align-items:flex-start}
  .checkitem .ci{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:#e8fff2;color:#16a34a;display:flex;align-items:center;justify-content:center;margin-top:1px}
  .checkitem .ci svg{width:15px;height:15px;stroke-width:2.6}
  .checkitem b{display:block;font-size:14.5px;margin-bottom:2px}
  .checkitem small{color:var(--muted);font-size:13px;line-height:1.5}
  .lcard{transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease}
  .lcard:hover{transform:translateY(-4px);box-shadow:0 12px 24px -8px rgba(47,75,255,.18);border-color:rgba(47,75,255,.35)}
  .icircle{width:46px;height:46px;border-radius:12px;background:rgba(47,75,255,.09);color:var(--brand);display:flex;align-items:center;justify-content:center}
  .icircle svg{width:24px;height:24px}
  .tcard{display:flex;flex-direction:column;gap:10px}
  .tquote{font-size:40px;line-height:.6;color:var(--brand);opacity:.28;font-weight:800;height:20px}
  .stars{color:#f59e0b;font-size:13px;letter-spacing:2px}
  .faq{max-width:820px;margin:0 auto}
  .faq-item{border:1px solid var(--border);border-radius:12px;margin-bottom:10px;overflow:hidden;background:#fff}
  .faq-q{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 18px;cursor:pointer;font-weight:600;font-size:14.5px}
  .faq-q .fqi{flex:0 0 auto;width:20px;height:20px;transition:transform .25s;color:var(--brand)}
  .faq-item.open .fqi{transform:rotate(45deg)}
  .faq-a{max-height:0;overflow:hidden;transition:max-height .3s ease;color:var(--muted);font-size:13.5px;line-height:1.6}
  .faq-item.open .faq-a{max-height:360px}
  .faq-a div{padding:0 18px 16px}
  /* Footer site */
  .sfooter{margin-top:44px;border-top:1px solid var(--border);padding:40px 0 0}
  .sfooter-grid{display:grid;grid-template-columns:1.6fr 1fr 1.1fr 1.3fr;gap:30px}
  .sfooter h4{font-size:12px;text-transform:uppercase;letter-spacing:.06em;margin:0 0 14px;color:var(--muted);font-weight:700}
  .sfooter a{display:block;color:var(--text);text-decoration:none;font-size:13.5px;padding:4px 0;cursor:pointer}
  .sfooter a:hover{color:var(--brand)}
  .sfooter img{height:34px;display:block}
  .sfooter .fdesc{font-size:13px;color:var(--muted);line-height:1.6;max-width:290px;margin:14px 0 0}
  .sfoot-social{display:flex;gap:10px;margin-top:16px}
  .sfoot-social a{width:34px;height:34px;border:1px solid var(--border);border-radius:9px;display:flex;align-items:center;justify-content:center;color:var(--muted);padding:0}
  .sfoot-social a:hover{color:var(--brand);border-color:var(--brand)}
  .sfoot-social svg{width:17px;height:17px}
  .sfoot-contact{font-size:13.5px;color:var(--muted);line-height:1.55}
  .sfoot-contact a{color:var(--muted);padding:5px 0}
  .sfoot-bottom{border-top:1px solid var(--border);margin-top:30px;padding:16px 0 22px;display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:12.5px;color:var(--muted);flex-wrap:wrap}
  .sfoot-bottom a{color:var(--brand);cursor:pointer;text-decoration:none;font-weight:600}
  /* Optimizări mobil (site public) */
  @media(max-width:640px){
    .site-hero{padding:40px 18px !important}
    .site-hero h1{font-size:26px !important;line-height:1.22 !important}
    .site-hero p{font-size:14.5px !important}
    .fnav-band{padding:30px 6px 12px !important;border-radius:24px}
    .fnav{padding:7px 6px !important;gap:0 !important;border-radius:40px;min-width:0}
    .fnav-logo{padding:0 4px 0 2px !important;margin-right:0 !important;border-right:none !important}
    .fnav-logo img{height:22px !important}
    .fnav .fitem{padding:4px 4px !important}
    .fnav .fic{width:36px !important;height:36px !important}
    .fnav .fic svg{width:19px;height:19px}
    .trust{padding:13px 14px}
    .gallery img{height:160px}
    .stat-strip{grid-template-columns:1fr 1fr;gap:22px 0;padding:26px 12px}
    .stat-item:nth-child(2){border-right:none}
    .stat-num{font-size:28px}
    .checkwrap{grid-template-columns:1fr;gap:13px}
    .sfooter-grid{grid-template-columns:1fr 1fr;gap:26px 20px}
    .sfoot-bottom{flex-direction:column;align-items:flex-start;gap:8px}
  }
  /* Telefoane foarte înguste */
  @media(max-width:380px){
    .fnav-logo img{height:20px !important}
    .fnav .fitem{padding:4px 2px !important}
    .fnav .fic{width:33px !important;height:33px !important}
    .fnav .fic svg{width:18px;height:18px}
  }
  .logo{font-weight:800;font-size:20px;letter-spacing:-.02em}
  .logo b{color:var(--brand)}
  /* App shell */
  #app{display:grid;grid-template-columns:232px 1fr;min-height:100vh;background:var(--app-bg)}
  aside{background:var(--panel);border-right:1px solid var(--border);padding:14px 12px;display:flex;flex-direction:column;gap:3px;box-shadow:1px 0 0 rgba(20,30,60,.02)}
  aside .nav{display:block;padding:9px 12px;border-radius:9px;color:var(--text);font-weight:500;transition:background .13s,color .13s}
  aside .nav:hover{background:var(--panel-2)}
  aside .nav.active{background:var(--brand-grad);color:#fff;box-shadow:0 4px 12px -3px rgba(47,109,246,.5);font-weight:600}
  aside details.navgroup{margin:0}
  aside details.navgroup>summary{list-style:none;cursor:pointer;padding:9px 12px;border-radius:9px;color:var(--text);font-weight:500;user-select:none;transition:background .13s}
  aside details.navgroup>summary::-webkit-details-marker{display:none}
  aside details.navgroup>summary::after{content:"\\25B8";float:right;color:var(--muted);font-size:11px;margin-top:3px;transition:transform .15s}
  aside details.navgroup[open]>summary::after{content:"\\25BE"}
  aside details.navgroup>summary:hover{background:var(--panel-2)}
  aside details.navgroup .nav{padding-left:30px;font-size:13.5px}
  main{padding:24px 28px;overflow:auto;background:linear-gradient(180deg,#f3f5fb 0%,#eef1f8 100%)}
  .topbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;gap:12px;flex-wrap:wrap}
  .pres{display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border:1px solid var(--border);border-radius:999px;background:var(--card,#fff);font-weight:700;font-size:12.5px;color:var(--text);cursor:pointer;user-select:none}
  .pres:hover{border-color:var(--good,#16a34a)}
  .pres-dot{width:8px;height:8px;border-radius:50%;background:var(--good,#16a34a);box-shadow:0 0 0 0 rgba(22,163,74,.5);animation:presPulse 2s infinite}
  @keyframes presPulse{0%{box-shadow:0 0 0 0 rgba(22,163,74,.45)}70%{box-shadow:0 0 0 6px rgba(22,163,74,0)}100%{box-shadow:0 0 0 0 rgba(22,163,74,0)}}
  h1{font-size:22px;margin:0;font-weight:800;letter-spacing:-.02em} h2{font-size:15px;margin:0 0 12px;font-weight:700}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:18px}
  .kpi{padding:16px 18px 16px 20px;min-width:0;position:relative;overflow:hidden;transition:box-shadow .16s ease,transform .1s ease}
  .kpi:hover{box-shadow:var(--shadow-lg);transform:translateY(-2px)}
  .kpi::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--brand-grad);opacity:.85}
  .kpi .n{font-size:28px;font-weight:800;letter-spacing:-.02em;line-height:1.05;overflow-wrap:anywhere;font-variant-numeric:tabular-nums} .kpi .l{color:var(--muted);font-size:12.5px;margin-top:2px;overflow-wrap:anywhere}
  .g2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
  .dtile{background:var(--panel);border:1px solid var(--border);border-radius:13px;padding:17px 10px;text-align:center;font-weight:600;font-size:13.5px;color:var(--text);cursor:pointer;transition:transform .1s ease,border-color .14s,box-shadow .16s}
  .dtile:hover{border-color:var(--brand);transform:translateY(-3px);box-shadow:var(--shadow-lg)}
  .dtile .di{font-size:26px;display:block;margin-bottom:7px}
  /* Bare de progres profesionale */
  .bar{margin:11px 0}
  .bar-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:12.5px;margin-bottom:5px}
  .bar-h .bl{color:var(--text);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
  .bar-h .bv{color:var(--muted);font-weight:700;font-variant-numeric:tabular-nums;flex:none;white-space:nowrap}
  .bar-t{position:relative;height:10px;background:var(--panel-2);border:1px solid var(--border);border-radius:999px;overflow:hidden;box-shadow:inset 0 1px 2px rgba(10,15,25,.07)}
  .bar-f{height:100%;min-width:6px;border-radius:999px;background-color:var(--brand);background-image:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0) 55%)}
  .toolbar{display:flex;gap:10px;align-items:center;margin-bottom:14px;flex-wrap:wrap}
  .toolbar .spacer{flex:1}
  .muted{color:var(--muted)} .right{text-align:right} .center{text-align:center}
  .modal-bg{position:fixed;inset:0;background:rgba(10,15,25,.52);backdrop-filter:blur(3px);display:grid;place-items:center;padding:20px;z-index:50}
  .modal{width:100%;max-width:440px;padding:24px;border-radius:16px;box-shadow:var(--shadow-lg);overflow:hidden;max-height:calc(100vh - 40px);max-height:calc(100dvh - 40px);display:flex;flex-direction:column}
  /* conținutul lat (ex. tabele cu buton) derulează orizontal în modal, nu iese din chenar */
  #modalBody{overflow:auto;max-width:100%;min-height:0;padding:0 6px 4px;margin:0 -6px} .modal>*{flex-shrink:0} .modal>#modalBody{flex-shrink:1}
  #modalBody table{min-width:0}
  .toast{position:fixed;bottom:20px;right:20px;padding:12px 16px;border-radius:11px;color:#fff;box-shadow:var(--shadow-lg);z-index:99;font-weight:600}
  /* Asistent (roboțel) */
  .botfab{position:fixed;right:18px;bottom:18px;z-index:70;width:56px;height:56px;border-radius:50%;background:var(--brand-grad);color:#fff;border:none;box-shadow:0 10px 28px -8px rgba(47,75,255,.6);font-size:24px;cursor:pointer;transition:transform .12s,box-shadow .15s}
  .pg{display:flex;align-items:center;gap:12px;margin:-6px 0 16px}
  .pgm{background:none;border:none;padding:0;box-shadow:none;flex:0 0 auto;line-height:0} .pgm:hover{background:none;box-shadow:none}
  .pgb{position:relative;flex:1;min-width:0;max-width:760px;background:#eaf1ff;border:1px solid #cfdefc;border-radius:16px;padding:6px 16px}
  .pgb:before{content:"";position:absolute;left:-7px;top:50%;width:12px;height:12px;margin-top:-6px;background:#eaf1ff;border:1px solid #cfdefc;border-width:0 0 1px 1px;transform:rotate(45deg)}
  .pgl{display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;padding:8px 0;font-size:14.5px;line-height:1.4} .pgl span{flex:1 1 200px} .pgl+.pgl{border-top:1px solid #cfdefc}
  .pgl button.ghost{background:#fff}
  .pgfab{position:fixed;right:18px;bottom:18px;z-index:29;width:60px;height:60px;border-radius:50%;padding:0;overflow:hidden;background:#fff;border:2px solid #fff;box-shadow:0 8px 24px -6px rgba(20,30,60,.4)} .pgfab img{width:100%;display:block}
  /* Paletel stă întreg și liber, fără cerc (admin și portal) */
  .pgfab.lib,.pgfab.lib:hover,.pgfab.lib:active{width:88px;height:76px;right:14px;bottom:12px;border:none;border-radius:14px;background:none;box-shadow:none;overflow:visible} .pgfab.lib img{position:absolute;left:50%;bottom:-8px;width:112px;max-width:none;height:auto;transform:translateX(-52%);transition:transform .18s} .pgfab.lib:before{content:"";position:absolute;left:50%;bottom:-5px;width:78px;height:13px;margin-left:-40px;background:radial-gradient(closest-side,rgba(20,30,60,.34),rgba(20,30,60,0))} .pgfab.lib:hover img{transform:translateX(-52%) scale(1.06)} .pgfab.lib:focus-visible{outline:3px solid var(--brand);outline-offset:2px}
  @media(max-width:860px){.pgfab.lib,.pgfab.lib:hover,.pgfab.lib:active{width:66px;height:58px;right:8px;bottom:8px} .pgfab.lib img{width:84px;bottom:-6px} .pgfab.lib:before{width:60px;height:10px;margin-left:-31px;bottom:-4px}}
  .pgfab.lib img.pgw,.pgfab.lib:has(img.pgw):before{animation:pgwalk 4.288s ease-in-out} @keyframes pgwalk{45%,55%{translate:-44px 0}} @media(max-width:860px){@keyframes pgwalk{45%,55%{translate:-22px 0}}}
  @media(prefers-reduced-motion:reduce){.pgfab.lib img{transition:none}}
  /* meniul lui Paletel: bulă de chat lângă el, pagina rămâne vizibilă */
  .modal-bg.pgpop{inset:auto;right:18px;bottom:104px;width:370px;max-width:calc(100vw - 24px);padding:0;display:block;background:none;backdrop-filter:none;filter:drop-shadow(0 14px 30px rgba(20,30,60,.28));animation:pgin .16s ease-out}
  .pgpop:after{content:"";position:absolute;right:34px;bottom:-9px;width:20px;height:20px;background:var(--panel);transform:rotate(45deg);border-radius:0 0 5px 0}
  .pgpop.up:after{right:auto;left:var(--tl,40px);bottom:auto;top:-9px;border-radius:5px 0 0 0}
  .pgpop .modal{position:relative;z-index:1;max-width:none;padding:16px 16px 14px;border:none;border-radius:20px;box-shadow:none;max-height:min(520px,calc(100vh - 130px));max-height:min(520px,calc(100dvh - 130px))}
  .pgpop.up .modal{max-height:var(--mh,420px)}
  .pgpop .modal>h2{margin:0 44px 8px 0;font-size:18px;line-height:1.3} .pgpop .modal>.row{display:none}
  .pgpop .pgc{position:absolute;right:8px;top:8px;width:40px;height:40px;padding:0;background:none;color:var(--muted);box-shadow:none;border:none;font-size:18px} .pgpop .pgc:hover{background:var(--panel-2);box-shadow:none;transform:none}
  .pgpop .pgq{gap:6px} .pgpop .pgq button{padding:11px 14px;border-radius:14px}
  @keyframes pgin{from{opacity:0;transform:translateY(8px)}}
  @media(max-width:860px){.modal-bg.pgpop{right:12px;bottom:80px} .pgpop:after{right:20px} .pgpop .modal{max-height:62vh;max-height:62dvh}}
  @media(prefers-reduced-motion:reduce){.modal-bg.pgpop{animation:none}}
  main{padding-bottom:92px!important}
  .pgon .toast{bottom:auto;top:14px} .pgon .pgfab{display:none} .pgon main{padding-bottom:300px!important}
  .pgt{outline:3px solid var(--brand)!important;outline-offset:3px;border-radius:10px;animation:pgring 1.6s infinite}
  @keyframes pgring{50%{outline-color:rgba(47,109,246,.35)}}
  @media(prefers-reduced-motion:reduce){.pgt{animation:none}}
  #pgtour{position:fixed;right:18px;bottom:18px;z-index:90;width:400px;max-width:calc(100vw - 24px);display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #cfdefc;border-radius:18px;padding:14px 16px;box-shadow:0 18px 50px -10px rgba(20,30,60,.45)}
  #pgtour.up{bottom:auto;top:14px} #pgtour>img{flex:0 0 auto}
  .pgx{flex:1;min-width:0} .pgx p{margin:6px 0 10px;font-size:14.5px;line-height:1.4} .pgx small{color:var(--muted)} .pgx .row{gap:8px}
  .pgx i{display:block;height:4px;border-radius:4px;background:#e5edff;margin-top:6px} .pgx u{display:block;height:100%;border-radius:4px;background:var(--brand)}
  @media(max-width:560px){#pgtour{right:12px;left:12px;width:auto;max-width:none;padding:10px 12px} #pgtour>img{width:58px}}
  .pgq h3{margin:12px 0 0;font-size:13px;color:var(--muted)}
  .pgq{display:grid;gap:8px} .pgq button{text-align:left;padding:12px 14px}
  .pgs{margin:0 0 16px;padding-left:22px;font-size:14.5px;line-height:1.5} .pgs li{margin-bottom:8px}
  .botfab:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 14px 32px -8px rgba(47,75,255,.7)}
  .botpanel{position:fixed;right:18px;bottom:100px;z-index:71;width:360px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 120px);background:var(--panel);border:1px solid var(--border);border-radius:16px;box-shadow:0 20px 50px -12px rgba(10,15,25,.4);display:none;flex-direction:column;overflow:hidden}
  .botpanel.open{display:flex}
  .bothead{padding:12px 14px;background:var(--brand);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:space-between}
  .botbody{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
  .botmsg{max-width:85%;padding:9px 12px;border-radius:12px;font-size:13.5px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word}
  .botmsg.u{align-self:flex-end;background:var(--brand);color:#fff;border-bottom-right-radius:3px}
  .botmsg.a{align-self:flex-start;background:var(--panel-2);color:var(--text);border-bottom-left-radius:3px}
  .botchips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 6px}
  .botchip{font-size:12px;padding:5px 10px;border:1px solid var(--border);border-radius:999px;background:var(--panel-2);cursor:pointer;color:var(--text)}
  .botfoot{display:flex;gap:8px;padding:10px;border-top:1px solid var(--border)}
  .botfoot input{flex:1}
  details.help{background:var(--panel);border:1px solid var(--border);border-radius:10px;margin-bottom:16px;overflow:hidden}
  details.help summary{cursor:pointer;padding:10px 14px;font-weight:600;font-size:13px;color:var(--brand);list-style:none;user-select:none}
  details.help summary::-webkit-details-marker{display:none}
  details.help summary::before{content:"\\25B8  "}
  details.help[open] summary::before{content:"\\25BE  "}
  details.help .help-body{padding:2px 14px 14px;font-size:13px;color:var(--text);line-height:1.6}
  details.help .help-body ol,details.help .help-body ul{margin:6px 0;padding-left:20px}
  details.help .help-body li{margin:3px 0}
  details.help .help-body b{color:var(--text)}
  /* Bara mobilă + drawer (ascunse pe desktop) */
  .mtop{display:none}
  .drawer-bg{display:none}
  @media(max-width:820px){
    #app{grid-template-columns:1fr}
    .mtop{display:flex;align-items:center;gap:12px;position:fixed;top:0;left:0;right:0;height:54px;padding:0 14px;background:var(--panel);border-bottom:1px solid var(--border);z-index:45}
    .mtop img{height:26px;display:block}
    .burger{background:transparent;color:var(--text);padding:6px;border-radius:8px;display:flex;align-items:center;justify-content:center;border:1px solid var(--border)}
    .burger svg{width:22px;height:22px}
    main{padding:70px 14px 24px}
    aside{position:fixed;top:0;left:0;bottom:0;width:258px;transform:translateX(-100%);transition:transform .25s ease;z-index:60;overflow-y:auto;box-shadow:0 0 46px rgba(10,15,25,.28)}
    #app.menu-open aside{transform:translateX(0)}
    .drawer-bg{display:block;position:fixed;inset:0;background:rgba(10,15,25,.45);z-index:55;opacity:0;pointer-events:none;transition:opacity .25s}
    #app.menu-open .drawer-bg{opacity:1;pointer-events:auto}
    .g2{grid-template-columns:1fr}
    main .card{overflow-x:auto}
    .topbar{flex-wrap:wrap;gap:10px}
    .toolbar input{max-width:none !important}
    .modal{max-width:100%}
  }
  @media(max-width:560px){
    .kpis{grid-template-columns:1fr 1fr;gap:10px}
    .kpi{padding:13px 12px} .kpi .n{font-size:23px} .kpi .l{font-size:11.5px}
  }
  @media(max-width:420px){
    main{padding:68px 11px 24px}
  }
</style>
</head>
<body>
<div id="root"></div>
<script>
"use strict";
if("serviceWorker" in navigator){ window.addEventListener("load", function(){ navigator.serviceWorker.register("/sw.js").catch(function(){}); }); }
var API = "";
var token = localStorage.getItem("wms_token") || null;
var me = null;
var view = "dashboard";
var suppressHash = false; // când go() schimbă singur hash-ul, ignorăm evenimentul onhashchange rezultat
var presenceInfo = { count: 0, users: [] }; // persoane online (heartbeat)
var presTimer = null;
var cache = {};

var APP_VERSION = "v177";
try{ console.log("WMS build "+APP_VERSION); }catch(e){}
var el = function(id){ return document.getElementById(id); };
var esc = function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };

function toast(msg, kind){
  var t = document.createElement("div");
  t.className = "toast"; t.style.background = kind==="bad" ? "var(--bad)" : "var(--good)";
  t.textContent = msg; document.body.appendChild(t);
  setTimeout(function(){ t.remove(); }, 2600);
}

function api(method, path, body){
  var opts = { method: method, headers: {} };
  var hadToken = !!token;
  if (token) opts.headers["Authorization"] = "Bearer " + token;
  if (body){ opts.headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(body); }
  var isAuthEndpoint = path.indexOf("/api/auth/login")===0 || path.indexOf("/api/auth/qr")===0;
  return fetch(API + path, opts).then(function(r){
    // „Sesiune expirată" doar dacă aveam un token (sesiune reală) și NU e endpoint de logare.
    // Un 401 de la logare = credențiale greșite → lăsăm mesajul serverului („Credențiale invalide").
    if (r.status === 401 && hadToken && !isAuthEndpoint){ logout(); throw new Error("Sesiune expirată"); }
    var ct = r.headers.get("Content-Type") || "";
    if (ct.indexOf("application/json") < 0) return r;
    return r.json().then(function(d){ if(!r.ok) throw new Error(d.error||("HTTP "+r.status)); if(method!=="GET") pgApi(method+" "+path); return d; });
  });
}

function can(min){ var o={viewer:1,user_zebra:2,operator:2,gestionar_sef:3,admin:4}; return me && o[me.role] >= o[min]; }
// etichetă prietenoasă pentru rol
function roleLabel(r){ var m={admin:"Admin",gestionar_sef:"Gestionar șef",user_zebra:"User Zebra",operator:"Operator",viewer:"Viewer",client:"Client"}; return m[r]||r; }

/* ---------------- Auth ---------------- */
function logout(){ token=null; me=null; localStorage.removeItem("wms_token"); if(presTimer){ clearInterval(presTimer); presTimer=null; } presenceInfo={count:0,users:[]}; var bp=document.getElementById("botpanel"); if(bp) bp.remove(); var bf=document.querySelector(".pgfab"); if(bf) bf.remove(); pgStop(); renderLanding(); }

// După autentificare: portal pentru clienți, aplicația de operare pentru staff
function enterApp(){
  if(me && (me.kind==="client" || me.role==="client")) renderPortal();
  else { renderApp(); if(!handleHash()) go("dashboard"); startPresence(); }
}

window.renderLogin = function(err){
  document.getElementById("root").innerHTML =
    '<div id="login">'
    + '<div class="login-hero"><div class="login-hero-inner">'
    + '<div style="color:#fff;font-size:28px;font-weight:800;letter-spacing:.03em">WSD <span style="font-weight:600;opacity:.85">LOGISTICS</span></div>'
    + '<h1>Depozitare & transport marfă<br>pentru afacerea ta</h1>'
    + '<p>Îți gestionăm și transportăm marfa în siguranță, iar tu vezi stocul online, în timp real.</p>'
    + '<ul class="login-feats">'
    + '<li><span class="ic">📦</span> Depozitare pe paleți, cu locații dedicate</li>'
    + '<li><span class="ic">🔎</span> Vizibilitate în timp real asupra stocului tău</li>'
    + '<li><span class="ic">🚚</span> Recepție, expediere și transport marfă</li>'
    + '</ul></div></div>'
    + '<div class="login-form"><form class="card" onsubmit="return doLogin(event)">'
    + '<img src="/assets/logo.png" alt="WSD Logistics" style="height:52px;margin-bottom:14px">'
    + '<div class="muted" style="margin-bottom:20px">Autentificare în cont</div>'
    + '<div class="field"><label>Email</label><input id="li_email" type="email" autofocus required>'+fhint("Emailul contului tău (ex: nume@wsd.ro).")+'</div>'
    + '<div class="field"><label>Parolă</label><input id="li_pass" type="password" required>'+fhint("Parola contului; nu o partaja cu nimeni.")+'</div>'
    + (err?'<div class="pill bad" style="margin-bottom:12px">'+esc(err)+'</div>':'')
    + '<button style="width:100%" type="submit">Intră în cont</button>'
    + '<div class="center" style="margin-top:14px;font-size:12.5px"><a href="#" onclick="renderLanding();return false">← Înapoi la site</a></div>'
    + '<div class="center muted" style="margin-top:10px;font-size:11px">versiune '+APP_VERSION+'</div>'
    + '</form></div></div>';
};
window.doLogin = function(e){
  e.preventDefault();
  api("POST","/api/auth/login",{ email: el("li_email").value, password: el("li_pass").value })
    .then(function(d){ token=d.token; me=d.user; localStorage.setItem("wms_token",token); enterApp(); })
    .catch(function(err){ renderLogin(err.message); });
  return false;
};

/* ---------------- Site de prezentare (public, multi-pagină) ---------------- */
function svgIcon(n){
  var p={
    home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    about:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h6"/>',
    services:'<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    contact:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    login:'<circle cx="12" cy="8" r="4"/><path d="M4 20.5a8 8 0 0 1 16 0"/>',
    shield:'<path d="M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h6a4 4 0 0 0 0-8H10a4 4 0 0 1 0-8h6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check:'<path d="M20 6 9 17l-5-5"/>',
    lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    chart:'<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 15v-3M12 15V8M16 15v-5"/>',
    headset:'<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M20 19v1a2 2 0 0 1-2 2h-3"/>',
    factory:'<path d="M3 20.5V11l5 3.5V11l5 3.5V11l5 3.5v6"/><path d="M3 20.5h18M6 20.5v-3M18 8.5V6M18 6h3"/>',
    cart:'<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.2 11.2a1 1 0 0 0 1 .8h8.2a1 1 0 0 0 1-.8L20 7H6"/>',
    boxes:'<rect x="3" y="9" width="8" height="8" rx="1"/><rect x="13" y="9" width="8" height="8" rx="1"/><path d="M5 9V6h6v3M15 9V6h4v3"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    phone:'<path d="M4 5c0 8.3 6.7 15 15 15v-3.5l-4-1.5-2 2a12 12 0 0 1-5-5l2-2L8.5 5H4Z"/>',
    pin:'<path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    facebook:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M15 8h-2a2 2 0 0 0-2 2v8M9 13h5"/>',
    instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1"/>',
    linkedin:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 17v-7"/>',
    truck:'<rect x="1.5" y="6.5" width="13" height="9" rx="1"/><path d="M14.5 9.5h3l2.5 3v3h-5.5"/><circle cx="6" cy="17.5" r="1.7"/><circle cx="16.5" cy="17.5" r="1.7"/>',
    receive:'<path d="M12 3v9M12 12l3.5-3.5M12 12 8.5 8.5"/><path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    ship:'<path d="M12 12V3M12 3l3.5 3.5M12 3 8.5 6.5"/><path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    tag:'<path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.3"/>',
    puzzle:'<path d="M10 4.5a2 2 0 0 1 4 0c0 .9.6 1.5 1.5 1.5H17a1 1 0 0 1 1 1v1.5c0 .9.6 1.5 1.5 1.5a2 2 0 0 1 0 4c-.9 0-1.5.6-1.5 1.5V17a1 1 0 0 1-1 1h-1.5c-.9 0-1.5.6-1.5 1.5a2 2 0 0 1-4 0c0-.9-.6-1.5-1.5-1.5H7a1 1 0 0 1-1-1v-1.5c0-.9-.6-1.5-1.5-1.5a2 2 0 0 1 0-4c.9 0 1.5-.6 1.5-1.5V7a1 1 0 0 1 1-1h1.5c.9 0 1.5-.6 1.5-1.5Z"/>',
    handshake:'<path d="m11 17-2.5 2.5a1.8 1.8 0 0 1-2.5-2.5L10 13"/><path d="M13 7l2-2a1.8 1.8 0 0 1 2.5 2.5L14 11l-2 2a1.8 1.8 0 0 1-2.5-2.5L11 9"/><path d="M3 13l2 2M19 11l2-2"/>',
    monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    users:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 6a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.7"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'
  }[n]||'';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
}
function siteHeader(active){
  var items=[["home","Acasă","home"],["about","Despre noi","about"],["services","Servicii","services"],["contact","Contact","contact"]];
  var nav=items.map(function(it){ return '<a class="fitem'+(active===it[0]?' active':'')+'" onclick="siteGo(\\''+it[0]+'\\');return false"><span class="fic">'+svgIcon(it[2])+'</span><span class="flbl">'+esc(it[1])+'</span></a>'; }).join('');
  return '<div class="fnav-wrap"><div class="fnav-band"><nav class="fnav">'
    +'<div class="fnav-logo" onclick="siteGo(\\'home\\')"><img src="/assets/logo.png" alt="WSD Logistics"></div>'
    + nav
    +'<a class="fitem" onclick="renderLogin();return false"><span class="fic">'+svgIcon("login")+'</span><span class="flbl">Autentificare</span></a>'
    +'</nav></div></div>';
}
/* Conținut editabil al site-ului de prezentare (din Setări). */
var SITE = {};
function sv(key, def){ var v=SITE&&SITE[key]; return (v!==undefined && v!==null && v!=="") ? v : def; }
function loadSiteContent(){
  return api("GET","/api/site-content").then(function(d){ SITE=d.content||{}; }).catch(function(){ SITE={}; });
}
function siteStats(){
  return statItem(sv("stat1_value","12.000"), sv("stat1_unit","m²"), sv("stat1_label","Spațiu de depozitare"))
    + statItem(sv("stat2_value","8.500"), sv("stat2_unit","+ paleți"), sv("stat2_label","Gestionați lunar"))
    + statItem(sv("stat3_value","300"), sv("stat3_unit","+ livrări"), sv("stat3_label","Expediate lunar"))
    + statItem(sv("stat4_value","99,2"), sv("stat4_unit","%"), sv("stat4_label","Comenzi la timp"));
}
function siteFooter(){
  var lnk=function(p,t){ return '<a onclick="siteGo(\\''+p+'\\')">'+esc(t)+'</a>'; };
  var soc=function(ic){ return '<a href="#" onclick="return false" title="'+ic+'">'+svgIcon(ic)+'</a>'; };
  return '<footer class="sfooter">'
    +'<div class="sfooter-grid">'
    +'<div><img src="/assets/logo.png" alt="WSD Logistics">'
      +'<p class="fdesc">'+esc(sv("footer_desc","Depozitare securizată și transport marfă pentru afacerea ta. Tu vinzi — de restul ne ocupăm noi."))+'</p>'
      +'<div class="sfoot-social">'+soc("facebook")+soc("instagram")+soc("linkedin")+'</div></div>'
    +'<div><h4>Navigare</h4>'+lnk("home","Acasă")+lnk("about","Despre noi")+lnk("services","Servicii")+lnk("contact","Contact")+'</div>'
    +'<div><h4>Servicii</h4>'+lnk("services","Depozitare pe paleți")+lnk("services","Transport marfă")+lnk("services","Recepție & expediere")+'<a onclick="renderLogin()">Portal client</a></div>'
    +'<div><h4>Contact</h4><div class="sfoot-contact">'
      +'<a href="mailto:'+esc(sv("contact_email","contact@depozit.ro"))+'">'+esc(sv("contact_email","contact@depozit.ro"))+'</a>'
      +'<a href="tel:'+esc(sv("contact_phone","0700 000 000").replace(/\\s/g,""))+'">'+esc(sv("contact_phone","0700 000 000"))+'</a>'
      +'<div style="padding:5px 0">'+esc(sv("contact_address","Adresă de completat"))+'</div>'
      +'<div style="padding:5px 0">'+esc(sv("contact_program","Luni–Vineri, 09:00–18:00"))+'</div>'
    +'</div></div>'
    +'</div>'
    +'<div class="sfoot-bottom"><span>© '+new Date().getFullYear()+' WSD Logistics — Depozitare & Transport Marfă. Toate drepturile rezervate.</span><a onclick="renderLogin()">Autentificare client</a></div>'
    +'</footer>';
}
function sitePage(active, content){
  document.getElementById("root").innerHTML='<div style="max-width:1080px;margin:0 auto;padding:0 20px">'+siteHeader(active)+content+siteFooter()+'</div>';
  window.scrollTo(0,0);
}
window.siteGo = function(p){ if(p==="about") renderAbout(); else if(p==="services") renderServices(); else if(p==="contact") renderContact(); else renderLanding(); };
function valueCard(ic,t,d){ return '<div class="card" style="padding:20px"><div style="font-size:26px">'+ic+'</div><h3 style="margin:8px 0 5px;font-size:15px">'+esc(t)+'</h3><div class="muted" style="font-size:13px;line-height:1.5">'+esc(d)+'</div></div>'; }
function trustItem(ic,t,s){ return '<div class="card trust"><div class="ti">'+svgIcon(ic)+'</div><div><b>'+esc(t)+'</b><small>'+esc(s)+'</small></div></div>'; }

window.renderAbout = function(){
  sitePage("about",
    '<section class="site-hero" style="padding:56px 30px"><span class="eyebrow" style="background:rgba(255,255,255,.16);color:#fff">Despre noi</span><h1 style="font-size:36px;margin:0">Despre WSD Logistics</h1><p style="max-width:680px;margin:14px auto 0">Partenerul tău de încredere în depozitare și transport marfă.</p></section>'
    + '<section style="padding:40px 0 26px"><div class="grid" style="grid-template-columns:1.15fr 1fr;gap:30px;align-items:center">'
    + '<div><span class="eyebrow">Cine suntem</span><h2 style="font-size:26px;margin:0 0 14px">Un partener logistic complet</h2>'
    + '<p class="muted" style="line-height:1.75;font-size:15px">WSD Logistics este un partener de <b>depozitare și transport marfă</b> pentru companiile care vor să-și externalizeze logistica fără compromisuri. Preluăm marfa, o depozităm în siguranță pe paleți în locații dedicate și o livrăm la destinație — rapid și corect.</p>'
    + '<p class="muted" style="line-height:1.75;font-size:15px">Combinăm un depozit bine organizat cu servicii de transport și cu tehnologie modernă: fiecare client are acces la un <b>portal online</b> unde vede în timp real ce stoc are, pe ce locații și ce mișcări s-au făcut cu marfa lui.</p>'
    + '<p class="muted" style="line-height:1.75;font-size:15px">Fie că ai nevoie de spațiu de depozitare pe termen scurt sau de un partener logistic permanent, ne adaptăm nevoilor afacerii tale — de la câțiva paleți până la operațiuni complexe.</p></div>'
    + '<figure style="margin:0;border-radius:14px;overflow:hidden;box-shadow:var(--shadow)"><img src="/assets/site-1.png" style="width:100%;display:block" alt="Depozit WSD Logistics" loading="lazy"></figure>'
    + '</div></section>'
    // bandă statistici
    + '<section style="padding:6px 0"><div class="stat-strip">'
    + siteStats()
    + '</div><p class="muted center" style="font-size:11.5px;margin:8px 0 0">* cifre orientative — se înlocuiesc cu datele reale WSD Logistics</p></section>'
    + '<section class="card" style="padding:32px;margin:26px 0;text-align:center"><span class="eyebrow">Misiunea noastră</span><h2 style="font-size:22px;margin:0 0 10px">De ce facem asta</h2><p class="muted" style="max-width:720px;margin:0 auto;line-height:1.7;font-size:15.5px">Îți simplificăm logistica: tu te concentrezi pe vânzări și pe clienții tăi, noi ne ocupăm de depozitare, manipulare și transport — cu <b>transparență totală</b> și marfa mereu sub control.</p></section>'
    + '<section style="padding:26px 0;text-align:center"><span class="eyebrow">Valori</span><h2 style="font-size:24px;margin:0 0 24px">Valorile noastre</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));text-align:left">'
    + whoCard("shield","Siguranță","Spații securizate și marfă gestionată cu grijă, de la recepție la livrare.")
    + whoCard("eye","Transparență","Acces online la stocul tău — vezi oricând ce ai și unde.")
    + whoCard("clock","Punctualitate","Recepții, expedieri și transport la timp, de fiecare dată.")
    + whoCard("handshake","Flexibilitate","Soluții adaptate volumului și ritmului afacerii tale.")
    + whoCard("monitor","Tehnologie","Sistem WMS modern, coduri de bare și trasabilitate completă.")
    + whoCard("boxes","Grijă pentru marfă","Manipulare corectă și organizare riguroasă pe paleți.")
    + '</div></section>'
    + '<section class="card" style="padding:32px;margin:20px 0;text-align:center"><h2 style="font-size:22px;margin:0 0 8px">Hai să lucrăm împreună</h2><p class="muted" style="margin:0 0 16px">Spune-ne ce marfă ai și îți facem o ofertă adaptată.</p><button onclick="siteGo(\\'contact\\')" style="padding:12px 26px">Cere o ofertă</button></section>');
};
window.renderServices = function(){
  var svc=[
    ["boxes","Depozitare pe paleți","Spațiu securizat cu locații dedicate pe rafturi și zone. Fiecare palet e etichetat și urmărit individual, cu evidență exactă a cantităților."],
    ["receive","Recepție marfă","Preluăm și verificăm marfa la sosire, o înregistrăm în sistem și o depozităm rapid pe locații — cu confirmare pe cantități."],
    ["ship","Expediere & picking","Pregătim comenzile tale (picking de pe paleți), le verificăm și le expediem corect și la timp."],
    ["truck","Transport marfă","Livrăm marfa la destinație cu flotă proprie/parteneri — de la ultimul kilometru până la transport pe distanțe lungi."],
    ["eye","Portal client","Cont online unde vezi în timp real stocul tău, pe ce locații se află și fiecare mișcare a mărfii."],
    ["chart","Rapoarte & inventar","Stocuri, mișcări, produse sub prag și export — control complet asupra mărfii tale."],
    ["tag","Coduri de bare & trasabilitate","Identificare rapidă prin scanare (EAN/QR) și istoric complet: cine, ce, când."],
    ["puzzle","Soluții personalizate","Ne adaptăm fluxul la nevoile tale — de la câțiva paleți la operațiuni complexe."]
  ].map(function(s){ return whoCard(s[0],s[1],s[2]); }).join("");
  var proc=[
    ["1","Recepție","Primim și verificăm marfa ta."],
    ["2","Depozitare","O așezăm pe paleți, în locații dedicate."],
    ["3","Management stoc","O urmărim în timp real în sistem."],
    ["4","Picking & expediere","Pregătim comenzile la cerere."],
    ["5","Transport & livrare","Ducem marfa la destinație."]
  ].map(function(p){ return '<div class="card lcard" style="padding:18px;text-align:center"><div class="pill" style="background:var(--brand);color:#fff;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;font-weight:700">'+p[0]+'</div><h4 style="margin:10px 0 5px;font-size:14px">'+esc(p[1])+'</h4><div class="muted" style="font-size:12.5px;line-height:1.5">'+esc(p[2])+'</div></div>'; }).join("");
  var ind=[["cart","E-commerce & retail"],["boxes","Distribuitori & angro"],["factory","Producători"],["globe","Importatori & exportatori"],["tag","FMCG & bunuri de consum"]]
    .map(function(x){ return '<div class="card lcard" style="padding:16px;display:flex;align-items:center;gap:12px"><span class="icircle" style="width:40px;height:40px">'+svgIcon(x[0])+'</span><b style="font-size:14px">'+esc(x[1])+'</b></div>'; }).join("");
  sitePage("services",
    '<section class="site-hero" style="padding:56px 30px"><span class="eyebrow" style="background:rgba(255,255,255,.16);color:#fff">Servicii</span><h1 style="font-size:36px;margin:0">Serviciile noastre</h1><p style="max-width:680px;margin:14px auto 0">Depozitare, transport marfă și vizibilitate online — logistica ta, completă.</p></section>'
    + '<section style="padding:40px 0 30px;text-align:center"><span class="eyebrow">Ce oferim</span><h2 style="font-size:24px;margin:0 0 24px">Servicii complete de logistică</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));text-align:left">'+svc+'</div></section>'
    + '<section style="padding:14px 0 8px;text-align:center"><span class="eyebrow">Proces</span><h2 style="font-size:24px;margin:0 0 24px">Cum funcționează procesul</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));text-align:left">'+proc+'</div></section>'
    + '<section style="padding:30px 0;text-align:center"><span class="eyebrow">Clienți</span><h2 style="font-size:24px;margin:0 0 22px">Pentru cine lucrăm</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));text-align:left">'+ind+'</div></section>'
    + '<section class="card" style="padding:32px;margin:16px 0;text-align:center"><h2 style="font-size:22px;margin:0 0 8px">Pregătit să externalizezi logistica?</h2><p class="muted" style="margin:0 0 16px">Îți facem o ofertă adaptată nevoilor tale.</p><button onclick="siteGo(\\'contact\\')" style="padding:12px 26px">Cere o ofertă</button></section>');
};
window.renderContact = function(){
  var crow=function(ic,label,val){ return '<div style="display:flex;align-items:center;gap:13px"><span class="icircle" style="width:42px;height:42px;flex:0 0 auto">'+svgIcon(ic)+'</span><div><div class="muted" style="font-size:11.5px;text-transform:uppercase;letter-spacing:.04em">'+esc(label)+'</div><div style="font-size:14.5px;font-weight:600">'+val+'</div></div></div>'; };
  sitePage("contact",
    '<section class="site-hero" style="padding:52px 30px"><span class="eyebrow" style="background:rgba(255,255,255,.16);color:#fff">Contact</span><h1 style="font-size:34px;margin:0">Hai să vorbim</h1><p style="max-width:640px;margin:12px auto 0">Scrie-ne și îți facem o ofertă de depozitare adaptată mărfii tale.</p></section>'
    + '<section style="padding:38px 0"><div class="grid" style="grid-template-columns:1fr 1.1fr;gap:26px">'
    + '<div class="card" style="padding:26px"><span class="eyebrow">Date de contact</span><h2 style="font-size:18px;margin:6px 0 20px">Ne găsești aici</h2><div style="display:grid;gap:18px">'
    + crow("contact","Email",'<a href="mailto:'+esc(sv("contact_email","contact@depozit.ro"))+'" style="color:inherit;text-decoration:none">'+esc(sv("contact_email","contact@depozit.ro"))+'</a>')
    + crow("phone","Telefon",'<a href="tel:'+esc(sv("contact_phone","0700 000 000").replace(/\\s/g,""))+'" style="color:inherit;text-decoration:none">'+esc(sv("contact_phone","0700 000 000"))+'</a>')
    + crow("pin","Adresă",esc(sv("contact_address","Adresă depozit (de completat)")))
    + crow("clock","Program",esc(sv("contact_program","Luni–Vineri, 08:00–18:00")))
    + '</div><div class="sfoot-social" style="margin-top:24px"><a href="#" onclick="return false">'+svgIcon("facebook")+'</a><a href="#" onclick="return false">'+svgIcon("instagram")+'</a><a href="#" onclick="return false">'+svgIcon("linkedin")+'</a></div></div>'
    + '<form class="card" style="padding:26px" onsubmit="return sendContact(event)"><span class="eyebrow">Formular</span><h2 style="font-size:18px;margin:6px 0 18px">Trimite-ne un mesaj</h2>'
    + field("Nume","ct_name","")+field("Email","ct_email","","","email")
    + '<div class="field"><label>Mesaj</label><textarea id="ct_msg" rows="4" placeholder="Spune-ne ce marfă ai și de ce ai nevoie..."></textarea></div>'
    + '<button type="submit" style="width:100%">Trimite mesajul</button></form>'
    + '</div></section>');
};
window.sendContact = function(e){
  e.preventDefault();
  var n=el("ct_name").value, em=el("ct_email").value, msg=el("ct_msg").value;
  var subject=encodeURIComponent("Cerere depozitare - "+n);
  var body=encodeURIComponent("Nume: "+n+"\\nEmail: "+em+"\\n\\n"+msg);
  window.location.href="mailto:contact@depozit.ro?subject="+subject+"&body="+body;
  return false;
};

window.renderLanding = function(){
  var svc = [
    ["📦","Depozitare pe paleți","Spațiu securizat, cu locații dedicate și evidență exactă pentru fiecare palet."],
    ["🚚","Transport marfă","Livrăm marfa la destinație — de la ultimul kilometru la distanțe lungi."],
    ["🔄","Recepție & expediere","Preluăm, depozităm și pregătim comenzile tale rapid și corect."],
    ["🔎","Portal online","Vezi în timp real, oricând, fiecare produs pe care îl ai la noi."]
  ].map(function(s){
    return '<div class="card lcard" style="padding:22px"><div style="font-size:30px">'+s[0]+'</div><h3 style="margin:10px 0 6px;font-size:16px">'+s[1]+'</h3><div class="muted" style="font-size:13.5px;line-height:1.5">'+s[2]+'</div></div>';
  }).join("");
  document.getElementById("root").innerHTML =
    '<div style="max-width:1080px;margin:0 auto;padding:0 20px">'
    + siteHeader("home")
    // hero (cu poză de fundal)
    + '<section class="site-hero">'
    + '<h1 style="font-size:40px;line-height:1.15;margin:0 0 14px;letter-spacing:-.02em">'+(SITE.hero_title?esc(SITE.hero_title):'Depozitare & transport marfă<br>pentru afacerea ta')+'</h1>'
    + '<p style="font-size:17px;max-width:640px;margin:0 auto 22px;line-height:1.6">'+esc(sv("hero_subtitle","WSD Logistics îți gestionează și transportă marfa în siguranță, iar tu vezi stocul online, în timp real. Tu vinzi — de restul ne ocupăm noi."))+'</p>'
    + '<div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap;margin-bottom:22px"><span class="pill" style="background:rgba(255,255,255,.16);color:#fff">✓ Vizibilitate 24/7</span><span class="pill" style="background:rgba(255,255,255,.16);color:#fff">✓ Trasabilitate completă</span><span class="pill" style="background:rgba(255,255,255,.16);color:#fff">✓ Fără investiție în spațiu</span></div>'
    + '<div class="row" style="justify-content:center"><button onclick="renderLogin()" style="padding:12px 22px">Autentificare client</button><button class="ghost" style="padding:12px 22px;color:#fff;border-color:rgba(255,255,255,.55)" onclick="siteGo(\\'contact\\')">Cere o ofertă</button></div>'
    + '</section>'
    // bandă statistici
    + '<section style="padding:6px 0 0"><div class="stat-strip">'
    + siteStats()
    + '</div><p class="muted center" style="font-size:11.5px;margin:8px 0 0">* cifre orientative — se înlocuiesc cu datele reale WSD Logistics</p></section>'
    // trust icons sub hero
    + '<section style="padding:14px 0 0"><div class="trustbar">'
    + trustItem("shield","Marfă în siguranță","Depozit securizat")
    + trustItem("eye","Vizibilitate 24/7","Stoc online, în timp real")
    + trustItem("route","Trasabilitate completă","Fiecare mișcare, urmărită")
    + trustItem("clock","Livrare la timp","Transport rapid și corect")
    + '</div></section>'
    // servicii
    + '<section style="padding:40px 0 34px;text-align:center"><span class="eyebrow">Servicii</span><h2 style="font-size:24px;margin:0 0 8px">Serviciile noastre</h2><p class="muted center" style="margin:0 auto 24px;max-width:560px">Tot ce-ți trebuie ca să-ți externalizezi logistica, într-un singur loc.</p>'
    + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));text-align:left">'+svc+'</div></section>'
    // pentru cine
    + '<section style="padding:16px 0 34px;text-align:center"><span class="eyebrow">Clienți</span><h2 style="font-size:24px;margin:0 0 8px">Pentru cine este WSD Logistics</h2><p class="muted center" style="margin:0 auto 24px;max-width:580px">Lucrăm cu companii care au nevoie de depozitare sigură și transport rapid, din diverse industrii.</p>'
    + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));text-align:left">'
    + whoCard("cart","E-commerce & retail","Externalizează stocarea și livrarea comenzilor. Ne ocupăm de recepție, picking și expediere pentru fiecare comandă.")
    + whoCard("boxes","Distribuitori & angro","Depozităm stocuri mari pe paleți și coordonăm livrările către rețeaua ta de clienți, cu vizibilitate completă.")
    + whoCard("globe","Importatori & exportatori","Preluăm marfa din vamă sau port, o depozităm în siguranță și o pregătim pentru distribuție sau export.")
    + whoCard("factory","Producători","Stocăm produsul finit și materiile prime, eliberând spațiu în fabrică pentru producție.")
    + '</div></section>'
    // cum functioneaza
    + '<section style="padding:34px 0;text-align:center"><span class="eyebrow">Cum lucrăm</span><h2 style="font-size:24px;margin:0 0 24px">Cum funcționează</h2>'
    + '<div style="text-align:left">'
    + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">'
    + step(1,"Ne trimiți marfa","O recepționăm și o depozităm pe locații dedicate.")
    + step(2,"O vezi online","Primești un cont și vezi fiecare produs, în timp real.")
    + step(3,"Pregătim comenzile","Facem picking-ul și verificăm marfa la cerere.")
    + step(4,"Transportăm & livrăm","Ducem marfa la destinație, rapid și în siguranță.")
    + '</div></div></section>'
    // de ce WSD (checklist)
    + '<section style="padding:20px 0 34px"><div style="text-align:center"><span class="eyebrow">Avantaje</span><h2 style="font-size:24px;margin:0 0 8px">De ce să alegi WSD Logistics</h2><p class="muted" style="margin:0 auto 26px;max-width:560px">Siguranță, transparență și profesionalism la fiecare pas.</p></div>'
    + '<div class="card" style="padding:26px 28px"><div class="checkwrap">'
    + checkItem("Marfă asigurată","Stocul tău este acoperit printr-o poliță de asigurare pe toată perioada depozitării.")
    + checkItem("Contract clar, fără costuri ascunse","Tarife transparente, stabilite de la început — fără surprize la factură.")
    + checkItem("Depozit securizat 24/7","Acces controlat, supraveghere video și pază permanentă.")
    + checkItem("Raportare & acces online","Vezi stocul, comenzile și livrările în timp real, din portalul de client.")
    + checkItem("Echipă cu experiență","Oameni specializați în depozitare și transport marfă, dedicați afacerii tale.")
    + checkItem("Flexibilitate contractuală","Mărim sau reducem spațiul de depozitare după sezonalitatea afacerii tale.")
    + '</div></div></section>'
    // galerie
    + '<section style="padding:20px 0"><div style="text-align:center"><span class="eyebrow">Galerie</span><h2 style="font-size:24px;margin:0 0 22px">Depozitul nostru</h2></div>'
    + '<div class="gallery">'
    + '<figure><img src="/assets/login-bg.png" alt="Culoar depozit" loading="lazy"><figcaption>Rafturi & culoare</figcaption></figure>'
    + '<figure><img src="/assets/site-1.png" alt="Marfă pe paleți" loading="lazy"><figcaption>Marfă pe paleți</figcaption></figure>'
    + '<figure><img src="/assets/site-2.png" alt="Recepție marfă" loading="lazy"><figcaption>Recepție & expediere</figcaption></figure>'
    + '</div></section>'
    // testimoniale
    + '<section style="padding:38px 0 30px;text-align:center"><span class="eyebrow">Testimoniale</span><h2 style="font-size:24px;margin:0 0 8px">Ce spun clienții noștri</h2><p class="muted center" style="margin:0 auto 24px;max-width:560px;font-size:12.5px">Exemple — de înlocuit cu recenzii reale ale clienților WSD Logistics înainte de lansare.</p>'
    + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));text-align:left">'
    + testimonial("De când lucrăm cu WSD Logistics nu ne mai facem griji pentru stoc — vedem totul în timp real din portal, iar livrările ajung mereu la timp.","Manager E-commerce")
    + testimonial("Am redus semnificativ timpul de procesare a comenzilor de când am externalizat depozitarea. Comunicarea este rapidă și profesionistă.","Director Distribuție")
    + testimonial("Ne-am mutat marfa la WSD fără nicio pauză în activitate. Echipa a fost implicată și organizată încă din prima zi.","Antreprenor")
    + '</div></section>'
    // FAQ
    + '<section style="padding:20px 0 36px"><div style="text-align:center"><span class="eyebrow">FAQ</span><h2 style="font-size:24px;margin:0 0 24px">Întrebări frecvente</h2></div><div class="faq">'
    + faqItem("Ce tip de marfă puteți depozita?","Depozităm marfă paletizată din majoritatea industriilor — retail, e-commerce, distribuție și producție. Pentru mărfuri cu cerințe speciale (refrigerare, produse periculoase etc.) contactează-ne pentru a verifica disponibilitatea.")
    + faqItem("Cum văd stocul meu în timp real?","Primești acces la portalul online de client, unde urmărești stocul, comenzile și livrările 24/7, de pe orice dispozitiv.")
    + faqItem("Care este durata minimă de contractare?","Ne adaptăm nevoilor tale — oferim atât contracte pe termen lung, cât și soluții flexibile, pe termen scurt sau sezoniere.")
    + faqItem("Este marfa mea asigurată în depozit?","Da, marfa depozitată este acoperită printr-o poliță de asigurare pe toată durata contractului.")
    + faqItem("Cum încep colaborarea cu WSD Logistics?","Completezi formularul de ofertă, te contactăm pentru detalii despre volumul și tipul mărfii, apoi stabilim împreună condițiile contractuale și data de start.")
    + '</div></section>'
    // contact
    + '<section class="card" style="padding:34px;margin:30px 0;text-align:center">'
    + '<h2 style="font-size:24px;margin:0 0 10px">Externalizează-ți logistica cu WSD Logistics</h2>'
    + '<p class="muted" style="margin:0 0 18px;max-width:560px;margin-left:auto;margin-right:auto">Depozitare, management de stoc și transport marfă — cu marfa ta mereu sub control. Scrie-ne și îți facem o ofertă adaptată.</p>'
    + '<button onclick="siteGo(\\'contact\\')" style="padding:12px 28px">Cere o ofertă</button></section>'
    + siteFooter()
    + '</div>';
};
function step(n,t,d){
  return '<div class="card lcard" style="padding:20px"><div class="pill" style="background:var(--brand);color:#fff;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;font-size:14px">'+n+'</div><h3 style="margin:10px 0 6px;font-size:15px">'+esc(t)+'</h3><div class="muted" style="font-size:13px;line-height:1.5">'+esc(d)+'</div></div>';
}
function statItem(num,suf,lbl){ return '<div class="stat-item"><div class="stat-num">'+esc(num)+(suf?'<span> '+esc(suf)+'</span>':'')+'</div><div class="stat-lbl">'+esc(lbl)+'</div></div>'; }
function whoCard(ic,t,d){ return '<div class="card lcard" style="padding:22px"><div class="icircle">'+svgIcon(ic)+'</div><h3 style="margin:14px 0 6px;font-size:15.5px">'+esc(t)+'</h3><div class="muted" style="font-size:13.5px;line-height:1.55">'+esc(d)+'</div></div>'; }
function checkItem(t,d){ return '<div class="checkitem"><span class="ci">'+svgIcon("check")+'</span><div><b>'+esc(t)+'</b><small>'+esc(d)+'</small></div></div>'; }
function testimonial(q,role){ return '<div class="card lcard tcard" style="padding:22px"><div class="tquote">&#8220;</div><div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div><p style="font-size:13.8px;line-height:1.6;font-style:italic;margin:0;color:#374151">'+esc(q)+'</p><div style="margin-top:auto;padding-top:8px"><b style="font-size:13.5px">'+esc(role)+'</b><div class="muted" style="font-size:11.5px;font-style:italic">client exemplu</div></div></div>'; }
function faqItem(q,a){ return '<div class="faq-item"><div class="faq-q" onclick="this.parentNode.classList.toggle(\\'open\\')"><span>'+esc(q)+'</span><span class="fqi">'+svgIcon("plus")+'</span></div><div class="faq-a"><div>'+esc(a)+'</div></div></div>'; }

/* ---------------- Portal client ---------------- */
var pview = "stock";
var portalMe = null;
function portalFirmHtml(){
  var c = portalMe && portalMe.client;
  if(!c) return '<div class="muted" style="font-size:12px">Portal client</div>';
  var lines='';
  if(c.cui) lines+='<div>CUI: '+esc(c.cui)+'</div>';
  if(c.reg_com) lines+='<div>'+esc(c.reg_com)+'</div>';
  if(c.address) lines+='<div>'+esc(c.address)+'</div>';
  if(c.phone) lines+='<div>📞 '+esc(c.phone)+'</div>';
  if(c.email) lines+='<div>✉️ '+esc(c.email)+'</div>';
  return '<div class="card" style="padding:11px 12px;background:var(--panel-2)">'
    +'<div style="font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);margin-bottom:3px">Contul firmei</div>'
    +'<b style="font-size:13.5px;line-height:1.3;display:block">'+esc(c.name)+'</b>'
    +(lines?'<div class="muted" style="font-size:11.5px;line-height:1.55;margin-top:4px">'+lines+'</div>':'')
    +'</div>';
}
window.renderPortal = function(){
  var nav = [["stock","Stocul meu"],["pallets","Recepții (paleți/colete)"],["supply","Aprovizionare"],["orders","Comenzile mele"],["movements","Mișcări"]].map(function(n){
    return '<a class="nav'+(pview===n[0]?' active':'')+'" href="#" onclick="pgo(\\''+n[0]+'\\');return false">'+n[1]+'</a>';
  }).join("");
  document.getElementById("root").innerHTML =
    '<div id="app">'
    + '<div class="mtop"><button class="burger" onclick="toggleMenu()" aria-label="Meniu">'+svgIcon("menu")+'</button><img src="/assets/logo.png" alt="WSD Logistics"></div>'
    + '<div class="drawer-bg" onclick="closeMenu()"></div>'
    + '<aside>'
    + '<div style="padding:10px 12px 8px"><img src="/assets/logo.png" alt="WSD Logistics" style="width:100%;max-width:150px;display:block"></div>'
    + '<div id="pfirm" style="padding:0 12px 12px">'+portalFirmHtml()+'</div>'
    + nav
    + '<div style="flex:1"></div>'
    + '<div class="muted" style="padding:8px 12px;font-size:12px">'+esc(me.name)+'<br><span class="pill mut">client</span> <span class="muted" style="font-size:10px">'+APP_VERSION+'</span></div>'
    + '<button class="ghost sm" onclick="logout()">Ieșire</button>'
    + '</aside><main id="main"></main></div>'
    + '<button class="pgfab lib" aria-label="Paletel, ghidul portalului" title="Ai nevoie de ajutor?" onclick="pgHelp(this)">'+pgFig()+'</button>';
  portalRender(pview);
  if(!portalMe){
    api("GET","/api/portal/me").then(function(d){ portalMe=d; var f=el("pfirm"); if(f) f.innerHTML=portalFirmHtml(); }).catch(function(){});
  }
};
// pgo: schimbă vederea → re-randează shell-ul (care încarcă conținutul). FĂRĂ recursie.
window.pgo = function(v){ pview=v; renderPortal(); };
function portalRender(v){
  if(v==="movements") portalMovements();
  else if(v==="pallets") portalPallets();
  else if(v==="supply") portalSupply();
  else if(v==="orders") portalOrders();
  else portalStock();
}

var pPalAll=false;
function pPalKind(k){
  if(k==="colet") return {ic:"📦", label:"Colet"};
  if(k==="ambalaje") return {ic:"🧴", label:"Palet cu ambalaje"};
  return {ic:"🟫", label:"Palet"};
}
function portalPallets(){
  var tgl='<button class="ghost sm" onclick="pPalToggleAll()">'+(pPalAll?"Ascunde expediate":"Arată și expediate")+'</button>';
  setMain(topbar("Recepțiile mele (paleți/colete)", tgl) + '<div id="ppal">…</div>'); pgShow("pallets");
  api("GET","/api/portal/pallets"+(pPalAll?"?all=1":"")).then(function(d){
    var list=d.pallets||[];
    if(!list.length){ el("ppal").innerHTML='<div class="card muted center" style="padding:18px">Nu ai recepții în depozit.</div>'; return; }
    // sumar pe tip
    var cnt={palet:0,colet:0,ambalaje:0};
    list.forEach(function(p){ var k=(p.kind||"palet"); if(cnt[k]==null) cnt[k]=0; cnt[k]++; });
    var sumar='<div class="kpis" style="margin-bottom:14px">'
      + kpi(cnt.palet||0,"Paleți") + kpi(cnt.colet||0,"Colete") + kpi(cnt.ambalaje||0,"Paleți cu ambalaje")+'</div>';
    el("ppal").innerHTML = sumar + list.map(function(p){
      var ki=pPalKind(p.kind||"palet");
      var items=(p.items||[]).map(function(it){
        var box=(it.boxes||it.per_box)?('<span class="muted"> ('+(it.boxes?esc(it.boxes)+' cutii':'')+(it.boxes&&it.per_box?' × ':'')+(it.per_box?esc(it.per_box)+' buc/cutie':'')+')</span>'):'';
        return '<tr><td><b>'+esc(it.sku)+'</b></td><td>'+esc(it.product_name)+box+'</td><td class="right">'+esc(it.quantity)+' '+esc(it.unit||"")+'</td></tr>';
      }).join("") || '<tr><td colspan=3 class="muted center">Gol</td></tr>';
      // rând cu detaliile de recepție
      var meta=[];
      var dt=p.received_at||p.created_at; if(dt) meta.push('📅 Recepție: '+esc(String(dt).slice(0,10)));
      if(p.aviz) meta.push('📄 Aviz: '+esc(p.aviz));
      if(p.lot) meta.push('🔖 Lot: '+esc(p.lot));
      if(p.colete) meta.push('📦 '+esc(p.colete)+' colete');
      var metaHtml=meta.length?('<div class="muted" style="font-size:12.5px;margin:2px 0 10px">'+meta.join(' · ')+'</div>'):'';
      var statusPill=(p.status==="shipped")?'<span class="pill bad">expediat</span>':'<span class="pill good">în depozit</span>';
      return '<div class="card" style="padding:16px;margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px">'
        +'<div><b style="font-size:15px">'+ki.ic+' '+esc(p.code)+'</b> <span class="pill mut" style="font-size:11px">'+esc(ki.label)+'</span> <span class="muted">'+(p.location_code?('· '+esc(p.location_code)):'· neplasat')+'</span></div>'
        +statusPill+'</div>'
        +metaHtml
        +'<table><thead><tr><th>SKU</th><th>Produs</th><th class="right">Cant.</th></tr></thead><tbody>'+items+'</tbody></table></div>';
    }).join("");
  }).catch(function(e){ el("ppal").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
}
window.pPalToggleAll = function(){ pPalAll=!pPalAll; portalPallets(); };

function portalStock(){
  var exp = '<button class="ghost" onclick="downloadCsv(\\'/api/portal/export\\',\\'stocul-meu.csv\\')">Export CSV</button>';
  setMain(topbar("Stocul meu", exp) + '<div id="pkpi"></div><div id="plowbanner"></div><div class="card" id="pstock" style="margin-top:14px">…</div>'); pgShow("stock");
  api("GET","/api/portal/summary").then(function(d){
    var s=d.summary, low=Number(s.low_stock||0);
    el("pkpi").innerHTML='<div class="kpis">'
      + kpi(s.products,"Produse") + kpi(s.units,"Unități în stoc") + kpi(s.locations,"Locații ocupate")
      + kpi(low,"Sub prag", low>0?"bad":null)
      + '</div>';
    if(low>0){
      el("plowbanner").innerHTML='<div class="card" style="margin-top:12px;padding:11px 16px;border-left:4px solid var(--bad);background:rgba(220,50,50,.06)">'
        +'<b style="color:var(--bad)">⚠ '+low+' '+(low===1?'produs este sub prag':'produse sunt sub prag')+' de stoc.</b>'
        +'<div class="muted" style="font-size:13px;margin-top:2px">Sunt marcate mai jos cu «sub prag». Poți plasa o comandă de reaprovizionare sau ne poți contacta.</div></div>';
    } else { el("plowbanner").innerHTML=''; }
  });
  api("GET","/api/portal/products").then(function(d){
    var on=[], off=[];
    d.products.forEach(function(p){ (Number(p.total)||Number(p.reserved)||p.low?on:off).push(p); });
    on.sort(function(a,b){ return (Number(b.total)>0)-(Number(a.total)>0); });
    var row=function(p){
      var locs=(p.locations||[]).map(function(l){return esc(l.location)+': '+esc(l.qty);}).join(" · ")||'<span class="muted">—</span>';
      var resv=Number(p.reserved||0), avail=Number(p.available!=null?p.available:(p.total-resv));
      var prag=Number(p.reorder_point||0);
      var lowBadge = p.low ? ' <span class="pill bad">sub prag</span>' : '';
      return '<tr'+(p.low?' style="background:rgba(220,50,50,.06)"':'')+'><td><b>'+esc(p.barcode||p.sku)+'</b></td><td>'+esc(p.name)+'</td>'
        +'<td class="right">'+esc(p.total)+' '+esc(p.unit||"")+lowBadge+'</td>'
        +'<td class="right">'+(prag>0?esc(prag):'<span class="muted">—</span>')+'</td>'
        +'<td class="right">'+(resv>0?'<span class="pill warn">'+resv+'</span>':'<span class="muted">0</span>')+'</td>'
        +'<td class="right">'+(avail<0?'<span class="pill bad">lipsesc '+(-avail)+'</span>':'<b>'+avail+'</b>')+'</td>'
        +'<td style="font-size:12px">'+locs+'</td></tr>';
    };
    var rows=on.map(row).join("")+(off.length?'<tr><td colspan=7 style="background:var(--panel-2);font-weight:600">Fără stoc acum: '+pgN(off.length,"produs","produse")+'</td></tr>'+off.map(row).join(""):"");
    el("pstock").innerHTML='<table><thead><tr><th>EAN</th><th>Produs</th><th class="right">În stoc</th><th class="right">Prag</th><th class="right">Rezervat</th><th class="right">Disponibil</th><th>Locații</th></tr></thead><tbody>'+(rows||'<tr><td colspan=7 class="muted center">Nu ai încă marfă în depozit</td></tr>')+'</tbody></table>';
  });
}
function portalMovements(){
  setMain(topbar("Mișcările mărfii mele") + '<div class="card" id="pmov">…</div>'); pgShow("movements");
  api("GET","/api/portal/movements").then(function(d){
    var rows=d.movements.map(function(m){
      return '<tr><td class="muted">'+esc(String(m.created_at).slice(0,16))+'</td><td><span class="pill mut">'+esc({inbound:"intrare",outbound:"ieșire",adjust:"corecție",transfer:"mutare"}[m.type]||m.type)+'</span></td>'
        +'<td><b>'+esc(m.sku)+'</b> '+esc(m.product_name)+'</td><td>'+esc(m.location_code)+'</td>'
        +'<td class="right">'+(m.quantity>0?'<span class="pill good">+'+m.quantity+'</span>':'<span class="pill bad">'+m.quantity+'</span>')+'</td></tr>';
    }).join("");
    el("pmov").innerHTML='<table><thead><tr><th>Data</th><th>Tip</th><th>Produs</th><th>Locație</th><th class="right">Cant.</th></tr></thead><tbody>'+(rows||'<tr><td colspan=5 class="muted center">Nicio mișcare</td></tr>')+'</tbody></table>';
  });
}

/* ---- Comenzi de livrare (portal client) ---- */
function porderStatusPill(s){
  if(s==="completed") return '<span class="pill good">Expediată</span>';
  if(s==="prepared") return '<span class="pill warn">Pregătită</span>';
  if(s==="cancelled") return '<span class="pill bad">Anulată</span>';
  if(s==="confirmed") return '<span class="pill warn">În așteptare</span>';
  return '<span class="pill mut">Ciornă</span>';
}
var pOrders=[], pRepFrom="", pRepTo="";
function pYmd(d){ var m=String(d.getMonth()+1).padStart(2,"0"), day=String(d.getDate()).padStart(2,"0"); return d.getFullYear()+"-"+m+"-"+day; }
function portalOrders(){
  setMain(topbar("Comenzile mele", '<button onclick="portalOrderNew()">+ Comandă nouă</button>')
    + '<div class="card" id="prep" style="padding:16px 18px;margin-bottom:14px"></div>'
    + '<div class="card" id="pord">…</div>'); pgShow("orders");
  api("GET","/api/portal/orders").then(function(d){
    pOrders=(d.orders||[]);
    if(!pRepFrom) pReportPeriod("month"); else { pRenderReportControls(); pReportRender(); }
  });
}
function pRenderReportControls(){
  var host=el("prep"); if(!host) return;
  host.innerHTML='<div style="font-weight:700;margin-bottom:8px">📊 Raport comenzi</div>'
    +'<div class="toolbar" style="flex-wrap:wrap;gap:6px">'
    +'<button class="ghost sm" onclick="pReportPeriod(\\'week\\')">Săptămâna aceasta</button>'
    +'<button class="ghost sm" onclick="pReportPeriod(\\'month\\')">Luna aceasta</button>'
    +'<button class="ghost sm" onclick="pReportPeriod(\\'lastmonth\\')">Luna trecută</button>'
    +'</div>'
    +'<div class="row" style="gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap">'
    +'<label style="margin:0">De la</label><input type="date" id="prep_from" style="width:auto" value="'+esc(pRepFrom)+'" onchange="pReportCustom()">'
    +'<label style="margin:0">Până la</label><input type="date" id="prep_to" style="width:auto" value="'+esc(pRepTo)+'" onchange="pReportCustom()">'
    +'<button class="sm" onclick="pReportCsv()">Export CSV</button>'
    +'<button class="ghost sm" onclick="pReportPrint()">📄 Raport PDF</button>'
    +'</div>'
    +'<div id="prep_sum" class="muted" style="font-size:13px;margin-top:8px"></div>';
}
window.pReportPeriod=function(kind){
  var now=new Date(), from, to;
  if(kind==="week"){ var day=(now.getDay()+6)%7; from=new Date(now); from.setDate(now.getDate()-day); to=new Date(from); to.setDate(from.getDate()+6); }
  else if(kind==="lastmonth"){ from=new Date(now.getFullYear(), now.getMonth()-1, 1); to=new Date(now.getFullYear(), now.getMonth(), 0); }
  else { from=new Date(now.getFullYear(), now.getMonth(), 1); to=new Date(now.getFullYear(), now.getMonth()+1, 0); }
  pRepFrom=pYmd(from); pRepTo=pYmd(to);
  pRenderReportControls(); pReportRender();
};
window.pReportCustom=function(){ var f=el("prep_from"), t=el("prep_to"); if(f&&f.value) pRepFrom=f.value; if(t&&t.value) pRepTo=t.value; pReportRender(); };
function pReportFiltered(){
  return pOrders.filter(function(o){ var d=String(o.created_at).slice(0,10); return (!pRepFrom||d>=pRepFrom) && (!pRepTo||d<=pRepTo); });
}
function pReportStats(list){
  var totBuc=list.reduce(function(a,o){return a+(Number(o.total_qty)||0);},0);
  var exped=list.filter(function(o){return o.status==="completed";}).length;
  var anul=list.filter(function(o){return o.status==="cancelled";}).length;
  return { n:list.length, buc:totBuc, exped:exped, anul:anul, astept:list.length-exped-anul };
}
function pReportRender(){
  var list=pReportFiltered(), s=pReportStats(list);
  var sum=el("prep_sum");
  if(sum) sum.innerHTML='Raport <b>'+pgDate(pRepFrom)+'</b> – <b>'+pgDate(pRepTo)+'</b>: <b>'+s.n+'</b> comenzi · <b>'+s.buc+'</b> buc. · '+s.exped+' expediate, '+s.astept+' în așteptare, '+s.anul+' anulate';
  var isOpen=function(o){ return o.status!=="completed"&&o.status!=="cancelled"; };
  var opn=pOrders.filter(isOpen), rest=list.filter(function(o){ return !isOpen(o); });
  var head=function(t){ return '<tr><td colspan=5 style="background:var(--panel-2);font-weight:600">'+t+'</td></tr>'; };
  var row=function(o){
    return '<tr onclick="portalOrderView('+o.id+')" style="cursor:pointer">'
      +'<td><b>'+esc(o.code)+'</b></td>'
      +'<td class="muted">'+esc(String(o.created_at).slice(0,16))+'</td>'
      +'<td>'+esc(o.recipient_name||"—")+(o.recipient_city?(' <span class="muted">· '+esc(o.recipient_city)+'</span>'):'')+'</td>'
      +'<td class="right">'+esc(o.line_count)+' prod. / '+esc(o.total_qty)+' buc.</td>'
      +'<td>'+porderStatusPill(o.status)+'</td></tr>';
  };
  var rows=(opn.length?head("Comenzi deschise: "+opn.length+", indiferent de dată")+opn.map(row).join(""):"")
    +(rest.length?head("Expediate sau anulate în perioada aleasă: "+rest.length)+rest.map(row).join(""):"");
  var host=el("pord"); if(host) host.innerHTML='<table><thead><tr><th>Comandă</th><th>Data</th><th>Destinatar</th><th class="right">Conținut</th><th>Status</th></tr></thead><tbody>'
    +(rows||'<tr><td colspan=5 class="muted center">Nicio comandă deschisă și nimic în perioada aleasă.</td></tr>')+'</tbody></table>';
}
var pStMap={completed:"Expediată",cancelled:"Anulată",confirmed:"În așteptare",draft:"Ciornă"};
window.pReportCsv=function(){
  var list=pReportFiltered();
  var lines=[["Cod","Data","Destinatar","Oras","Produse","Bucati","Status"]];
  list.forEach(function(o){ lines.push([o.code, String(o.created_at).slice(0,16), (o.recipient_name||""), (o.recipient_city||""), o.line_count, o.total_qty, (pStMap[o.status]||o.status)]); });
  var csv=lines.map(function(r){ return r.map(function(c){ var v=String(c==null?"":c); return /[",\\n;]/.test(v)?('"'+v.replace(/"/g,'""')+'"'):v; }).join(","); }).join("\\r\\n");
  var blob=new Blob(["\\ufeff"+csv],{type:"text/csv;charset=utf-8"}), url=URL.createObjectURL(blob), a=document.createElement("a");
  a.href=url; a.download="raport-comenzi_"+pRepFrom+"_"+pRepTo+".csv"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
};
window.pReportPrint=function(){
  var list=pReportFiltered(), s=pReportStats(list);
  var c=(portalMe&&portalMe.client)||{};
  var rows=list.map(function(o){ return '<tr><td>'+esc(o.code)+'</td><td>'+esc(String(o.created_at).slice(0,16))+'</td><td>'+esc(o.recipient_name||"—")+'</td><td>'+esc(o.recipient_city||"")+'</td><td style="text-align:right">'+esc(o.total_qty)+'</td><td>'+esc(pStMap[o.status]||o.status)+'</td></tr>'; }).join("");
  var w=window.open("","_blank"); if(!w){ toast("Permite ferestrele pop-up ca să printezi","bad"); return; }
  var html='<html><head><meta charset="utf-8"><title>Raport comenzi</title><style>body{font-family:Arial,Helvetica,sans-serif;color:#111;padding:24px}h1{font-size:20px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:14px;font-size:13px}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}th{background:#f2f2f2}.muted{color:#666;font-size:13px}.sum{margin-top:10px;font-size:14px}</style></head><body>'
    +'<h1>Raport comenzi</h1>'
    +'<div class="muted">'+esc(c.name||me.name||"")+(c.cui?(" · CUI "+esc(c.cui)):"")+'</div>'
    +'<div class="muted">Interval: '+esc(pRepFrom)+' → '+esc(pRepTo)+'</div>'
    +'<div class="sum"><b>'+s.n+'</b> comenzi · <b>'+s.buc+'</b> bucăți · '+s.exped+' expediate, '+s.astept+' în așteptare, '+s.anul+' anulate</div>'
    +'<table><thead><tr><th>Cod</th><th>Data</th><th>Destinatar</th><th>Oraș</th><th style="text-align:right">Buc.</th><th>Status</th></tr></thead><tbody>'+(rows||'<tr><td colspan=6 style="text-align:center;color:#666">Nicio comandă</td></tr>')+'</tbody></table>'
    +'<p class="muted" style="margin-top:18px">Generat din portalul WSD Logistics · '+esc(pYmd(new Date()))+'</p>'
    +'<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print()},250)}</scr'+'ipt></body></html>';
  w.document.write(html); w.document.close();
};
var porderLines = [];
var pProducts = [];
function pgNav(v){ pview=v; var a=document.querySelectorAll("aside .nav"); for(var i=0;i<a.length;i++) a[i].classList.toggle("active",a[i].getAttribute("onclick").indexOf("pgo(\\'"+v+"\\'")===0); }
function portalOrderNew(){
  pgNav("orders");
  porderLines = [];
  setMain(topbar("Comandă nouă de livrare", '<button class="ghost" onclick="pgo(\\'orders\\')">← Înapoi</button>')
    + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;align-items:start">'
    + '<div class="card" style="padding:20px"><h2>Destinatar (clientul tău)</h2>'
      + field("Nume / firmă destinatar","o_rname","","","text","Numele sau firma clientului tău final.")
      + field("Telefon","o_rphone","","","text","Telefonul destinatarului pentru livrare.")
      + '<div class="field"><label>Adresă</label><textarea id="o_raddr" rows="2"></textarea>'+fhint("Strada și numărul de livrare.")+'</div>'
      + '<div class="row"><div style="flex:1">'+field("Oraș","o_rcity","","","text","Ex: Cluj-Napoca.")+'</div><div style="flex:1">'+field("Județ","o_rcounty","","","text","Ex: Cluj.")+'</div></div>'
      + field("Cod poștal","o_rpostal","","","text","Ex: 400123.")
      + '<div class="field"><label>Observații (opțional)</label><textarea id="o_note" rows="2" placeholder="Ex: livrare în intervalul 9-17, sună înainte..."></textarea></div>'
    + '</div>'
    + '<div class="card" style="padding:20px"><h2>Produse de livrat</h2>'
      + '<div class="row" style="align-items:flex-end;gap:8px"><div style="flex:1"><label>Produs</label><select id="o_prod"><option>Se încarcă…</option></select></div>'
      + '<div style="width:90px"><label>Cant.</label><input id="o_qty" type="number" min="1" value="1"></div>'
      + '<button class="sm" onclick="porderAddLine()">Adaugă</button></div>'
      + '<div id="o_lines" style="margin-top:14px"></div>'
      + '<button style="width:100%;margin-top:14px" onclick="porderSubmit()">Trimite comanda</button>'
    + '</div></div>'); pgShow("order_new");
  porderRenderLines();
  api("GET","/api/portal/products").then(function(d){
    pProducts = d.products||[];
    el("o_prod").innerHTML = pProducts.length
      ? pProducts.map(function(p){ return '<option value="'+p.id+'">'+esc(p.name)+' (disponibil: '+esc(p.available!=null?p.available:p.total)+' '+esc(p.unit||"")+')</option>'; }).join("")
      : '<option value="">Nu ai produse în depozit</option>';
  });
}
window.porderAddLine = function(){
  var pid = Number(el("o_prod").value);
  var qty = Number(el("o_qty").value);
  if(!pid){ toast("Alege un produs","bad"); return; }
  if(!(qty>0)){ toast("Cantitate invalidă","bad"); return; }
  var p = pProducts.find(function(x){return x.id===pid;});
  if(!p) return;
  var ex = porderLines.find(function(l){return l.product_id===pid;});
  if(ex){ ex.quantity += qty; } else { porderLines.push({product_id:pid, name:p.name, unit:p.unit, avail:(p.available!=null?p.available:p.total), quantity:qty}); }
  el("o_qty").value=1;
  porderRenderLines();
};
window.porderRemoveLine = function(i){ porderLines.splice(i,1); porderRenderLines(); };
function porderRenderLines(){
  var c=el("o_lines"); if(!c) return; pgRender();
  if(!porderLines.length){ c.innerHTML='<div class="muted" style="padding:8px 0">Niciun produs adăugat.</div>'; return; }
  c.innerHTML='<table><thead><tr><th>Produs</th><th class="right">Cant.</th><th></th></tr></thead><tbody>'
    + porderLines.map(function(l,i){
        var over = (l.quantity>l.avail) ? ' <span class="pill bad" style="font-size:10px">peste stoc</span>' : '';
        return '<tr><td>'+esc(l.name)+over+'</td><td class="right">'+esc(l.quantity)+' '+esc(l.unit||"")+'</td>'
          +'<td class="right"><button class="danger sm" onclick="porderRemoveLine('+i+')">✕</button></td></tr>';
      }).join("")
    + '</tbody></table>';
}
window.porderSubmit = function(){
  if(!porderLines.length){ toast("Adaugă cel puțin un produs","bad"); return; }
  var name=el("o_rname").value.trim(), addr=el("o_raddr").value.trim();
  if(!name){ toast("Completează numele destinatarului","bad"); return; }
  if(!addr){ toast("Completează adresa destinatarului","bad"); return; }
  var body={
    recipient_name:name, recipient_phone:el("o_rphone").value.trim(), recipient_address:addr,
    recipient_city:el("o_rcity").value.trim(), recipient_county:el("o_rcounty").value.trim(), recipient_postal:el("o_rpostal").value.trim(),
    note:el("o_note").value.trim(),
    lines:porderLines.map(function(l){return {product_id:l.product_id, quantity:l.quantity};})
  };
  api("POST","/api/portal/orders",body).then(function(){ toast("Comandă trimisă"); pgo("orders"); }).catch(function(e){ toast(e.message,"bad"); });
};
window.portalOrderView = function(id){
  api("GET","/api/portal/orders/"+id).then(function(d){
    var o=d.order;
    var lines=(d.lines||[]).map(function(l){return '<tr><td><b>'+esc(l.sku)+'</b></td><td>'+esc(l.product_name)+'</td><td class="right">'+esc(l.quantity)+' '+esc(l.unit||"")+'</td></tr>';}).join("")
      || '<tr><td colspan=3 class="muted center">Fără produse</td></tr>';
    var addr=[o.recipient_address,o.recipient_city,o.recipient_county,o.recipient_postal].filter(Boolean).map(esc).join(", ");
    modal("Comanda "+esc(o.code),
      '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><span>'+porderStatusPill(o.status)+'</span><span class="muted">'+esc(String(o.created_at).slice(0,16))+'</span></div>'
      +'<div class="card" style="padding:12px;margin-bottom:12px"><b>'+esc(o.recipient_name||"—")+'</b>'
        +(o.recipient_phone?'<div class="muted" style="font-size:13px">📞 '+esc(o.recipient_phone)+'</div>':'')
        +(addr?'<div class="muted" style="font-size:13px">📍 '+addr+'</div>':'')
        +(o.note?'<div style="font-size:13px;margin-top:6px">📝 '+esc(o.note)+'</div>':'')+'</div>'
      +'<table><thead><tr><th>SKU</th><th>Produs</th><th class="right">Cant.</th></tr></thead><tbody>'+lines+'</tbody></table>'
      +((o.status!=="completed"&&o.status!=="cancelled")?'<div class="row" style="margin-top:14px"><button class="danger" onclick="porderCancel('+o.id+',\\''+o.code+'\\')">Anulează comanda</button></div>':''),
      function(){ closeModal(); });
    el("modalSave").textContent="Închide";
    var cancelBtn=el("modalBg").querySelector(".ghost"); if(cancelBtn) cancelBtn.style.display="none";
  }).catch(function(e){ toast(e.message,"bad"); });
};
window.porderCancel = function(id, code){
  modal("Anulează comanda "+esc(code||("#"+id)),
    '<p>Sigur vrei să anulezi comanda <b>'+esc(code||("#"+id))+'</b>?</p>'
    +'<p class="muted" style="font-size:13px">Comanda rămâne în listă cu statusul «Anulată», iar stocul rezervat se eliberează.</p>',
    function(){
      api("POST","/api/portal/orders/"+id+"/cancel",{}).then(function(){ closeModal(); toast("Comandă anulată"); pgo("orders"); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, anulează comanda"; sv.className="danger"; sv.style.display=""; }
};

/* ---- Aprovizionare (comenzi de INTRARE create de client) ---- */
function pSupStatusPill(s, reception){
  if(reception && s!=="completed" && s!=="cancelled") return '<span class="pill good">În recepție</span>';
  if(s==="completed") return '<span class="pill good">Recepționată</span>';
  if(s==="cancelled") return '<span class="pill bad">Anulată</span>';
  return '<span class="pill warn">Anunțată</span>';
}
function portalSupply(){
  setMain(topbar("Aprovizionare — marfă spre depozit", '<button onclick="supplyNew()">+ Aprovizionare nouă</button>')
    + '<div class="card" style="padding:14px;margin-bottom:12px"><div class="muted" style="font-size:13px">Anunță aici marfa pe care o trimiți spre depozitul nostru. Comanda apare la depozit ca «de recepționat»; stocul crește după ce facem recepția fizică.</div></div>'
    + '<div class="card" id="psup">…</div>'); pgShow("supply");
  api("GET","/api/portal/supply").then(function(d){
    var list=d.orders||[];
    var rows=list.map(function(o){
      return '<tr><td><b>'+esc(o.code)+'</b></td><td>'+pSupStatusPill(o.status,o.reception)+'</td>'
        +'<td class="right">'+esc(o.total_qty)+' buc.</td>'
        +'<td class="muted">'+(o.expected_date?('sosire '+esc(o.expected_date)):'')+'</td>'
        +'<td class="muted">'+esc(String(o.created_at).slice(0,10))+'</td>'
        +'<td class="right"><button class="ghost sm" onclick="supplyView('+o.id+')">Vezi</button>'
        +((o.status!=="completed"&&o.status!=="cancelled"&&!o.reception)?' <button class="danger sm" onclick="supplyCancel('+o.id+',\\''+esc(o.code)+'\\')">Anulează</button>':'')+'</td></tr>';
    }).join("");
    el("psup").innerHTML='<table><thead><tr><th>Cod</th><th>Status</th><th class="right">Cant.</th><th>Sosire</th><th>Creată</th><th></th></tr></thead><tbody>'
      +(rows||'<tr><td colspan=6 class="muted center">Nicio comandă de aprovizionare încă.</td></tr>')+'</tbody></table>';
  }).catch(function(e){ el("psup").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
}
var supLines=[];
function supplyNew(){
  pgNav("supply");
  supLines=[];
  setMain(topbar("Aprovizionare nouă", '<button class="ghost" onclick="pgo(\\'supply\\')">← Înapoi</button>')
    + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;align-items:start">'
    + '<div class="card" style="padding:20px"><h2>Detalii</h2>'
      + field("De unde vine (furnizor / adresă)","sup_origin","","","text","Ex: furnizor SC ABC SRL, București / depozit propriu.")
      + field("Contact expeditor (nume / telefon)","sup_contact","","","text","Persoana/telefonul de contact al expeditorului.")
      + field("Nr. aviz / AWB (opțional)","sup_awb","","","text","Numărul de aviz sau AWB-ul coletului/transportului.")
      + field("Data estimată de sosire (opțional)","sup_date","","","date","Când estimezi că ajunge marfa la depozit.")
      + '<div class="field"><label>Observații (opțional)</label><textarea id="sup_note" rows="2" placeholder="Ex: sosește cu curier, nr. aviz..."></textarea></div>'
    + '</div>'
    + '<div class="card" style="padding:20px"><h2>Produse trimise</h2>'
      + '<div class="row" style="align-items:flex-end;gap:8px"><div style="flex:1"><label>Produs existent</label><select id="sup_prod"><option>Se încarcă…</option></select></div>'
      + '<div style="width:90px"><label>Cant.</label><input id="sup_qty" type="number" min="1" value="1"></div>'
      + '<button class="sm" onclick="supAddExisting()">Adaugă</button></div>'
      + '<div class="fhint" style="margin:10px 0 4px">sau produs nou (dacă nu e încă în sistem). <b>Codul de bare se atribuie la recepție, în depozit</b> — îl lași gol dacă nu-l ai.</div>'
      + '<div class="row" style="align-items:flex-end;gap:8px"><div style="flex:1"><label>Nume produs nou</label><input id="sup_nname" placeholder="ex: Șampon 500ml"></div>'
      + '<div style="width:120px"><label>Cod EAN (dacă îl ai)</label><input id="sup_nbc" placeholder="opțional"></div>'
      + '<div style="width:90px"><label>Cant.</label><input id="sup_nqty" type="number" min="1" value="1"></div>'
      + '<button class="sm" onclick="supAddNew()">Adaugă</button></div>'
      + '<div id="sup_lines" style="margin-top:14px"></div>'
      + '<button style="width:100%;margin-top:14px" onclick="supplySubmit()">Trimite aprovizionarea</button>'
    + '</div></div>'); pgShow("supply_new");
  supRenderLines();
  api("GET","/api/portal/products").then(function(d){
    pProducts=d.products||[];
    el("sup_prod").innerHTML = pProducts.length
      ? pProducts.map(function(p){ return '<option value="'+p.id+'">'+esc(p.name)+'</option>'; }).join("")
      : '<option value="">Nu ai produse — adaugă unul nou mai jos</option>';
  });
}
window.supAddExisting = function(){
  var pid=Number(el("sup_prod").value), qty=Number(el("sup_qty").value);
  if(!pid){ toast("Alege un produs","bad"); return; }
  if(!(qty>0)){ toast("Cantitate invalidă","bad"); return; }
  var p=pProducts.find(function(x){return x.id===pid;}); if(!p) return;
  var ex=supLines.find(function(l){return l.product_id===pid;});
  if(ex){ ex.quantity+=qty; } else { supLines.push({product_id:pid, name:p.name, quantity:qty}); }
  el("sup_qty").value=1; supRenderLines();
};
window.supAddNew = function(){
  var name=el("sup_nname").value.trim(), bc=el("sup_nbc").value.trim(), qty=Number(el("sup_nqty").value);
  if(!name){ toast("Scrie numele produsului nou","bad"); return; }
  if(!(qty>0)){ toast("Cantitate invalidă","bad"); return; }
  supLines.push({new_name:name, new_barcode:bc||null, name:name+" (nou)", quantity:qty});
  el("sup_nname").value=""; el("sup_nbc").value=""; el("sup_nqty").value=1; supRenderLines();
};
window.supRemoveLine = function(i){ supLines.splice(i,1); supRenderLines(); };
function supRenderLines(){
  var c=el("sup_lines"); if(!c) return; pgRender();
  if(!supLines.length){ c.innerHTML='<div class="muted" style="padding:8px 0">Niciun produs adăugat.</div>'; return; }
  c.innerHTML='<table><thead><tr><th>Produs</th><th class="right">Cant.</th><th></th></tr></thead><tbody>'
    + supLines.map(function(l,i){ return '<tr><td>'+esc(l.name)+(l.new_name?' <span class="pill warn" style="font-size:10px">nou</span>':'')+'</td><td class="right">'+esc(l.quantity)+'</td><td class="right"><button class="danger sm" onclick="supRemoveLine('+i+')">✕</button></td></tr>'; }).join("")
    + '</tbody></table>';
}
window.supplySubmit = function(){
  if(!supLines.length){ toast("Adaugă cel puțin un produs","bad"); return; }
  var body={ origin:el("sup_origin")?el("sup_origin").value.trim():"", sender_contact:el("sup_contact")?el("sup_contact").value.trim():"", awb:el("sup_awb")?el("sup_awb").value.trim():"", expected_date:el("sup_date")?el("sup_date").value:"", note:el("sup_note")?el("sup_note").value.trim():"",
    lines:supLines.map(function(l){ return l.new_name?{new_name:l.new_name, new_barcode:l.new_barcode, quantity:l.quantity}:{product_id:l.product_id, quantity:l.quantity}; }) };
  api("POST","/api/portal/supply",body).then(function(){ toast("Aprovizionare trimisă la depozit"); pgo("supply"); }).catch(function(e){ toast(e.message,"bad"); });
};
window.supplyView = function(id){
  api("GET","/api/portal/supply/"+id).then(function(d){
    var o=d.order;
    var done=(o.status==="completed");
    var lines=(d.lines||[]).map(function(l){
      var recv=done?('<span class="pill good">'+esc(l.qty_done||0)+'</span>'):('<span class="muted">'+esc(l.qty_done||0)+'</span>');
      return '<tr><td>'+esc(l.product_name)+'<div class="muted" style="font-size:11px">'+esc(l.barcode||l.sku||"")+'</div></td><td class="right">'+esc(l.quantity)+' '+esc(l.unit||"")+'</td><td class="right">'+recv+'</td></tr>'; }).join("");
    var newRows=(d.new_items||[]).map(function(it){ return '<tr><td>'+esc(it.name)+' <span class="pill warn" style="font-size:10px">nou · de definit</span></td><td class="right">'+esc(it.quantity)+'</td><td class="right"><span class="muted">—</span></td></tr>'; }).join("");
    var tbl=(lines||newRows)
      ? '<table><thead><tr><th>Produs</th><th class="right">Anunțat</th><th class="right">Recepționat</th></tr></thead><tbody>'+lines+newRows+'</tbody></table>'
      : '<div class="muted center">Fără produse</div>';
    modal("Aprovizionare "+esc(o.code),
      '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><span>'+pSupStatusPill(o.status,o.reception)+'</span><span class="muted">creată '+esc(String(o.created_at).slice(0,16))+'</span></div>'
      +'<div class="card" style="padding:12px;margin-bottom:12px;background:var(--panel-2)">'
        +(o.origin?'<div>🚚 De unde vine: <b>'+esc(o.origin)+'</b></div>':'')
        +(o.sender_contact?'<div>👤 Contact expeditor: <b>'+esc(o.sender_contact)+'</b></div>':'')
        +(o.awb?'<div>📄 Aviz / AWB: <b>'+esc(o.awb)+'</b></div>':'')
        +(o.expected_date?'<div>📅 Sosire estimată: <b>'+esc(o.expected_date)+'</b></div>':'')
        +(o.completed_at?'<div>✅ Recepționată: <b>'+esc(String(o.completed_at).slice(0,16))+'</b></div>':'')
        +(o.note?'<div style="margin-top:4px">📝 '+esc(o.note)+'</div>':'')
        +((!o.origin&&!o.sender_contact&&!o.awb&&!o.expected_date&&!o.note&&!o.completed_at)?'<div class="muted">Fără detalii suplimentare.</div>':'')+'</div>'
      +tbl
      +((o.status!=="completed"&&o.status!=="cancelled"&&!o.reception)?'<div class="row" style="margin-top:14px"><button class="danger" onclick="supplyCancel('+o.id+',\\''+esc(o.code)+'\\')">Anulează comanda</button></div>':''),
      function(){ closeModal(); });
    var sv=el("modalSave"); if(sv){ sv.textContent="Închide"; sv.className=""; sv.style.display=""; }
  }).catch(function(e){ toast(e.message,"bad"); });
};
window.supplyCancel = function(id, code){
  modal("Anulează aprovizionarea "+esc(code||("#"+id)),
    '<p>Sigur anulezi comanda de aprovizionare <b>'+esc(code||("#"+id))+'</b>?</p>',
    function(){ api("POST","/api/portal/supply/"+id+"/cancel",{}).then(function(){ closeModal(); toast("Anulată"); pgo("supply"); }).catch(function(e){ toast(e.message,"bad"); }); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, anulează"; sv.className="danger"; sv.style.display=""; }
};

/* ---------------- Paletel, ghidul clientului ---------------- */
/* Vorbește doar din datele clientului autentificat (aceleași endpoint-uri de portal). Fără prețuri, termene promise sau date interne. */
var PG_HOW=[
  {t:"Ce înseamnă cifrele din stoc", go:"pgo('stock')", s:["„În stoc” este tot ce ai acum în depozit.","„Rezervat” este marfa din comenzile tale care încă nu au plecat.","„Disponibil” este ce mai poți comanda: stocul minus rezervatul.","„Prag” este nivelul sub care te anunțăm că se termină produsul."]},
  {t:"Urmăresc marfa trimisă la depozit", go:"pgo('supply')", s:["„Anunțată”: știm de ea și o așteptăm.","„În recepție”: a ajuns și o numărăm sau o așezăm.","„Recepționată”: a intrat în stocul tău. O poți anula doar înainte să începem recepția.","Apasă „Vezi” ca să compari ce ai anunțat cu ce am primit."]},
  {t:"Urmăresc o comandă", go:"pgo('orders')", s:["„În așteptare”: am primit comanda.","„Pregătită”: marfa e pusă deoparte și așteaptă plecarea.","„Expediată”: a plecat din depozit.","Apasă pe comandă ca să vezi produsele și destinatarul.","O poți anula până la expediere."]}
];
var pgPage="", pgData=null, pgSeq=0;
function pgOn(){ return localStorage.getItem("wms_pghid")!=="0"; }
function pgN(n,one,many){ var r=n%100; return n+(n===1?" "+one:((n===0||(r>0&&r<20))?" ":" de ")+many); }
function pgDate(s){ var p=String(s||"").slice(0,10).split("-"); return p.length===3?p[2]+"."+p[1]+"."+p[0]:""; }
/* Se apelează la fiecare pagină din portal. */
function pgShow(page){
  pgPage=page; pgRender();
  var my=++pgSeq;
  Promise.all([api("GET","/api/portal/summary"),api("GET","/api/portal/supply"),api("GET","/api/portal/orders")]).then(function(a){
    if(my!==pgSeq) return;
    pgData={sum:a[0].summary||{}, supply:a[1].orders||[], orders:a[2].orders||[]}; pgRender();
  }).catch(function(){});
}
/* Ce e nou în contul clientului, de la cel mai important. */
function pgNews(d){
  var n=[], today=pYmd(new Date()), recent=pYmd(new Date(Date.now()-14*864e5));
  d.supply.forEach(function(o){
    if(o.status==="completed" && (o.missing>0||o.extra>0) && String(o.completed_at||"").slice(0,10)>=recent)
      n.push({p:"arata",t:o.code+" a fost recepționată cu diferențe: "+[o.missing>0?(o.missing===1?"lipsește 1 bucată":"lipsesc "+pgN(o.missing,"bucată","bucăți")):"",o.extra>0?pgN(o.extra,"bucată","bucăți")+" în plus":""].filter(Boolean).join(", ")+".",b:"Vezi diferențele",go:"supplyView("+o.id+")"});
  });
  d.supply.forEach(function(o){
    if(o.reception) n.push({p:"gata",t:"Marfa ta din "+o.code+" a ajuns. "+(o.reception==="counting"?"O numărăm acum.":"Am numărat-o și o așezăm în depozit."),b:"Vezi trimiterea",go:"supplyView("+o.id+")"});
  });
  var low=Number(d.sum.low_stock||0);
  if(low>0) n.push({p:"arata",t:(low===1?"Un produs este":pgN(low,"produs","produse")+" sunt")+" sub pragul de stoc.",b:"Anunță marfă nouă",go:"supplyNew()"});
  d.supply.forEach(function(o){
    if(o.status!=="completed"&&o.status!=="cancelled"&&!o.reception&&o.expected_date&&o.expected_date<today)
      n.push({p:"arata",t:o.code+" era așteptată pe "+pgDate(o.expected_date)+" și încă nu am recepționat-o.",b:"Vezi trimiterea",go:"supplyView("+o.id+")"});
  });
  var pr=d.orders.filter(function(o){return o.status==="prepared";}).length, wt=d.orders.filter(function(o){return o.status==="confirmed";}).length;
  if(pr||wt) n.push({p:"salut",t:[pr?(pgN(pr,"comandă pregătită","comenzi pregătite")+" de plecare"):"",wt?(pgN(wt,"comandă","comenzi")+" în așteptare"):""].filter(Boolean).join(" și ")+".",b:"Vezi comenzile",go:"pgo('orders')"});
  return n;
}
function pgNow(){
  var d=pgData, p=pgPage;
  if(p==="supply_new"){
    if(!supLines.length) return [{p:"arata",t:"Începe cu produsele pe care le trimiți. Dacă unul nu e în listă, scrie-i numele la „produs nou”."}];
    if(!(el("sup_date")&&el("sup_date").value)) return [{p:"arata",t:"Bun. Pune și data estimată de sosire și avizul, dacă le ai, ca să știm la ce să ne așteptăm."}];
    return [{p:"gata",t:"Verifică lista și apasă „Trimite aprovizionarea”. Stocul crește după ce primim și numărăm marfa."}];
  }
  if(p==="order_new"){
    var over=porderLines.filter(function(l){return l.quantity>l.avail;})[0];
    if(over) return [{p:"arata",t:"La „"+over.name+"” ai cerut "+over.quantity+", dar disponibil este "+Math.max(0,over.avail)+". Verifică cantitatea."}];
    if(!(el("o_rname")&&el("o_rname").value.trim())||!el("o_raddr").value.trim()) return [{p:"arata",t:"Cui trimitem marfa? Completează numele și adresa destinatarului."}];
    if(!porderLines.length) return [{p:"arata",t:"Acum alege produsele și cantitatea, apoi apasă „Adaugă”."}];
    return [{p:"gata",t:"Totul e completat. Verifică adresa și apasă „Trimite comanda”."}];
  }
  if(p==="pallets") return [{p:"salut",t:"Aici vezi pe ce palet sau colet stă marfa ta, cu lotul, avizul și data recepției."}];
  if(p==="movements") return [{p:"salut",t:"Fiecare intrare și ieșire a mărfii tale. Verde cu plus a intrat, roșu cu minus a ieșit."}];
  if(!d) return null;
  if(p==="supply"){
    var n=pgNews(d).filter(function(x){return x.go.indexOf("supplyView")===0;}); if(n.length) return n;
    var w=d.supply.filter(function(o){return o.status!=="completed"&&o.status!=="cancelled";}).length;
    return w?[{p:"salut",t:"Așteptăm "+(w===1?"o trimitere anunțată":pgN(w,"trimitere","trimiteri")+" anunțate")+" de tine. O poți anula până începem recepția."}]
      :[{p:"arata",t:"Trimiți marfă la depozit? Anunț-o aici, ca să știm ce primim.",b:"Anunță marfă",go:"supplyNew()"}];
  }
  if(p==="orders"){
    var o=pgNews(d).filter(function(x){return x.go==="pgo('orders')";})[0], one=d.orders.filter(function(x){return x.status==="prepared"||x.status==="confirmed";}).length===1;
    if(o) return [{p:"salut",t:"Ai "+o.t+" Până la expediere "+(one?"o poți anula: apasă pe ea.":"le poți anula: apasă pe comandă.")}];
    return Number(d.sum.units||0)>0?[{p:"arata",t:"Vrei să trimitem marfă unui client de-al tău? Fă o comandă nouă.",b:"Comandă nouă",go:"portalOrderNew()"}]
      :[{p:"salut",t:"Ca să faci o comandă ai nevoie de marfă în depozit. Întâi anunță ce ne trimiți.",b:"Anunță marfă",go:"supplyNew()"}];
  }
  var news=pgNews(d);
  if(!Number(d.sum.units||0)&&!d.supply.length) return [{p:"salut",t:"Bun venit! Sunt Paletel. Spune-ne ce marfă ne trimiți, iar după recepție o vezi aici, în stocul tău.",b:"Anunță marfă",go:"supplyNew()"}];
  return news.length?news:[{p:"gata",t:"Totul e în regulă. Ai "+pgN(Number(d.sum.units||0),"bucată","bucăți")+" în depozit și nimic urgent.",b:"Ce înseamnă cifrele?",go:"pgHow(0)"}];
}
function pgFig(){ return '<img src="/assets/'+(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches?'ghid-salut.png':'paletel-salut.webp')+'" alt="" onerror="this.onerror=null;this.src=\\'/assets/ghid-salut.png\\'">'; }
/* Cât stă în colț și nu-l folosește nimeni, Paletel își face de lucru; după 2 minute fără nicio mișcare adoarme.
   Timpii sunt bucle întregi din fiecare animație, ca să nu se taie la mijloc. */
var PGI={l:[["cauta",7304],["cutie",4686],["merge",4288],["lista",5824],["scan",4648]],k:0,p:"salut",end:0,act:Date.now()};
function pgPose(p,ms){
  PGI.p=p; PGI.end=Date.now()+ms;
  var m=new Image(); m.onload=function(){ var i=document.querySelector(".pgfab.lib img"); if(!i||PGI.p!==p) return; i.src=m.src; i.setAttribute("data-p",p); i.classList.toggle("pgw",p==="merge"); };
  m.src="/assets/paletel-"+p+".webp";
}
function pgIdle(){
  var i=document.querySelector(".pgfab.lib img"), n=Date.now(), b=el("botpanel"); if(!i||document.hidden||document.body.classList.contains("pgon")) return;
  if(!i.hasAttribute("data-p")){ i.setAttribute("data-p","salut"); PGI.p="salut"; PGI.end=n+5976; return; } // abia a apărut: întâi salută
  if(pgPop()||(b&&b.classList.contains("open"))){ if(PGI.p!=="arata") pgPose("arata",0); return; } // e folosit: arată spre meniu
  if(n-PGI.act>120000){ if(PGI.p!=="somn") pgPose("somn",0); return; }
  if(PGI.p==="somn"||PGI.p==="arata"){ pgPose("salut",5976); return; }
  if(n<PGI.end) return;
  if(PGI.p!=="salut"){ pgPose("salut",7968); return; }
  var x=PGI.l[PGI.k++%PGI.l.length]; pgPose(x[0],x[1]);
}
if(!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)){
  setInterval(pgIdle,250);
  ["pointermove","pointerdown","keydown","wheel","touchstart"].forEach(function(e){ window.addEventListener(e,function(){ PGI.act=Date.now(); },{passive:true,capture:true}); });
}
function pgImg(p,w){ return '<img src="/assets/ghid-'+p+'.png" alt="" width="'+w+'">'; }
function pgRender(){
  var m=el("main"), tb=m&&m.querySelector(".topbar"); if(!tb) return;
  var h=el("pghid"); if(!h){ h=document.createElement("div"); h.id="pghid"; tb.parentNode.insertBefore(h,tb.nextSibling); }
  var g=pgOn()&&!pgT?pgNow():null, html="";
  if(g&&g.length) html='<div class="pg"><button class="pgm" aria-label="Întreabă-l pe Paletel" onclick="pgHelp(this)">'+pgImg(g[0].p,92)+'</button><div class="pgb" aria-live="polite">'
    +g.slice(0,3).map(function(x){ return '<div class="pgl"><span>'+esc(x.t)+'</span>'+(x.b?'<button class="ghost sm" onclick="'+x.go+'">'+esc(x.b)+'</button>':'')+'</div>'; }).join("")+'</div></div>';
  if(h._h!==html){ h._h=html; h.innerHTML=html; }
}
document.addEventListener("input",function(e){ if((pgPage==="order_new"||pgPage==="supply_new")&&e.target.closest&&e.target.closest("#main")) pgRender(); });
function pgModal(title,html){
  modal(title,html,function(){ closeModal(); });
  var bg=el("modalBg"), a=window._pga, m=bg.querySelector(".modal"), x=document.createElement("button");
  bg.classList.add("pgpop"); m.setAttribute("role","dialog"); m.setAttribute("aria-label",title); m.tabIndex=-1; m.style.outline="none";
  x.className="pgc"; x.setAttribute("aria-label","Închide"); x.textContent="✕"; x.onclick=function(){ closeModal(); }; m.appendChild(x);
  // deschis din sfatul de pe pagină: bula iese de sub Paletel cel de acolo, dacă e loc
  if(a&&a.isConnected&&a.classList.contains("pgm")){ var q=a.getBoundingClientRect(), h=window.innerHeight-q.bottom-28;
    if(q.top>=0&&h>=280){ var l=Math.max(12,Math.min(q.left,window.innerWidth-bg.offsetWidth-12)); bg.classList.add("up"); bg.style.position="absolute"; bg.style.right="auto"; bg.style.bottom="auto"; bg.style.left=(l+window.scrollX)+"px"; bg.style.top=(q.bottom+window.scrollY+12)+"px"; bg.style.setProperty("--tl",(q.left+q.width/2-l-10)+"px"); bg.style.setProperty("--mh",Math.min(520,h)+"px"); } }
  m.focus({preventScroll:true});
}
function pgPop(){ var b=el("modalBg"); return b&&b.classList.contains("pgpop")?b:null; }
document.addEventListener("pointerdown",function(e){ var b=pgPop(); if(b&&!b.contains(e.target)&&!(e.target.closest&&e.target.closest(".pgfab,.pgm"))) closeModal(); });
document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&pgPop()) closeModal(); });
window.pgHelp=function(from){
  if(from){ var same=pgPop()&&window._pga===from; window._pga=from; if(same){ closeModal(); return; } } // încă o apăsare pe el închide bula
  var c=me.kind==="client", bp=el("botpanel"); if(bp) bp.classList.remove("open");
  pgModal("Cu ce te ajut?",'<div class="muted" style="margin-bottom:4px">Alege ce ai de făcut și îți arăt pas cu pas unde apeși.</div>'
    +'<div class="pgq">'+pgOpList()
    +(c?'<h3>Îți explic</h3>'+PG_HOW.map(function(h,i){ return '<button class="ghost" onclick="pgHow('+i+')">'+esc(h.t)+'</button>'; }).join("")
      :'<h3>Întrebări</h3><button class="ghost" onclick="closeModal();botToggle()">Întreabă despre stoc, comenzi sau bani</button><button class="ghost" onclick="closeModal();go(\\'tutorial\\')">Deschide ghidul complet</button>')+'</div>'
    +(c?'<button class="ghost sm" style="margin-top:12px" onclick="pgToggle()">'+(pgOn()?"Ascunde sfaturile din pagini":"Arată sfaturile în pagini")+'</button>':''));
};
window.pgHow=function(i){ var h=PG_HOW[i];
  pgModal(h.t,'<ol class="pgs">'+h.s.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ol><div class="row"><button onclick="closeModal();'+h.go+'">Deschide pagina</button><button class="ghost" onclick="pgHelp()">Înapoi la listă</button></div>'); };
window.pgToggle=function(){ localStorage.setItem("wms_pghid",pgOn()?"0":"1"); closeModal(); pgRender(); toast(pgOn()?"Paletel îți dă din nou sfaturi":"Îl găsești pe Paletel jos, în colț"); };

/* ---------------- Paletel, operațiuni pas cu pas ---------------- */
/* Paletel arată unde apeși și verifică fiecare pas, dar nu apasă el nimic. „Gata” apare doar după ce serverul a confirmat.
   Pas: t=text, s=ținta de evidențiat, f=câmp obligatoriu, d=când e făcut, n=eticheta butonului de mers mai departe, post=apelul care încheie pasul. */
function pgVis(q){ var e=typeof q==="string"?document.querySelector(q):q; return e&&e.getClientRects().length?e:null; }
function pgOpk(inbound){ return !!(_opk&&_opk.inbound===inbound&&el("opk_footer")); }
function pgCard(q){ var e=pgVis(q); return e?(e.closest(".card .card")||e.closest(".card")||e):null; }
var PG_OPS=[
  {id:"rec_comanda",g:"Recepție",v:["orders","orders_supplier","receive"],r:"operator",t:"Primesc marfă dintr-o comandă anunțată",end:"Marfa este în stoc și comanda e finalizată.",
    go:function(){ _opk=null; orderFilter="inbound"; go("orders"); },s:[
    {t:function(){ return pgVis('#ord button[onclick^="orderProcess("]')?"Găsește comanda care a sosit și apasă „Procesează” în dreptul ei.":"Nu văd nicio comandă de intrare deschisă. Dacă marfa a venit neanunțată, oprește-te aici și alege „Primesc un palet sau un colet”."; },s:"#ord",d:function(){ return pgOpk(true); }},
    {t:function(){ return !el("modalBg")?"Comanda are produse noi, care nu sunt încă în gestiune. Apasă „Deschide Vezi”.":pgVis('[id^="ni_"]')?"Scanează codul de bare al produsului nou, apoi apasă „Creează produs”. Fără cod, lasă gol și primește unul intern.":"Produsele noi sunt create. Închide fereastra și treci la numărat."; },
      s:function(){ return !el("modalBg")?'#main .card button[onclick^="orderDetail("]':pgVis('[id^="ni_"]')?pgVis('[id^="ni_"]').closest("tr"):el("modalSave").previousElementSibling; },d:function(){ return pgOpk(true)&&!_opk.newItems&&!el("modalBg"); }},
    {t:"Numără marfa. La fiecare produs scrie câte bucăți ai primit și apasă „Adaugă”. Dacă lipsește ceva, nu continua aici: fă recepția din aplicația de mobil, care trece și diferențele.",s:function(){ return pgCard('[id^="opkq_"]')||'[onclick="opkFillAll()"]'; },d:function(){ return !!el("opk_loc"); }},
    {t:"Tot e numărat. Alege locația în care așezi marfa.",s:"#opk_loc",n:"Am ales locația"},
    {t:"Apasă „Recepționează”. Marfa intră în stoc.",s:'[onclick="opkComplete()"]',post:/^POST .api.orders.[0-9]+.complete$/}]},
  {id:"rec_palet",g:"Recepție",v:["receive","pallets"],r:"operator",t:"Primesc un palet sau un colet",end:"Marfa este în stoc și are cod propriu. S-a deschis și eticheta de lipit pe el.",
    go:function(){ pgView("receive"); palletReceiveUI("palet"); },s:[
    {t:"A cui e marfa? Alege clientul. Pentru marfa firmei lasă „intern”.",s:"#pal_client",n:"Am ales"},
    {t:"Alege locația în care așezi paletul.",s:"#pal_loc",n:"Am ales locația"},
    {t:"Scrie numărul avizului și lotul, dacă le ai. Verifică și data recepției.",s:"#pal_aviz",n:"Mai departe"},
    {t:"Alege produsul, scrie câte cutii sunt și câte bucăți intră într-o cutie, apoi apasă „Adaugă”.",s:'[onclick="palrAddLine()"]',d:function(){ return !!(_palRec&&_palRec.lines.length); }},
    {t:"Verifică totalul. Mai sunt și alte produse pe palet? Adaugă-le la fel.",s:"#pal_lines",n:"Am pus tot"},
    {t:"Apasă „Recepționează”. Marfa intră în stoc și se deschide eticheta.",s:'[onclick="palReceiveSubmit()"]',post:/^POST .api.pallets.receive$/}]},
  {id:"rec_simpla",g:"Recepție",v:["receive"],r:"operator",t:"Primesc un singur produs",end:"Marfa este în stoc.",
    go:function(){ go("receive"); },s:[
    {t:"Scanează codul de bare sau alege produsul din listă.",s:"#op_prod",n:"Am ales produsul"},
    {t:"Alege locația în care așezi marfa.",s:"#op_loc",n:"Am ales locația"},
    {t:"Scrie câte bucăți ai primit.",s:"#op_qty",n:"Am scris cantitatea"},
    {t:"Dacă ai, scrie avizul la referință și lotul. Verifică data.",s:"#op_lot",n:"Mai departe"},
    {t:"Apasă „Recepție marfă”.",s:'[onclick^="submitOp("]',post:/^POST .api.inventory.receive$/}]},
  {id:"cmd_noua",g:"Comenzi",v:["orders","orders_supplier","orders_client"],r:"gestionar_sef",t:"Creez o comandă",end:"Comanda e creată. O găsești în lista de comenzi.",
    go:function(){ pgView("orders"); orderForm(); },s:[
    {t:"Alege tipul: „Intrare” dacă primești marfă, „Ieșire” dacă trimiți.",s:"#of_type",n:"Am ales"},
    {t:"Alege partenerul: furnizorul la intrare, clientul la ieșire.",s:"#of_partner",n:"Am ales"},
    {t:"Alege produsul, apoi scrie cantitatea și unitatea.",s:"#of_lines",d:function(){ return orderLines.some(function(l){ return l.product_id; }); }},
    {t:"Verifică cantitatea. Pentru alt produs apasă „Adaugă linie”.",s:"#of_lines",n:"Am pus tot"},
    {t:"Apasă „Creează comanda”.",s:'[onclick="ofSubmit()"]',post:/^POST .api.orders$/}]},
  {id:"cmd_pregatire",g:"Comenzi",v:["orders","orders_client"],r:"operator",t:"Pregătesc o comandă de trimis",end:"Comanda e pregătită și marfa rezervată. Stocul scade când confirmi plecarea.",
    go:function(){ _opk=null; orderFilter="outbound"; go("orders"); },s:[
    {t:function(){ return _opk&&_opk.order.status==="prepared"&&!el("ord")?"Comanda asta e deja pregătită. Întoarce-te la comenzi și alege una confirmată.":"Alege o comandă „confirmată” și apasă „Procesează” în dreptul ei."; },s:function(){ return el("ord")?"#ord":'[onclick="go(\\'orders\\')"].sm'; },d:function(){ return pgOpk(false); }},
    {t:"Adună marfa din raft. La fiecare produs apasă „Adaugă” sau „Toate”, apoi bifează „Pus în colet”.",s:function(){ return pgCard('[id^="opkq_"]')||pgCard('#main input[type="checkbox"]:not(:checked)')||'[onclick="opkFillAll()"]'; },d:function(){ return !!el("opk_loc"); }},
    {t:"Alege locația din care ai luat marfa.",s:"#opk_loc",n:"Am ales locația"},
    {t:"Apasă „Pregătește”. Marfa se rezervă pentru comanda asta.",s:'[onclick="opkComplete()"]',post:/^POST .api.orders.[0-9]+.complete$/}]},
  {id:"cmd_plecare",g:"Comenzi",v:["departures","orders"],r:"operator",t:"Confirm că marfa a plecat",end:"Comanda e finalizată și stocul a scăzut.",
    go:function(){ go("departures"); },s:[
    {t:function(){ return pgVis('#dep_view button[onclick^="departView("]')?"Găsește comanda încărcată și apasă „Marfa a plecat”.":"Nicio comandă nu e pregătită de plecare. Întâi pornește „Pregătesc o comandă de trimis”."; },s:"#dep_view",d:function(){ return !!pgVis("#modalSave"); }},
    {t:"Verifică numărul comenzii și confirmă. Stocul scade definitiv.",s:"#modalSave",post:/^POST .api.orders.[0-9]+.depart$/}]},
  {id:"exp_palet",g:"Comenzi",v:["ship","pallets"],r:"operator",t:"Trimit un palet sau un colet",end:"Paletul a fost expediat și stocul a scăzut.",
    go:function(){ window._psShip=null; pgView("ship"); palletShipUI(); },s:[
    {t:"Scanează codul de pe palet sau scrie-l și apasă Enter.",s:"#ps_code",d:function(){ return !!pgVis('[onclick="palShipConfirm()"]'); }},
    {t:"Trimiți tot? Lasă cantitățile așa. Dacă pleacă doar o parte, schimbă-le.",s:"#ps_res table",n:"Cantitățile sunt bune"},
    {t:"Apasă „Expediază”.",s:'[onclick="palShipConfirm()"]',d:function(){ return !!pgVis("#modalSave"); }},
    {t:"Verifică și confirmă expedierea.",s:"#modalSave",post:/^POST .api.pallets.[0-9]+.ship$/}]},
  {id:"cmr",g:"Comenzi",v:["cmr"],r:"operator",t:"Fac un CMR",end:"CMR-ul e salvat și s-a deschis pentru printare.",
    go:function(){ pgView("cmr"); cmrForm(); },s:[
    {t:"Scrie expeditorul: nume și adresă.",s:"#cmr_sender_name",f:"cmr_sender_name"},
    {t:"Scrie destinatarul: nume și adresă.",s:"#cmr_consignee_name",f:"cmr_consignee_name"},
    {t:"Completează locul de descărcare, locul și data încărcării.",s:"#cmr_delivery",n:"Mai departe"},
    {t:"Descrie marfa: ce este, câte colete și greutatea.",s:"#cmr_goods",f:"cmr_goods"},
    {t:"Verifică transportatorul, numărul mașinii și șoferul.",s:"#cmr_auto",n:"Mai departe"},
    {t:"Apasă „Salvează”. Se deschide foaia de printat.",s:'[onclick="cmrSave(0)"]',post:/^POST .api.cmr$/}]},
  {id:"mutare",g:"Depozit",v:["transfer","locations"],r:"operator",t:"Mut marfă în altă locație",end:"Marfa e mutată. Stocul total a rămas același.",
    go:function(){ go("transfer"); },s:[
    {t:"Scanează codul de bare sau alege produsul din listă.",s:"#op_prod",n:"Am ales produsul"},
    {t:"Alege locația din care iei marfa.",s:"#op_from",n:"Am ales"},
    {t:"Alege locația în care o duci.",s:"#op_to",d:function(){ var a=el("op_from"),b=el("op_to"); return !!(a&&b&&b.value&&a.value!==b.value); }},
    {t:"Scrie câte bucăți muți.",s:"#op_qty",n:"Am scris cantitatea"},
    {t:"Apasă „Transfer între locații”.",s:'[onclick^="submitOp("]',post:/^POST .api.inventory.transfer$/}]},
  {id:"etichete",g:"Depozit",v:["labels"],r:"operator",t:"Tipăresc etichete",end:"Etichetele sunt trimise la printat.",
    go:function(){ go("labels"); },s:[
    {t:"Pentru ce faci etichete? Alege „Produse”, „Locații” sau „Paleți”.",s:"#lb_tp",n:"Am ales"},
    {t:"Bifează în listă ce vrei să tipărești. Te poți ajuta de căutare.",s:"#lb_list",d:function(){ return Object.keys(_lblSel).length>0; }},
    {t:"Alege dimensiunea etichetei și câte copii vrei.",s:"#lb_size",n:"Am ales"},
    {t:"Apasă „Generează etichete”.",s:'[onclick="lblGenerate()"]',d:function(){ return !!pgVis('[onclick="lblPrint()"]'); }},
    {t:"Uită-te la previzualizare, apoi apasă butonul de printare.",s:'[onclick="lblPrint()"]',n:"Am printat"}]},
  {id:"locatie",g:"Depozit",v:["locations"],r:"gestionar_sef",t:"Adaug o locație",end:"Locația e creată și poți pune marfă în ea.",
    go:function(){ go("locations"); locationForm(); },s:[
    {t:"Scrie codul locației: zonă, raft, nivel. De exemplu A-01-03.",s:"#l_code",f:"l_code"},
    {t:"Alege depozitul și scrie câți paleți încap.",s:"#l_cap",n:"Mai departe"},
    {t:"Apasă „Salvează”.",s:"#modalSave",post:/^POST .api.locations$/}]},
  {id:"produs",g:"Produse și conturi",v:["products","products_clients","products_consumabile"],r:"gestionar_sef",t:"Adaug un produs",end:"Produsul e în gestiune. Acum îl poți recepționa.",
    go:function(){ go("products"); productForm(); },s:[
    {t:"Scanează codul de bare. Dacă produsul nu are, lasă gol și primește un cod intern.",s:"#p_barcode",n:"Mai departe"},
    {t:"Scrie numele produsului.",s:"#p_name",f:"p_name"},
    {t:"Alege clientul care deține marfa. Pentru marfa firmei lasă „intern”.",s:"#p_client",n:"Am ales"},
    {t:"Scrie câte bucăți intră într-o cutie mică și câte cutii mici într-una mare.",s:"#p_pcs_inner",n:"Mai departe"},
    {t:"Apasă „Salvează”.",s:"#modalSave",post:/^POST .api.products$/}]},
  {id:"client",g:"Produse și conturi",v:["clients"],r:"admin",t:"Adaug un client și contul lui de portal",end:"Contul e creat. Dă-i clientului emailul și parola, ca să intre în portal.",
    go:function(){ go("clients"); clientForm(); },s:[
    {t:"Scrie numele firmei.",s:"#cl_name",f:"cl_name"},
    {t:"Completează CUI-ul, adresa, emailul și telefonul, dacă le ai.",s:"#cl_cui",n:"Mai departe"},
    {t:"Apasă „Salvează”.",s:"#modalSave",post:/^POST .api.clients$/},
    {t:"Clientul e salvat. Apasă „Conturi” în dreptul lui.",s:"#cln",d:function(){ return !!el("cu_name"); }},
    {t:"Scrie numele persoanei care va folosi portalul.",s:"#cu_name",f:"cu_name"},
    {t:"Scrie emailul cu care se conectează.",s:"#cu_email",f:"cu_email"},
    {t:"Alege o parolă pentru cont.",s:"#cu_pass",f:"cu_pass"},
    {t:"Apasă „Creează cont”.",s:"#modalSave",post:/^POST .api.clients.[0-9]+.users$/}]},
  {id:"angajat",g:"Produse și conturi",v:["users"],r:"admin",t:"Adaug un angajat",end:"Contul e creat. Pentru terminalul Zebra apasă „QR conectare” în dreptul lui.",
    go:function(){ go("users"); userForm(); },s:[
    {t:"Scrie numele angajatului.",s:"#u_name",f:"u_name"},
    {t:"Scrie emailul cu care se conectează.",s:"#u_email",f:"u_email"},
    {t:"Alege rolul. „User Zebra” lucrează în depozit, „Gestionar șef” se ocupă și de comenzi, „Admin” poate tot.",s:"#u_role",n:"Am ales rolul"},
    {t:"Pune o parolă de început.",s:"#u_pass",f:"u_pass"},
    {t:"Apasă „Salvează”.",s:"#modalSave",post:/^POST .api.users$/}]},
  {id:"c_marfa",g:"Marfa mea",c:1,v:["supply","supply_new"],t:"Trimit marfă la depozit",end:"Am primit anunțul. Când sosește marfa o numărăm și o vezi în stocul tău.",
    go:function(){ supplyNew(); },s:[
    {t:"Alege produsul, scrie cantitatea și apasă „Adaugă”. Dacă nu e în listă, scrie-i numele la „produs nou”.",s:"#sup_prod",d:function(){ return supLines.length>0; }},
    {t:"Mai trimiți și alte produse? Adaugă-le la fel.",s:"#sup_lines",n:"Am pus tot"},
    {t:"Scrie de unde vine marfa și un contact, ca să știm cu cine vorbim.",s:"#sup_origin",n:"Mai departe"},
    {t:"Pune avizul sau AWB-ul și data la care crezi că ajunge.",s:"#sup_date",n:"Mai departe"},
    {t:"Scrie la observații câte bucăți sunt într-o cutie. Ne ajută la numărat.",s:"#sup_note",n:"Mai departe"},
    {t:"Verifică lista și apasă „Trimite aprovizionarea”.",s:'[onclick="supplySubmit()"]',post:/^POST .api.portal.supply$/}]},
  {id:"c_sosit",g:"Marfa mea",c:1,v:["supply","pallets"],t:"Verific ce a ajuns din marfa trimisă",end:"Dacă ceva nu se potrivește, spune-ne codul trimiterii.",
    go:function(){ pgo("supply"); },s:[
    {t:function(){ return pgVis('#psup button[onclick^="supplyView("]')?"Apasă „Vezi” în dreptul trimiterii.":"Nu ai încă nicio trimitere. Pornește „Trimit marfă la depozit”."; },s:"#psup",d:function(){ return !!pgVis("#modalBody table"); }},
    {t:"„Anunțat” este ce ai trimis, „Recepționat” este ce am numărat noi. Dacă numerele diferă, lipsește sau e în plus.",s:"#modalBody table",n:"Am înțeles"}]},
  {id:"c_comanda",g:"Comenzile mele",c:1,v:["orders","order_new","stock"],t:"Trimit o comandă unui client de-al meu",end:"Comanda a ajuns la noi și marfa e rezervată. O urmărești în „Comenzile mele”.",
    go:function(){ portalOrderNew(); },s:[
    {t:"Scrie numele sau firma care primește marfa.",s:"#o_rname",f:"o_rname"},
    {t:"Scrie strada și numărul.",s:"#o_raddr",f:"o_raddr"},
    {t:"Pune și telefonul, orașul, județul și codul poștal, pentru livrare.",s:"#o_rphone",n:"Mai departe"},
    {t:"Alege produsul, scrie cantitatea și apasă „Adaugă”.",s:"#o_prod",d:function(){ return porderLines.length>0; }},
    {t:function(){ return porderLines.some(function(l){ return l.quantity>l.avail; })?"Ai cerut mai mult decât e disponibil la un produs. Scoate-l cu ✕ și pune altă cantitate.":"Mai pui și alte produse? Adaugă-le la fel."; },s:"#o_lines",n:"Am pus tot"},
    {t:"Verifică adresa și produsele, apoi apasă „Trimite comanda”.",s:'[onclick="porderSubmit()"]',post:/^POST .api.portal.orders$/}]},
  {id:"c_anulare",g:"Comenzile mele",c:1,v:["orders"],t:"Anulez o comandă",end:"Comanda e anulată și marfa e din nou disponibilă.",
    go:function(){ pgo("orders"); },s:[
    {t:"Apasă pe comanda pe care vrei să o anulezi.",s:"#pord",d:function(){ return !!pgVis("#modalBody"); }},
    {t:function(){ return pgVis("#modalBody .danger")?"Verifică dacă e comanda bună, apoi apasă „Anulează comanda”.":"Comanda asta nu se mai poate anula: a plecat sau e deja anulată. Închide fereastra și alege alta."; },s:function(){ return pgVis("#modalBody .danger")||"#modalSave"; },d:function(){ return !!pgVis("#modalSave.danger"); }},
    {t:"Confirmă anularea.",s:"#modalSave",post:/^POST .api.portal.orders.[0-9]+.cancel$/}]},
  {id:"c_raport",g:"Comenzile mele",c:1,v:["orders","movements"],t:"Scot un raport de comenzi",end:"Pentru stoc găsești „Export CSV” în pagina „Stocul meu”.",
    go:function(){ pgo("orders"); },s:[
    {t:"Alege perioada: săptămâna, luna sau datele tale.",s:"#prep_from",n:"Am ales perioada"},
    {t:"Apasă „Export CSV” pentru Excel sau „Raport PDF” pentru printat.",s:'[onclick="pReportCsv()"]',n:"Am raportul"}]}
];
var pgT=null, pgTm=null, pgObs=null;
/* Deschide cadrul paginii fără lista ei, pentru formularele care îi iau locul. */
function pgView(v){ view=v; try{ if((location.hash||"")!=="#"+v){ suppressHash=true; location.hash=v; } }catch(e){} renderApp(); }
function pgMine(){ var c=me&&me.kind==="client"; return PG_OPS.filter(function(o){ return c?o.c:(!o.c&&can(o.r)); }); }
function pgSoon(ms){ if(!pgT) return; clearTimeout(pgTm); pgTm=setTimeout(pgTick,typeof ms==="number"?ms:110); }
window.pgStart=function(id){
  var o=pgMine().find(function(x){ return x.id===id; }); if(!o) return;
  closeModal(); var bp=el("botpanel"); if(bp) bp.classList.remove("open");
  pgT={o:o,i:0,ack:{},miss:0,seen:null}; o.go();
  if(!pgObs){ pgObs=new MutationObserver(function(){ pgSoon(); }); pgObs.observe(document.body,{childList:true,subtree:true});
    ["change","focusout","click","input"].forEach(function(e){ document.addEventListener(e,pgSoon,true); }); }
  document.body.classList.add("pgon"); pgTick();
};
window.pgStop=function(){
  pgT=null; clearTimeout(pgTm); if(pgObs){ pgObs.disconnect(); pgObs=null; ["change","focusout","click","input"].forEach(function(e){ document.removeEventListener(e,pgSoon,true); }); }
  var c=el("pgtour"); if(c) c.remove(); pgMark(null); document.body.classList.remove("pgon"); if(me&&me.kind==="client") pgRender();
};
/* Apelată din api() după un răspuns reușit. */
function pgApi(call){
  if(!pgT) return; var s=pgT.o.s[pgT.i];
  if(s&&s.post&&s.post.test(call)){ pgT.ack[pgT.i]=1; pgSoon(250); }
}
function pgDone(s){ if(s.f){ var e=el(s.f); return !!(e&&e.value.trim()&&document.activeElement!==e); } return !!(s.d&&s.d()); }
function pgFind(s){ return pgVis(typeof s.s==="function"?s.s():s.s); }
function pgMark(e){ var o=document.querySelectorAll(".pgt"); for(var i=0;i<o.length;i++) if(o[i]!==e) o[i].classList.remove("pgt"); if(e) e.classList.add("pgt"); }
function pgTick(){
  if(!pgT) return; var T=pgT, L=T.o.s, e=null, j;
  while(T.i<L.length&&(T.ack[T.i]||pgDone(L[T.i]))) T.i++;
  if(T.i<L.length){
    e=pgFind(L[T.i]);
    if(e) T.miss=0;
    else {
      if(!T.miss){ T.miss=Date.now(); }
      if(Date.now()-T.miss<1200){ pgSoon(300); return; }
      /* ținta a dispărut: ne întoarcem la ultimul pas care se vede și nu e făcut */
      for(j=T.i-1;j>=0&&!L[j].post;j--) if(!pgDone(L[j])&&(e=pgFind(L[j]))) break;
      if(e){ for(var k=j;k<L.length;k++) delete T.ack[k]; T.i=j; T.miss=0; }
    }
  }
  pgMark(e); pgCardShow(T,L,e);
}
function pgCardShow(T,L,e){
  var fin=T.i>=L.length, s=L[T.i], c=el("pgtour"), h;
  if(!c){ c=document.createElement("div"); c.id="pgtour"; c.setAttribute("role","status"); c.onmousedown=function(ev){ ev.preventDefault(); }; document.body.appendChild(c); }
  if(fin) h=pgImg("gata",74)+'<div class="pgx"><b>Gata!</b><p>'+esc(T.o.end)+'</p><div class="row"><button class="sm" onclick="pgStop()">Închide</button><button class="ghost sm" onclick="pgStart(\\''+T.o.id+'\\')">Încă o dată</button><button class="ghost sm" onclick="pgStop();pgHelp()">Altă operațiune</button></div></div>';
  else if(!e) h=pgImg("salut",74)+'<div class="pgx"><b>'+esc(T.o.t)+'</b><p>Ai ieșit din pagina în care lucram. Vrei să o luăm de la început?</p><div class="row"><button class="sm" onclick="pgStart(\\''+T.o.id+'\\')">De la început</button><button class="ghost sm" onclick="pgStop()">Oprește</button></div></div>';
  else h=pgImg("arata",74)+'<div class="pgx"><small>'+esc(T.o.t)+' · pasul '+(T.i+1)+' din '+L.length+'</small><i><u style="width:'+Math.round(T.i/L.length*100)+'%"></u></i><p>'+esc(typeof s.t==="function"?s.t():s.t)+'</p><div class="row">'
    +((s.n||s.f)?'<button class="sm" onclick="pgNext()">'+esc(s.n||"Mai departe")+'</button>':'')+'<button class="ghost sm" onclick="pgStop()">Oprește</button></div></div>';
  if(c._h!==h){ c._h=h; c.innerHTML=h; }
  var key=T.i+(e?"":"x"); if(T.seen!==key||T.el!==e){ T.seen=key; T.el=e; if(e){ e.scrollIntoView({block:"center"}); pgPlace(); setTimeout(pgPlace,300); } else c.className=""; }
}
/* Cardul se mută sus dacă ar acoperi locul unde trebuie apăsat. */
function pgPlace(){
  var c=el("pgtour"), e=pgT&&pgT.el; if(!c||!e||!e.isConnected) return; c.className="";
  var a=e.getBoundingClientRect(), b=c.getBoundingClientRect(), hit=function(b){ return a.left<b.right+8&&a.right>b.left-8&&a.top<b.bottom+8&&a.bottom>b.top-8; };
  if(hit(b)){ c.className="up"; if(hit(c.getBoundingClientRect())&&a.height>innerHeight/2) c.className=""; }
}
window.pgNext=function(){
  if(!pgT) return; var s=pgT.o.s[pgT.i]; if(!s) return;
  if(s.f){ if(document.activeElement) document.activeElement.blur(); if(!pgDone(s)){ toast("Completează întâi câmpul evidențiat","bad"); var e=el(s.f); if(e) e.focus(); return; } }
  else pgT.ack[pgT.i]=1;
  pgTick();
};
function pgOpList(){
  var l=pgMine(), here=me.kind==="client"?pgPage:view, a=l.filter(function(o){ return o.v.indexOf(here)>=0; }), h="", g="";
  function b(o){ return '<button class="ghost" onclick="pgStart(\\''+o.id+'\\')">'+esc(o.t)+'</button>'; }
  if(a.length&&a.length<l.length){ h+='<h3>Pe pagina asta</h3>'+a.map(b).join(""); l=l.filter(function(o){ return a.indexOf(o)<0; }); }
  l.forEach(function(o){ if(o.g!==g){ g=o.g; h+='<h3>'+esc(g)+'</h3>'; } h+=b(o); });
  return h;
}

/* ---------------- App shell ---------------- */
var NAV = [
  ["dashboard","Dashboard","user_zebra"],
  ["stock","Stoc","user_zebra"],
  { label:"Gestiuni", items:[ ["products","Toate produsele","user_zebra"], ["products_clients","Produse clienți","gestionar_sef"], ["products_consumabile","Consumabile depozit","user_zebra"] ] },
  { label:"Depozit", items:[ ["warehouses","Gestiuni (depozite)","gestionar_sef"], ["locations","Locații","user_zebra"], ["pallets","Paleți","user_zebra"], ["boxes","Cutii (fizice)","user_zebra"] ] },
  { label:"Operațiuni", items:[ ["receive","Recepție","user_zebra"], ["ship","Expediere","user_zebra"], ["transfer","Transfer","user_zebra"], ["labels","Etichete","user_zebra"], ["printstation","Imprimare","user_zebra"], ["labeleditor","Editor etichetă","gestionar_sef"] ] },
  { label:"Comenzi", items:[ ["orders_supplier","Comenzi furnizor","gestionar_sef"], ["orders_client","Comenzi client","gestionar_sef"], ["orders_drafts","Ciorne","gestionar_sef"], ["returns_supplier","Retur furnizor","gestionar_sef"], ["returns_client","Retur client","gestionar_sef"], ["orders","Toate comenzile","user_zebra"] ] },
  ["cmr","CMR (transport)","gestionar_sef"],
  { label:"Clienți & parteneri", items:[ ["clients","Clienți","gestionar_sef"], ["partners","Parteneri","gestionar_sef"] ] },
  ["movements","Mișcări","gestionar_sef"],
  ["replenishment","Necesar aprovizionare","gestionar_sef"],
  ["reports","Rapoarte","gestionar_sef"],
  ["commercial","Comercial","gestionar_sef"],
  ["services","Servicii","admin"],
  ["users","Utilizatori","admin"],
  ["settings","Setări site","admin"],
  ["backup","Backup","admin"],
  ["mobileapp","Aplicația de mobil","user_zebra"],
  ["tutorial","Tutorial / Ghid","user_zebra"]
];

function navLink(item){
  return '<a class="nav'+(view===item[0]?' active':'')+'" href="#" onclick="go(\\''+item[0]+'\\');return false">'+esc(item[1])+'</a>';
}
function renderApp(){
  var nav = NAV.map(function(n){
    if(Array.isArray(n)){ return can(n[2]) ? navLink(n) : ""; }
    var kids = n.items.filter(function(it){ return can(it[2]); });
    if(!kids.length) return "";
    var open = kids.some(function(it){ return it[0]===view; });
    return '<details class="navgroup"'+(open?' open':'')+'><summary>'+esc(n.label)+'</summary>'+kids.map(navLink).join("")+'</details>';
  }).join("");
  document.getElementById("root").innerHTML =
    '<div id="app">'
    + '<div class="mtop"><button class="burger" onclick="toggleMenu()" aria-label="Meniu">'+svgIcon("menu")+'</button><img src="/assets/logo.png" alt="WSD Logistics"></div>'
    + '<div class="drawer-bg" onclick="closeMenu()"></div>'
    + '<aside>'
    + '<div style="padding:10px 12px 14px"><img src="/assets/logo.png" alt="WSD Logistics" style="width:100%;max-width:150px;display:block"></div>'
    + nav
    + '<button class="ghost sm" style="margin:8px 6px 2px" onclick="scanCamera(handleScanResult)">📷 Scanează</button>'
    + '<div style="flex:1"></div>'
    + '<div class="muted" style="padding:8px 12px;font-size:12px">'+esc(me.name)+'<br><span class="pill mut">'+esc(roleLabel(me.role))+'</span> <span class="muted" style="font-size:10px">'+APP_VERSION+'</span></div>'
    + '<button class="ghost sm" onclick="logout()">Ieșire</button>'
    + '</aside><main id="main"></main>'
    + '</div>';
  ensureBot();
}
// Widgetul asistent trăiește pe <body>, în afara #root — ca să NU se piardă conversația
// când navighezi (go() rescrie #root). Îl creăm o singură dată.
function ensureBot(){
  if(document.getElementById("botpanel")) return;
  var w=document.createElement("div");
  w.innerHTML='<button class="pgfab lib" onclick="pgHelp(this)" title="Ai nevoie de ajutor?" aria-label="Paletel, asistentul">'+pgFig()+'</button>'
    + '<div class="botpanel" id="botpanel">'
    + '<div class="bothead"><span>Întreabă-l pe Paletel</span><button onclick="botToggle()" style="background:transparent;border:none;color:#fff;font-size:18px;cursor:pointer" aria-label="Închide">✕</button></div>'
    + '<div class="botbody" id="botbody"></div>'
    + '<div class="botchips" id="botchips"></div>'
    + '<div class="botfoot"><input id="bot_in" placeholder="Întreabă ceva…" onkeydown="if(event.key===\\'Enter\\'){event.preventDefault();botSend();}"><button onclick="botSend()">Trimite</button></div>'
    + '</div>';
  while(w.firstChild) document.body.appendChild(w.firstChild);
}
window.botToggle = function(){
  var p=el("botpanel"); if(!p) return;
  p.classList.toggle("open");
  if(p.classList.contains("open")){
    if(!p.dataset.init){ p.dataset.init="1";
      botAdd("a","Salut! Sunt Paletel. Întreabă-mă despre comenzi, produse, stoc sau bani — răspund doar din datele platformei.");
      botChips(["Cum merge?","Câte comenzi sunt?","Câte produse în stoc?","Ce trebuie comandat?"]);
    }
    var i=el("bot_in"); if(i) i.focus();
  }
};
function botAdd(who,text){ var b=el("botbody"); if(!b) return; var d=document.createElement("div"); d.className="botmsg "+who; d.textContent=text; b.appendChild(d); b.scrollTop=b.scrollHeight; return d; }
// link-uri către pagina din platformă: butoane care navighează (go) și închid panoul
function botNav(list){
  if(!list||!list.length) return;
  var b=el("botbody"); if(!b) return;
  var d=document.createElement("div"); d.className="botchips"; d.style.padding="0"; d.style.alignSelf="flex-start"; d.style.maxWidth="95%";
  d.innerHTML=list.map(function(n){ return '<button class="botchip" style="background:var(--brand);color:#fff;border-color:var(--brand)" onclick="botGo(\\''+esc(n.view)+'\\')">'+esc(n.label)+'</button>'; }).join("");
  b.appendChild(d); b.scrollTop=b.scrollHeight;
}
window.botGo = function(v){ go(v); };
function botChips(list){ var c=el("botchips"); if(!c) return; c.innerHTML=(list||[]).map(function(s){return '<button class="botchip" onclick="botAsk(this.textContent)">'+esc(s)+'</button>';}).join(""); }
window.botAsk = function(q){ var i=el("bot_in"); if(i) i.value=q; if(String(q).indexOf("<")>=0){ if(i) i.focus(); return; } botSend(); };
window.botSend = function(){
  var i=el("bot_in"); if(!i) return; var q=(i.value||"").trim(); if(!q) return;
  botAdd("u",q); i.value=""; botChips([]);
  var pending=botAdd("a","…");
  api("POST","/api/assistant",{question:q}).then(function(d){ if(pending) pending.remove(); botAdd("a",d.answer||"—"); botNav(d.nav); botChips(d.suggestions||[]); })
    .catch(function(e){ if(pending) pending.remove(); botAdd("a","Eroare: "+(e.message||e)); });
};

var HELP = {
  dashboard: ["Ce vezi aici", "<p>Panoul general al depozitului.</p><ul><li><b>Cardurile de sus</b>: produse active, locații, unități în stoc, comenzi deschise și câte produse sunt sub prag.</li><li><b>Graficul</b>: intrările (verde) și ieșirile (roșu) din ultimele 7 zile.</li><li><b>Jos</b>: comenzi recente și produsele care trebuie reaprovizionate.</li></ul>"],
  stock: ["Ce vezi și cum modifici", "<p>Stocul curent.</p><ul><li><b>Sus</b>: total per produs, cu eticheta «sub prag» dacă e sub nivelul de reaprovizionare.</li><li><b>Jos</b>: detaliu pe fiecare locație.</li><li><b>Export CSV</b>: descarcă stocul.</li></ul><p>Stocul <b>nu</b> se editează direct aici — folosește <b>Recepție</b> (intrare), <b>Expediere</b> (ieșire) sau <b>Transfer</b>.</p>"],
  products: ["Toate produsele", "<p>Catalogul complet (marfă clienți + consumabile interne). Codul principal e <b>EAN-ul</b>; SKU-ul e opțional (auto din EAN).</p><ol><li><b>+ Produs</b> — scanezi/tastezi EAN-ul + numele; la «Client» alegi proprietarul (sau lași «intern»).</li><li><b>⬆ Import Excel</b> — mulți produse deodată dintr-un .xlsx/.csv.</li></ol><p>Sub «Gestiuni» ai și liste separate: <b>Produse clienți</b> și <b>Consumabile depozit</b>.</p>"],
  products_clients: ["Produsele clienților", "<p>Marfa care aparține clienților tăi (are un <b>proprietar</b> setat). Le adaugi la fel ca orice produs, dar la «Client» alegi firma căreia îi aparțin.</p><p>Fiecare client își vede doar produsele lui în portal.</p>"],
  products_consumabile: ["Consumabilele depozitului", "<p>Materialele interne ale depozitului (fără proprietar client): ambalaje, folie, bandă, mănuși etc.</p><p>La adăugare lași câmpul «Client» pe <b>intern (al companiei)</b>.</p>"],
  locations: ["La ce folosesc locațiile", "<p>Rafturile/zonele din depozit (ex: <b>A-01-03</b> = zonă-raft-nivel).</p><ol><li><b>+ Locație</b> — pui un cod unic și <b>Capacitatea</b> (câte spații/paleți încap).</li><li><b>Ocupare</b> — bara arată câți paleți sunt față de capacitate (verde/portocaliu/roșu).</li><li><b>▦ QR</b> = etichetă de raft (o scanezi cu telefonul → vezi stocul din raft).</li></ol>"],
  pallets: ["Paleți: spații, produse și client", "<p>Fiecare palet ocupă un <b>spațiu</b> într-o locație, aparține unui <b>client</b> și conține <b>produse</b>.</p><ol><li><b>+ Palet</b> — pui codul paletului, alegi clientul (proprietar) și locația (spațiul). Adaugi produsele + cantitățile.</li><li>Dacă locația e plină (fără spații libere), plasarea e respinsă.</li><li><b>Vezi</b> — adaugi/scoți produse, muți paletul în altă locație sau îl ștergi.</li></ol><p>Clientul își vede paleții și conținutul lor în portalul lui.</p>"],
  receive: ["Recepție marfă (intrare)", "<p>Adaugă marfă în stoc.</p><ol><li>Scanezi <b>📷</b> sau alegi produsul.</li><li>Alegi <b>locația</b> unde pui marfa.</li><li>Pui <b>cantitatea</b> (opțional o referință, ex: nr. aviz).</li><li>Apeși <b>Recepție</b>.</li></ol><p>Stocul crește și se înregistrează în <b>Mișcări</b>.</p>"],
  ship: ["Expediere (ieșire)", "<p>Scoate marfă din stoc.</p><ol><li>Scanezi <b>📷</b> sau alegi produsul.</li><li>Alegi <b>locația</b> din care iese marfa.</li><li>Pui <b>cantitatea</b> → <b>Expediază</b>.</li></ol><p>Dacă nu e stoc suficient în locație, operațiunea e <b>respinsă</b>.</p>"],
  transfer: ["Transfer între locații", "<p>Mută marfă dintr-o locație în alta (stocul total rămâne același).</p><ol><li>Alegi produsul.</li><li>Alegi locația <b>sursă</b> și cea <b>destinație</b>.</li><li>Pui cantitatea → <b>Transfer</b>.</li></ol>"],
  orders: ["Comenzi și finalizare", "<p>Comenzi de la <b>furnizori</b> (intrare) și către <b>clienți</b> (ieșire).</p><ol><li><b>+ Comandă</b>: alegi tipul, partenerul și adaugi linii de produse.</li><li>La <b>Vezi</b> o poți <b>Confirma</b>.</li><li><b>Finalizezi</b> alegând o locație — atunci stocul se mișcă automat: recepție (intrare) sau picking (ieșire).</li></ol>"],
  partners: ["Furnizori și clienți", "<p>Aici gestionezi partenerii.</p><ol><li><b>+ Partener</b> → alegi tipul (furnizor/client) și completezi datele.</li></ol><p>Îi folosești când creezi <b>Comenzi</b>. Filtrează cu butoanele de sus.</p>"],
  movements: ["Istoricul mișcărilor", "<p>Jurnalul complet al tuturor mișcărilor de stoc: <b>cine</b>, <b>ce</b>, <b>când</b> și <b>cât</b> (intrare, ieșire, transfer, ajustare).</p><p>Este doar pentru <b>consultare și audit</b> — nu se modifică nimic de aici.</p>"],
  reports: ["Rapoarte disponibile", "<ul><li><b>Stoc pe categorie</b> — cât ai pe fiecare categorie.</li><li><b>Top produse</b> — cele cu cel mai mare rulaj (30 zile).</li><li><b>Sub prag</b> — ce trebuie reaprovizionat (cu <b>Export CSV</b>).</li><li><b>Mișcări pe zi</b> — activitatea zilnică.</li></ul>"],
  clients: ["Clienți de depozitare + conturi portal", "<p>Aici gestionezi clienții pentru care depozitezi marfă (model 3PL).</p><ol><li><b>+ Client</b> — adaugi firma client.</li><li><b>Conturi</b> — creezi login-uri de portal pentru client (nume, email, parolă). Clientul se loghează cu ele și își vede <b>doar marfa lui</b>.</li></ol><p>Ca marfa să apară la un client, la <b>Produse</b> setezi câmpul «Client (proprietar marfă)». Recepția/expedierea funcționează la fel ca pentru marfa internă.</p>"],
  users: ["Utilizatori și roluri (doar admin)", "<ol><li><b>+ Utilizator</b> → nume, email, rol, parolă.</li></ol><p>Roluri: <b>User Zebra</b> (doar execuție — recepție, expediere, transfer, picking, cutii, paleți, inventar; vede stocul și produsele), <b>Gestionar șef</b> (tot operațional + management: produse, clienți, comenzi, retururi, aprovizionare, rapoarte, CMR, bani — fără administrare de sistem), <b>Admin</b> (tot, inclusiv utilizatori, setări site și backup).</p><p>💡 Schimbă-ți parola implicită de admin de aici, la prima folosire.</p>"]
};
function viewHelp(v){
  var h=HELP[v]; if(!h) return "";
  return '<details class="help"><summary>ℹ️ Cum funcționează — '+esc(h[0])+'</summary><div class="help-body">'+h[1]+'</div></details>';
}
// Rolul minim cerut de o vedere (din NAV) + dacă userul curent are acces.
function navRole(v){
  for(var i=0;i<NAV.length;i++){ var n=NAV[i];
    if(Array.isArray(n)){ if(n[0]===v) return n[2]; }
    else if(n.items){ for(var j=0;j<n.items.length;j++){ if(n.items[j][0]===v) return n.items[j][2]; } }
  }
  return null;
}
function navAllowed(v){ var r=navRole(v); return !r || can(r); }

window.go = function(v){
  view=v;
  // reflectă pagina în URL (#pagina) ca refresh-ul să revină aici, nu la dashboard
  try{ var hv=(location.hash||"").replace(/^#/,""); if(hv!==v){ suppressHash=true; location.hash=v; } }catch(e){}
  renderApp(); var f=VIEWS[v]; if(f) f();
  if(HELP[v]){
    var m=el("main"), tb=m&&m.querySelector(".topbar");
    if(tb){ var wrap=document.createElement("div"); wrap.innerHTML=viewHelp(v); var node=wrap.firstChild; if(node) tb.insertAdjacentElement("afterend", node); }
  }
};

function setMain(html){ document.getElementById("main").innerHTML = html; }
window.toggleMenu = function(){ var a=el("app"); if(a) a.classList.toggle("menu-open"); };
window.closeMenu = function(){ var a=el("app"); if(a) a.classList.remove("menu-open"); };
// ── Persoane online (badge sus pe pagină + heartbeat) ──────────────────────
function presNames(){ return (presenceInfo.users||[]).map(function(u){ return u.name+(u.role?(" — "+roleLabel(u.role)):""); }).join(" · "); }
function presInner(){ return '<span class="pres-dot"></span> '+(presenceInfo.count||0)+' online'; }
function updatePresence(){
  if(!me || me.kind==="client") return;
  api("GET","/api/presence").then(function(d){
    presenceInfo={ count:d.count||0, users:d.users||[] };
    var e=el("presTop"); if(e){ e.innerHTML=presInner(); e.title=presNames(); }
  }).catch(function(){});
}
function startPresence(){ if(presTimer) clearInterval(presTimer); updatePresence(); presTimer=setInterval(updatePresence, 45000); }
window.showPresence = function(){
  var list=(presenceInfo.users||[]);
  var body = list.length
    ? '<table><thead><tr><th>Nume</th><th>Rol</th><th>Activ de la</th></tr></thead><tbody>'
      + list.map(function(u){
          var t=""; try{ var dt=new Date(String(u.last_seen).replace(" ","T")+"Z"); if(!isNaN(dt.getTime())) t=dt.toLocaleTimeString("ro-RO",{hour:"2-digit",minute:"2-digit"}); }catch(e){}
          return '<tr><td>'+esc(u.name)+'</td><td><span class="pill mut">'+esc(roleLabel(u.role))+'</span></td><td class="muted">'+esc(t)+'</td></tr>';
        }).join("")
      + '</tbody></table>'
    : '<p class="muted">Nimeni online în acest moment.</p>';
  modal("🟢 Persoane online ("+(presenceInfo.count||0)+")", body, function(){ closeModal(); });
  var s=document.getElementById("modalSave"); if(s) s.textContent="Închide";
};
function topbar(title, right){ return '<div class="topbar"><h1>'+esc(title)+'</h1><div class="row"><span id="presTop"'+(me&&me.kind==="client"?' hidden style="display:none"':'')+' class="pres" title="'+esc(presNames())+'" onclick="showPresence()">'+presInner()+'</span>'+(right||"")+'</div></div>'; }

/* ---------------- Views ---------------- */
var VIEWS = {};

var dashClient = "";
VIEWS.dashboard = function(){
  setMain(topbar("Dashboard") + '<div id="dash">Se încarcă…</div>');
  api("GET","/api/dashboard"+(dashClient?("?client_id="+encodeURIComponent(dashClient)):"")).then(function(d){
    var k=d.kpis;
    var kpis = '<div class="kpis">'
      + kpi(k.products,"Produse active")
      + kpi(k.locations,"Locații")
      + kpi(k.total_units,"Unități în stoc")
      + kpi(k.reserved||0,"Rezervat (comenzi)")
      + kpi(k.open_orders||0,"Comenzi deschise")
      + kpi(k.low_stock,"Sub prag stoc", k.low_stock>0?"bad":"good")
      + '</div>';
    var quick = '<div class="card" style="padding:16px;margin-bottom:16px"><h2 style="margin:0 0 12px">Acces rapid</h2><div class="dgrid">'
      + dashTile("receive","📥","Recepție","user_zebra")
      + dashTile("ship","📤","Expediere","user_zebra")
      + dashTile("departures","🚚","Marfa a plecat","user_zebra")
      + dashTile("transfer","🔄","Transfer","user_zebra")
      + dashTile("orders","📋","Comenzi","user_zebra")
      + dashTile("cmr","📄","CMR","gestionar_sef")
      + dashTile("products","📦","Produse","user_zebra")
      + dashTile("stock","🧮","Stoc","user_zebra")
      + dashTile("locations","🗺️","Locații","user_zebra")
      + dashTile("warehouses","🏭","Gestiuni","gestionar_sef")
      + dashTile("labels","🏷️","Etichete","user_zebra")
      + dashTile("clients","👥","Clienți","gestionar_sef")
      + dashTile("movements","🔁","Mișcări","gestionar_sef")
      + dashTile("replenishment","📈","Aprovizionare","gestionar_sef")
      + dashTile("reports","📊","Rapoarte","gestionar_sef")
      + dashTile("commercial","💼","Comercial","gestionar_sef")
      + dashTile("users","👤","Utilizatori","admin")
      + dashTile("backup","💾","Backup","admin")
      + dashTile("mobileapp","📲","Aplicația de mobil","user_zebra")
      + dashTile("tutorial","📖","Tutorial","user_zebra")
      + '</div></div>';

    // Panou „Marfă pregătită de plecare" — apare doar operatorilor și doar când există comenzi pregătite.
    var prepared = can("operator") ? '<div class="card" id="dash_prepared" style="padding:16px;margin-bottom:16px;display:none"></div>' : '';

    var chart = '<div class="card" style="padding:18px"><h2>Activitate ultimele 7 zile</h2>'
      + '<canvas id="chart" height="220"></canvas>'
      + '<div class="row" style="gap:18px;margin-top:10px;font-size:12.5px">'
      + '<span><span class="pill good">■</span> Intrări</span><span><span class="pill bad">■</span> Ieșiri</span></div></div>';
    var cat = '<div class="card" style="padding:18px"><h2>Stoc pe categorie</h2>'+catBars(d.by_category||[])+'</div>';
    var top = '<div class="g2">'+chart+cat+'</div>';

    var orders = '<div class="card" style="padding:18px"><h2>Comenzi recente</h2>'
      + ((d.recent_orders&&d.recent_orders.length)
        ? '<table><tbody>'+d.recent_orders.map(function(o){
            return '<tr><td><b>'+esc(o.code)+'</b></td><td><span class="pill mut">'+(o.type==="inbound"?"intrare":"ieșire")+'</span></td>'
              +'<td>'+esc(o.partner_name||"—")+'</td><td>'+orderStatusPill(o.status)+'</td></tr>';
          }).join("")+'</tbody></table>'
        : '<div class="muted">Nicio comandă încă</div>')+'</div>';
    var low = '<div class="card" style="padding:18px"><h2>Produse sub prag</h2>'
      + ((d.low_stock_list&&d.low_stock_list.length)
        ? '<table><tbody>'+d.low_stock_list.map(function(p){
            return '<tr><td><b>'+esc(p.sku)+'</b> '+esc(p.name)+'</td><td class="right"><span class="pill bad">'+esc(p.total)+' / '+esc(p.reorder_point)+'</span></td></tr>';
          }).join("")+'</tbody></table>'
        : '<div class="muted">Totul peste prag ✔</div>')+'</div>';
    var bottom = '<div class="g2" style="margin-top:16px">'+orders+low+'</div>';

    // Statistici suplimentare
    var statusMap={draft:["ciornă","#8a94a6"],confirmed:["confirmată","#d99a2b"],prepared:["pregătită","#d99a2b"],completed:["finalizată","#12a150"],cancelled:["anulată","#d64545"]};
    var statusItems=(d.orders_by_status||[]).map(function(r){ var m=statusMap[r.status]||[r.status,"var(--brand)"]; return {label:m[0],value:r.n,color:m[1]}; });
    var statusPanel='<div class="card" style="padding:18px"><h2>Comenzi pe status</h2>'+miniBars(statusItems)+'</div>';
    var m30=d.moves_30||{inbound:0,outbound:0};
    var topHead='<div class="row" style="gap:16px;font-size:12.5px;margin-bottom:8px"><span><span class="pill good">▲</span> Intrări 30z: <b>'+esc(m30.inbound||0)+'</b></span><span><span class="pill bad">▼</span> Ieșiri 30z: <b>'+esc(m30.outbound||0)+'</b></span></div>';
    var topItems=(d.top_products||[]).map(function(r){ return {label:(r.sku?r.sku+" · ":"")+r.name,value:r.moved}; });
    var topPanel='<div class="card" style="padding:18px"><h2>Top produse — rulaj 30 zile</h2>'+topHead+miniBars(topItems)+'</div>';
    var mid='<div class="g2" style="margin-top:16px">'+statusPanel+topPanel+'</div>';
    var clientItems=(d.stock_by_client||[]).map(function(r){ return {label:r.name,value:r.units}; });
    var clientStock = (!dashClient && clientItems.length) ? '<div class="card" style="padding:18px;margin-top:16px"><h2>Stoc pe client</h2>'+miniBars(clientItems)+'</div>' : '';

    var clientPicker = can("operator")
      ? '<div class="card" style="padding:12px;margin-bottom:16px'+(dashClient?';border-left:4px solid var(--brand)':'')+'"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span style="font-weight:600">👥 Client:</span>'
        + '<select id="dash_client" onchange="dashSetClient(this.value)" style="max-width:320px;flex:1;min-width:180px"><option value="">— toți clienții —</option></select>'
        + (dashClient?'<button class="ghost sm" onclick="dashSetClient(\\'\\')">✕ Toți</button> <button class="sm" onclick="clientDetail(Number(\\''+esc(dashClient)+'\\'))">Deschide dosarul</button>':'')
        + '</div><div class="fhint">'+(dashClient?'Dashboard filtrat pe clientul selectat.':'Alege un client ca să filtrezi KPI-urile și graficele pe el.')+'</div></div>'
      : '';
    el("dash").innerHTML = clientPicker + kpis + quick + prepared + top + mid + clientStock + bottom;
    drawChart(d.activity||[]);
    if(can("operator")){ dashLoadPrepared(); dashLoadClients(); }
  }).catch(function(e){ el("dash").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
};
window.dashSetClient = function(v){ dashClient = v||""; VIEWS.dashboard(); };
function dashLoadClients(){
  var sel=el("dash_client"); if(!sel) return;
  api("GET","/api/clients").then(function(d){
    var list=(d.clients||[]).filter(function(c){return c.active;});
    sel.innerHTML='<option value="">— toți clienții —</option>'+list.map(function(c){return '<option value="'+c.id+'"'+(String(c.id)===String(dashClient)?' selected':'')+'>'+esc(c.name)+'</option>';}).join("");
  }).catch(function(){});
}
// Încarcă în Dashboard comenzile pregătite (stoc rezervat) — de aici marchezi „Marfa a plecat".
function dashLoadPrepared(){
  var host=el("dash_prepared"); if(!host) return;
  api("GET","/api/orders?type=outbound&status=prepared").then(function(d){
    var list=d.orders||[];
    if(!list.length){ host.style.display="none"; return; }
    host.style.display="";
    var rows=list.map(function(o){
      var who = o.source==="portal"
        ? esc(o.client_name||"client")+(o.recipient_name?(' <span class="muted">→ '+esc(o.recipient_name)+'</span>'):'')
        : esc(o.partner_name||"—");
      return '<tr><td><b>'+esc(o.code)+'</b></td><td>'+who+'</td>'
        +'<td class="right">'+esc(o.total_qty)+' buc.</td>'
        +'<td class="right"><button class="sm" onclick="dashDepart('+o.id+',\\''+o.code+'\\')">🚚 Marfa a plecat</button></td></tr>';
    }).join("");
    host.innerHTML='<h2 style="margin:0 0 4px">🚚 Marfă pregătită de plecare <span class="pill warn" style="font-size:11px">'+list.length+'</span></h2>'
      +'<div class="muted" style="font-size:12.5px;margin-bottom:10px">Comenzi pregătite (stoc rezervat). Stocul scade când confirmi plecarea.</div>'
      +'<table><tbody>'+rows+'</tbody></table>';
  }).catch(function(){ host.style.display="none"; });
}
window.dashDepart = function(id, code){
  modal("Marfa a plecat — "+esc(code||("#"+id)),
    '<p>Confirmi că marfa comenzii <b>'+esc(code||("#"+id))+'</b> a plecat din depozit?</p>'
    +'<p class="muted" style="font-size:13px">Stocul rezervat se scade acum definitiv, iar comanda devine «finalizată».</p>',
    function(){
      api("POST","/api/orders/"+id+"/depart",{}).then(function(){ closeModal(); toast("Marfa a plecat — stoc actualizat"); dashLoadPrepared(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, a plecat"; sv.className=""; sv.style.display=""; }
};
// Pagină dedicată „Marfa a plecat" (din Acces rapid) — toate comenzile pregătite + buton de plecare.
VIEWS.departures = function(){
  setMain(topbar("Marfa a plecat") + '<div class="card" id="dep_view">Se încarcă…</div>');
  loadDepartures();
};
function loadDepartures(){
  var host=el("dep_view"); if(!host) return;
  api("GET","/api/orders?type=outbound&status=prepared").then(function(d){
    var list=d.orders||[];
    if(!list.length){ host.innerHTML='<div class="muted center" style="padding:24px">Nicio comandă pregătită de plecare.<br><span style="font-size:12.5px">Comenzile apar aici după picking (când marfa e pregătită și rezervată).</span></div>'; return; }
    var rows=list.map(function(o){
      var who = o.source==="portal"
        ? esc(o.client_name||"client")+(o.recipient_name?(' <span class="muted">→ '+esc(o.recipient_name)+'</span>'):'')
        : esc(o.partner_name||"—");
      return '<tr><td><b>'+esc(o.code)+'</b></td><td>'+who+'</td>'
        +'<td class="right">'+esc(o.total_qty)+' buc.</td>'
        +'<td>'+orderStatusPill(o.status)+'</td>'
        +'<td class="right"><button class="sm" onclick="departView('+o.id+',\\''+o.code+'\\')">🚚 Marfa a plecat</button>'
        +' <button class="ghost sm" onclick="orderDetail('+o.id+')">Vezi</button></td></tr>';
    }).join("");
    host.innerHTML='<div class="muted" style="font-size:12.5px;margin-bottom:10px">Comenzi pregătite (stoc rezervat). Când confirmi plecarea, stocul scade definitiv și comanda se finalizează.</div>'
      +'<table><thead><tr><th>Cod</th><th>Client</th><th class="right">Cant.</th><th>Status</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>';
  }).catch(function(e){ host.innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
}
window.departView = function(id, code){
  modal("Marfa a plecat — "+esc(code||("#"+id)),
    '<p>Confirmi că marfa comenzii <b>'+esc(code||("#"+id))+'</b> a plecat din depozit?</p>'
    +'<p class="muted" style="font-size:13px">Stocul rezervat se scade acum definitiv, iar comanda devine «finalizată».</p>',
    function(){
      api("POST","/api/orders/"+id+"/depart",{}).then(function(){ closeModal(); toast("Marfa a plecat — stoc actualizat"); loadDepartures(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, a plecat"; sv.className=""; sv.style.display=""; }
};
function dashTile(v, ic, label, role){
  if(role && !can(role)) return "";
  return '<div class="dtile" onclick="go(\\''+v+'\\')"><span class="di">'+ic+'</span>'+esc(label)+'</div>';
}
function catBars(rows){
  if(!rows.length) return '<div class="muted">Fără stoc</div>';
  var max=1; rows.forEach(function(r){ max=Math.max(max,r.units); });
  return rows.map(function(r){
    var pct=Math.round((r.units/max)*100);
    return '<div class="bar"><div class="bar-h"><span class="bl">'+esc(r.category)+'</span><span class="bv">'+esc(r.units)+'</span></div>'
      +'<div class="bar-t"><div class="bar-f" style="width:'+pct+'%"></div></div></div>';
  }).join("");
}
// Bare orizontale generice: items = [{label, value, color?}]
function miniBars(items){
  if(!items || !items.length) return '<div class="muted">—</div>';
  var max=1; items.forEach(function(r){ max=Math.max(max, Number(r.value)||0); });
  return items.map(function(r){
    var pct=Math.round(((Number(r.value)||0)/max)*100);
    var col=r.color||"var(--brand)";
    return '<div class="bar"><div class="bar-h"><span class="bl">'+esc(r.label)+'</span><span class="bv">'+esc(r.value)+'</span></div>'
      +'<div class="bar-t"><div class="bar-f" style="width:'+pct+'%;background-color:'+col+'"></div></div></div>';
  }).join("");
}
// Etichetă unitate de comandă (cutie/bax) pentru afișare
function uomLabel(uom, n){
  n=Number(n)||0;
  if(uom==="cutie") return n===1?"cutie mică":"cutii mici";
  if(uom==="cutie_mare") return n===1?"cutie mare":"cutii mari";
  if(uom==="bax") return n===1?"bax":"baxuri";
  return "buc";
}
function uomNote(l){
  if(l&&l.uom&&l.uom!=="buc"&&l.uom_qty) return '<div class="muted" style="font-size:11px">comandat: '+esc(l.uom_qty)+' '+uomLabel(l.uom,l.uom_qty)+'</div>';
  return "";
}
function orderStatusPill(s){
  var m={draft:["mut","ciornă"],confirmed:["warn","confirmată"],prepared:["warn","pregătită"],completed:["good","finalizată"],cancelled:["bad","anulată"]};
  var x=m[s]||["mut",s]; return '<span class="pill '+x[0]+'">'+x[1]+'</span>';
}
function kpi(n,l,kind){ return '<div class="card kpi"><div class="n'+(kind?' ':'')+'" '+(kind==="bad"?'style="color:var(--bad)"':'')+'>'+esc(n)+'</div><div class="l">'+esc(l)+'</div></div>'; }

function drawChart(data){
  var c = el("chart"); if(!c) return;
  var ctx = c.getContext("2d"); var W = c.width = c.clientWidth; var H = c.height;
  ctx.clearRect(0,0,W,H);
  if(!data.length){ ctx.fillStyle="#889"; ctx.font="13px system-ui"; ctx.fillText("Nicio mișcare în ultimele 7 zile",10,30); return; }
  var pad=30, bw=(W-pad*2)/data.length, max=1;
  data.forEach(function(d){ max=Math.max(max,d.inbound||0,d.outbound||0); });
  var scale=(H-pad*2)/max;
  data.forEach(function(d,i){
    var x=pad+i*bw, gib=(d.inbound||0)*scale, gob=(d.outbound||0)*scale, w=bw*0.32;
    ctx.fillStyle="#12a150"; ctx.fillRect(x+bw*0.15, H-pad-gib, w, gib);
    ctx.fillStyle="#d64545"; ctx.fillRect(x+bw*0.52, H-pad-gob, w, gob);
    ctx.fillStyle="#889"; ctx.font="10px system-ui"; ctx.textAlign="center";
    ctx.fillText(String(d.day).slice(5), x+bw/2, H-pad+14);
  });
  ctx.strokeStyle="rgba(120,130,150,.3)"; ctx.beginPath(); ctx.moveTo(pad,H-pad); ctx.lineTo(W-pad,H-pad); ctx.stroke();
}

var prodScope = "all";
function productsView(scope, title){
  prodScope = scope;
  var addBtn = can("gestionar_sef") ? '<button onclick="productForm()">+ Produs</button>' : '';
  var impBtn = can("gestionar_sef") ? '<button class="ghost" onclick="importUI()">⬆ Import Excel</button>' : '';
  var exp = '<button class="ghost" onclick="downloadCsv(\\'/api/products/export\\',\\'produse.csv\\')">Export CSV</button>';
  var genBtn = can("gestionar_sef") ? '<button class="ghost" onclick="genMissingBarcodes()">⌗ Coduri interne (lipsă)</button>' : '';
  var bulk = can("gestionar_sef")
    ? '<div class="card" id="pbulk" style="display:none;padding:10px 14px;margin-bottom:12px">'
      + '<div class="row" style="align-items:center;gap:10px">'
      + '<b><span id="pselcount">0</span> produse selectate</b><div class="spacer" style="flex:1"></div>'
      + '<label style="margin:0">Mută la client:</label>'
      + '<select id="pbulk_client" style="max-width:220px"><option value="">— intern (al companiei) —</option></select>'
      + '<button class="sm" onclick="reassignSelected()">Mută</button>'
      + '<button class="sm" onclick="prodPrintSelected()">🖨️ Etichete</button>'
      + (can("admin")?'<button class="danger sm" onclick="deleteSelected()">Șterge selectate</button>':'')
      + '<button class="ghost sm" onclick="pselClear()">Anulează selecția</button>'
      + '</div></div>'
    : '';
  setMain(topbar(title, addBtn+impBtn+genBtn+exp) + '<div class="toolbar"><input id="pq" placeholder="Caută EAN / SKU / nume" oninput="loadProducts()" style="max-width:320px"></div>' + bulk + '<div class="card" id="ptbl">…</div>');
  if(can("operator")){
    api("GET","/api/clients").then(function(d){
      cache.clients = d.clients;
      var sel=el("pbulk_client"); if(sel) sel.innerHTML='<option value="">— intern (al companiei) —</option>'+d.clients.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join("");
    }).catch(function(){});
  }
  loadProducts();
}
VIEWS.products = function(){ productsView("all","Toate produsele"); };
VIEWS.products_clients = function(){ productsView("client","Produse clienți"); };
VIEWS.products_consumabile = function(){ productsView("internal","Consumabile depozit"); };
function ensureXLSX(){
  return new Promise(function(res,rej){
    if(window.XLSX) return res();
    var s=document.createElement("script"); s.src=API+"/vendor/xlsx.js";
    s.onload=function(){ window.XLSX?res():rej(new Error("xlsx")); }; s.onerror=function(){ rej(new Error("xlsx")); };
    document.head.appendChild(s);
  });
}
var _impRows=[];
window.importUI = function(){
  _impRows=[];
  modal("Import produse din Excel / CSV",
    '<div class="muted" style="margin-bottom:10px;font-size:12.5px">Coloane recunoscute (prima linie = antet): <b>cod_bare (EAN)</b>, <b>nume</b>, categorie, um, prag, sku, <b>cantitate</b> (opțional). EAN-ul e codul principal.</div>'
    + '<div class="field"><label>Fișier (.xlsx / .xls / .csv)</label><input id="imp_file" type="file" accept=".xlsx,.xls,.csv">'+fhint("Alege fișierul cu produse. Trebuie să aibă coloane EAN și Nume. Opțional: coloană «cantitate» pentru stoc de deschidere.")+'</div>'
    + '<div class="field"><label>Atribuie toate unui client (opțional)</label><select id="imp_client"><option value="">— intern (al companiei) —</option></select>'+fhint("Clientul căruia îi atribui produsele importate.")+'</div>'
    + '<div class="field"><label>Locație pentru stoc de deschidere (opțional)</label><select id="imp_loc"><option value="">— fără stoc (doar catalog) —</option></select>'+fhint("Dacă fișierul are coloana «cantitate» și alegi o locație, se încarcă și stocul aici. Altfel se importă doar catalogul.")+'</div>'
    + '<div style="margin-bottom:10px"><button class="ghost sm" onclick="downloadProductTemplate()">⬇ Descarcă model Excel</button> <button class="ghost sm" onclick="downloadTemplate()">⬇ Șablon CSV</button></div>'
    + '<div id="imp_preview" class="muted">Alege un fișier ca să vezi previzualizarea.</div>',
    function(){ importDoImport(); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Importă"; sv.disabled=true; }
  api("GET","/api/clients").then(function(d){ if(el("imp_client")) el("imp_client").innerHTML='<option value="">— intern (al companiei) —</option>'+d.clients.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join(""); }).catch(function(){});
  api("GET","/api/locations").then(function(d){ if(el("imp_loc")) el("imp_loc").innerHTML='<option value="">— fără stoc (doar catalog) —</option>'+(d.locations||[]).map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join(""); }).catch(function(){});
  if(el("imp_file")) el("imp_file").onchange=importParseFile;
};
function impGet(row, keys){ for(var k in row){ if(keys.indexOf(String(k).toLowerCase().trim())>=0) return row[k]; } return ""; }
function mapRow(r){
  var barcode = String(impGet(r,["cod_bare","cod bare","cod de bare","barcode","ean","cod ean"])).trim();
  var sku = String(impGet(r,["sku","cod","cod produs","cod_produs"])).trim() || barcode; // SKU auto din EAN
  return {
    sku: sku,
    barcode: barcode,
    name: String(impGet(r,["nume","name","denumire","produs","descriere"])).trim(),
    category: String(impGet(r,["categorie","category"])).trim(),
    unit: String(impGet(r,["um","unit","unitate","unitate de masura"])).trim() || "buc",
    reorder_point: Number(impGet(r,["prag","reorder","reorder_point","stoc minim","prag reorder"]))||0,
    quantity: Math.round(Number(String(impGet(r,["cantitate","cant","qty","quantity","stoc","stoc initial","stoc curent","stoc de deschidere"])).replace(",","."))) || 0
  };
}
window.importParseFile = function(){
  var f=el("imp_file").files[0]; if(!f) return;
  el("imp_preview").textContent="Se citește fișierul…";
  ensureXLSX().then(function(){
    var reader=new FileReader();
    reader.onload=function(e){
      try{
        var wb=XLSX.read(new Uint8Array(e.target.result),{type:"array"});
        var rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:""});
        _impRows=rows.map(mapRow).filter(function(r){ return (r.barcode||r.sku) && r.name; });
        var head=_impRows.slice(0,5).map(function(r){ return '<tr><td><b>'+esc(r.barcode||r.sku)+'</b></td><td>'+esc(r.name)+'</td><td>'+esc(r.category)+'</td><td style="text-align:right">'+(r.quantity||0)+'</td></tr>'; }).join("");
        if(!_impRows.length){ el("imp_preview").innerHTML='<div class="pill bad">Niciun rând valid — verifică să existe coloanele «cod_bare» (EAN) și «nume»</div>'; var s=el("modalSave"); if(s) s.disabled=true; return; }
        var withQty=_impRows.filter(function(r){return r.quantity>0;}).length;
        var totQty=_impRows.reduce(function(a,r){return a+(r.quantity||0);},0);
        el("imp_preview").innerHTML='<div style="margin-bottom:6px"><b>'+_impRows.length+'</b> produse valide (din '+rows.length+' rânduri)'
          +(withQty?(' · <b>'+withQty+'</b> cu cantitate (total '+totQty+' buc)'):'')+'</div>'
          +'<div style="max-height:200px;overflow:auto"><table><thead><tr><th>EAN</th><th>Nume</th><th>Categorie</th><th style="text-align:right">Cant.</th></tr></thead><tbody>'+head+'</tbody></table></div>'
          +(_impRows.length>5?'<div class="muted" style="margin-top:4px">…și încă '+(_impRows.length-5)+'</div>':'')
          +(withQty?'<div class="muted" style="margin-top:6px;font-size:12px">💡 Ca să se încarce și stocul, alege o <b>locație</b> mai sus. Fără locație se importă doar catalogul.</div>':'');
        var s2=el("modalSave"); if(s2) s2.disabled=false;
      }catch(err){ el("imp_preview").innerHTML='<div class="pill bad">Nu am putut citi fișierul</div>'; }
    };
    reader.readAsArrayBuffer(f);
  }).catch(function(){ el("imp_preview").innerHTML='<div class="pill bad">Nu s-a putut încărca cititorul Excel</div>'; });
};
window.importDoImport = function(){
  if(!_impRows.length) return;
  var sv=el("modalSave"); if(sv) sv.disabled=true;
  toast("Se importă "+_impRows.length+" produse…");
  api("POST","/api/products/import",{ products:_impRows, client_id: el("imp_client").value?Number(el("imp_client").value):null, location_id: (el("imp_loc")&&el("imp_loc").value)?Number(el("imp_loc").value):null })
    .then(function(d){ closeModal(); toast("Importat: "+d.created+" adăugate · "+d.skipped+" sărite"+(d.stock_loaded?(" · stoc încărcat pentru "+d.stock_loaded+" produse"):"")); loadProducts(); })
    .catch(function(e){ var s=el("modalSave"); if(s) s.disabled=false; toast(e.message,"bad"); });
};
window.downloadTemplate = function(){
  var csv="cod_bare,nume,categorie,um,prag,sku,cantitate\\r\\n5941234567890,Exemplu produs,Ambalaje,buc,10,,25\\r\\n";
  var blob=new Blob([csv],{type:"text/csv;charset=utf-8"}), url=URL.createObjectURL(blob), a=document.createElement("a");
  a.href=url; a.download="sablon-produse.csv"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
};
window.downloadProductTemplate=function(){
  downloadXlsx([
    ["cod_bare","nume","categorie","um","prag","sku","cantitate"],
    ["5941234567890","Exemplu produs","Ambalaje","buc",10,"",25]
  ], "model-produse.xlsx", "Produse");
};
window.deleteProduct = function(id){
  var p=(cache.products||[]).find(function(x){return x.id===id;});
  var name=p?p.name:("#"+id);
  var code=p?(p.barcode||p.sku):"";
  modal("Confirmă ștergerea definitivă",
    '<p>Sigur vrei să ștergi <b>definitiv</b> produsul <b>'+esc(name)+'</b>'+(code?(' <span class="muted">('+esc(code)+')</span>'):'')+'?</p>'
    +'<p class="pill bad" style="font-size:12.5px;display:block;padding:8px 10px">⚠️ Ștergere permanentă și ireversibilă. Se șterg și stocul, mișcările, liniile de comandă și prezența pe paleți ale acestui produs.</p>',
    function(){
      api("DELETE","/api/products/"+id).then(function(){ closeModal(); toast("Produs șters definitiv"); loadProducts(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, șterge definitiv"; sv.className="danger"; }
};
window.loadProducts = function(){
  var q = el("pq") ? el("pq").value : "";
  var params=[];
  if(q) params.push("q="+encodeURIComponent(q));
  if(prodScope==="client") params.push("owner=client");
  else if(prodScope==="internal") params.push("owner=internal");
  api("GET","/api/products"+(params.length?("?"+params.join("&")):"")).then(function(d){
    cache.products = d.products;
    var rows = d.products.map(function(p){
      var ean = p.barcode || '<span class="muted">— fără EAN —</span>';
      var skuLine = (p.sku && p.sku!==p.barcode) ? '<div class="muted" style="font-size:11.5px">SKU: '+esc(p.sku)+'</div>' : '';
      var owner = p.client_name ? esc(p.client_name) : '<span class="muted">intern</span>';
      var chk = can("operator") ? '<td><input type="checkbox" class="psel" value="'+p.id+'" onclick="pselUpd()" style="width:auto"></td>' : '';
      var hasBc = p.barcode && String(p.barcode).trim();
      var codeBtns = hasBc
        ? '<button class="ghost sm ico" title="Cod de bare" onclick="showBarcode(\\''+esc(p.barcode||p.sku)+'\\',\\''+esc(p.barcode||p.sku)+'\\')">⌗</button>'
          + '<button class="ghost sm ico" title="Cod QR" onclick="showQR(appOrigin()+\\'/#sku=\\'+encodeURIComponent(\\''+esc(p.sku)+'\\'),\\''+esc(p.barcode||p.sku)+'\\')">▦</button>'
        : (can("operator") ? '<button class="ghost sm ico" title="Generează cod de bare" onclick="genProductBarcode('+p.id+')">⌗+</button>' : '<span class="muted">fără cod</span>');
      var stk=Number(p.stock||0), prag=Number(p.reorder_point||0);
      var stkCell=(prag>0&&stk<=prag)?('<span class="pill bad">'+esc(stk)+'</span>'):('<b>'+esc(stk)+'</b>');
      var pbd=packBreakdown(stk, p.pcs_per_inner, p.inner_per_master);
      if(pbd) stkCell+='<div class="muted" style="font-size:10.5px;white-space:nowrap">📦 '+esc(pbd)+'</div>';
      return '<tr>'+chk+'<td><b>'+ean+'</b>'+skuLine+'</td><td>'+esc(p.name)+'</td><td>'+owner+'</td><td>'+esc(p.category||"—")+'</td>'
        + '<td class="right">'+stkCell+'</td>'
        + '<td class="right">'+esc(p.reorder_point)+'</td><td>'+esc(p.unit)+'</td>'
        + '<td>'+(p.active?'<span class="pill good">activ</span>':'<span class="pill mut">inactiv</span>')+'</td>'
        + '<td class="right"><div class="rowacts">'+codeBtns
        + (hasBc && can("operator")?'<button class="ghost sm ico" onclick="prodPrintLabel('+p.id+')" title="Trimite eticheta la imprimantă">🖨️</button><button class="ghost sm ico" onclick="prodLabelPdf('+p.id+')" title="Descarcă eticheta PDF">📄</button>':'')
        + (!p.client_id && can("operator")?'<button class="sm ico" onclick="consumeProduct('+p.id+',\\''+esc(String(p.name).replace(/\\'/g,""))+'\\')" title="Consumat — scade 1 din stoc">➖</button>':'')
        + (can("gestionar_sef")?'<button class="ghost sm ico" onclick="productForm('+p.id+')" title="Editează">✏️</button>':'')
        + (can("admin")?'<button class="danger sm ico" onclick="deleteProduct('+p.id+')" title="Șterge">🗑️</button>':'')
        + '</div></td></tr>';
    }).join("");
    var selTh = can("operator") ? '<th style="width:34px"><input type="checkbox" onclick="pselAll(this)" style="width:auto"></th>' : '';
    var colspan = can("operator") ? 10 : 9;
    el("ptbl").innerHTML = '<div class="tscroll"><table><thead><tr>'+selTh+'<th>EAN (cod bare)</th><th>Nume</th><th>Client</th><th>Categorie</th><th class="right">Stoc</th><th class="right">Prag</th><th>UM</th><th>Status</th><th class="right">Acțiuni</th></tr></thead><tbody>'+(rows||'<tr><td colspan='+colspan+' class="muted center">Niciun produs</td></tr>')+'</tbody></table></div>';
    pselUpd();
  });
};
window.pselAll = function(cb){ var xs=document.querySelectorAll(".psel"); for(var i=0;i<xs.length;i++) xs[i].checked=cb.checked; pselUpd(); };
window.pselClear = function(){ var xs=document.querySelectorAll(".psel"); for(var i=0;i<xs.length;i++) xs[i].checked=false; pselUpd(); };
function pselIds(){ var xs=document.querySelectorAll(".psel:checked"); var out=[]; for(var i=0;i<xs.length;i++) out.push(Number(xs[i].value)); return out; }
window.pselUpd = function(){
  var n=pselIds().length, bar=el("pbulk"), c=el("pselcount");
  if(c) c.textContent=n;
  if(bar) bar.style.display = n>0 ? "block" : "none";
};
window.reassignSelected = function(){
  var ids=pselIds();
  if(!ids.length){ toast("Selectează cel puțin un produs","bad"); return; }
  var sel=el("pbulk_client");
  var clientId = sel && sel.value ? Number(sel.value) : null;
  var clientName = sel && sel.value ? sel.options[sel.selectedIndex].text : "intern (al companiei)";
  modal("Confirmă mutarea",
    '<p>Muți <b>'+ids.length+'</b> produse la <b>'+esc(clientName)+'</b>?</p>',
    function(){
      api("POST","/api/products/reassign",{ ids:ids, client_id:clientId }).then(function(r){
        closeModal(); toast("Am mutat "+r.updated+" produse"); loadProducts();
      }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv) sv.textContent="Da, mută";
};
window.deleteSelected = function(){
  var ids=pselIds();
  if(!ids.length){ toast("Selectează cel puțin un produs","bad"); return; }
  modal("Confirmă ștergerea definitivă",
    '<p>Sigur vrei să ștergi <b>definitiv</b> cele <b>'+ids.length+'</b> produse selectate?</p>'
    +'<p class="pill bad" style="font-size:12.5px;display:block;padding:8px 10px">⚠️ Ștergere permanentă și ireversibilă. Se șterg și stocul, mișcările, liniile de comandă și prezența pe paleți ale acestor produse.</p>',
    function(){
      api("POST","/api/products/bulk-delete",{ ids:ids }).then(function(r){
        closeModal(); toast("Am șters "+r.deleted+" produse"); loadProducts();
      }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, șterge definitiv"; sv.className="danger"; }
};
// Trimite eticheta unui produs (cod de bare + nume) către stația de imprimare.
window.prodPrintLabel = function(id){
  var p=(cache.products||[]).find(function(x){return x.id===id;}); if(!p) return;
  if(!(p.barcode||p.sku)){ toast("Produsul nu are cod","bad"); return; }
  prodPrintDialog([id], false);
};
window.prodPrintSelected = function(){
  var ids=pselIds(); if(!ids.length){ toast("Selectează produse","bad"); return; }
  prodPrintDialog(ids, false);
};
// Dialog comun pentru etichete de produs: Lot (opțional) + copii; data și ora apar automat.
function prodPrintDialog(ids, pdf){
  var copiesField = pdf ? '' : '<div class="field"><label>Copii pe produs</label><input id="pp_copies" type="number" min="1" value="1"></div>';
  modal((pdf?"Etichetă PDF":"Printează etichete ("+ids.length+")"),
    '<div class="field"><label>Lot (opțional)</label><input id="pp_lot" placeholder="ex: LOT 2024-05">'+fhint("Apare pe etichetă alături de data și ora curentă.")+'</div>'+copiesField,
    function(){
      var lot=el("pp_lot")?el("pp_lot").value.trim():"";
      if(pdf){
        var pp=(cache.products||[]).find(function(x){return x.id===ids[0];}); if(!pp){ closeModal(); return; }
        var code=pp.barcode||pp.sku; if(!code){ toast("Produsul nu are cod","bad"); return; }
        var body=[]; if(lot) body.push("Lot: "+lot); body.push(new Date().toLocaleString());
        downloadLabelPdf([pp.name], code, body, "eticheta_"+code+".pdf"); closeModal(); return;
      }
      var copies=el("pp_copies")?Math.max(1,Math.min(50,Number(el("pp_copies").value)||1)):1;
      var n=0;
      ids.forEach(function(id){ var p=(cache.products||[]).find(function(x){return x.id===id;}); if(p&&(p.barcode||p.sku)){ for(var i=0;i<copies;i++){ api("POST","/api/print/jobs",{type:"product", ref_id:id, code:(p.barcode||p.sku), title:p.name, lot:lot||null}).catch(function(){}); } n++; } });
      closeModal(); toast(n+" produse trimise la imprimantă"+(copies>1?(" ("+copies+" copii)"):""));
    });
  var sv=el("modalSave"); if(sv){ sv.textContent=pdf?"Descarcă PDF":"Trimite la imprimantă"; sv.className=""; sv.style.display=""; }
}
// Generează un cod intern EAN-13 pentru un produs fără cod de bare.
window.genProductBarcode = function(id){
  api("POST","/api/products/"+id+"/gen-barcode",{}).then(function(r){
    toast("Cod intern generat: "+(r.product&&r.product.barcode||"")); loadProducts();
  }).catch(function(e){ toast(e.message,"bad"); });
};
// Generează coduri interne pentru toate produsele care nu au cod de bare.
window.genMissingBarcodes = function(){
  modal("Generează coduri interne",
    '<p>Se generează câte un <b>cod de bare intern (EAN-13)</b> pentru toate produsele care nu au cod. Codurile existente nu se modifică.</p>'
    +'<p class="muted" style="font-size:13px">Codurile interne încep cu cifra „2" (interval rezervat uzului intern) și pot fi tipărite/scanate ca orice cod de bare.</p>',
    function(){
      api("POST","/api/products/gen-barcodes",{}).then(function(r){ closeModal(); toast("Coduri generate: "+r.generated); loadProducts(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv) sv.textContent="Generează";
};
// Desparte o cantitate (bucăți) pe niveluri de ambalare: cutii mari + mici + buc.
function packBreakdown(total, pcsInner, innerMaster){
  total=Math.max(0,Math.floor(Number(total)||0));
  pcsInner=Math.floor(Number(pcsInner)||0); innerMaster=Math.floor(Number(innerMaster)||0);
  if(pcsInner<=0) return "";
  var parts=[], rem=total, threeLvl=innerMaster>0;
  if(threeLvl){
    var pcsMaster=pcsInner*innerMaster;
    var masters=Math.floor(rem/pcsMaster); rem=rem%pcsMaster;
    if(masters>0) parts.push(masters+" "+(masters===1?"cutie mare":"cutii mari"));
  }
  var inners=Math.floor(rem/pcsInner); rem=rem%pcsInner;
  if(inners>0) parts.push(inners+" "+(threeLvl?(inners===1?"cutie mică":"cutii mici"):(inners===1?"cutie":"cutii")));
  if(rem>0||!parts.length) parts.push(rem+" buc");
  return parts.join(" + ");
}
window.consumeProduct = function(id, name){
  modal("Consum: "+esc(name||""),
    '<p class="muted" style="font-size:13px">Scade din stoc cantitatea consumată/schimbată. Se ia din locațiile care au stoc.</p>'
    + field("Cantitate consumată","cons_qty","1","","number","Câte bucăți s-au consumat (implicit 1)."),
    function(){
      var q=Number(el("cons_qty").value)||0;
      if(!(q>0)){ toast("Cantitate invalidă","bad"); return; }
      api("POST","/api/inventory/consume",{product_id:id, quantity:q}).then(function(){ closeModal(); toast("Consumat: "+q+" × "+(name||"")); loadProducts(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Confirmă consum"; }
  setTimeout(function(){ if(el("cons_qty")){ el("cons_qty").focus(); el("cons_qty").select(); } },30);
};
window.productForm = function(id){
  var p = id ? cache.products.find(function(x){return x.id===id;}) : {unit:"buc",reorder_point:0,active:1};
  modal((id?"Editează":"Adaugă")+" produs",
    '<div class="field"><label>Cod de bare (EAN) — cod principal</label><div class="row"><input id="p_barcode" style="flex:1" value="'+esc(p.barcode||"")+'" placeholder="scanează / tastează EAN-ul (sau lasă gol)" oninput="bcInfo()"><button type="button" class="ghost" title="Scanează" onclick="scanInto(\\'p_barcode\\',true)">📷</button><button type="button" class="ghost" title="Identifică online" onclick="barcodeLookup()">🔍</button></div>'+fhint("Dacă produsul nu are EAN pe ambalaj, lasă câmpul gol — se generează automat un cod intern (EAN-13).")+'<div id="p_bc_info" class="muted" style="font-size:11.5px;margin-top:4px"></div></div>'
    + field("SKU (opțional — auto din EAN)","p_sku",p.sku||"",id?"disabled":"","text","Cod intern opțional; dacă îl lași gol, se ia din EAN.")
    + field("Nume","p_name",p.name||"","","text","Denumirea clară a produsului (ex: Detergent lichid 2L).")
    + field("Categorie","p_category",p.category||"","","text","Categoria produsului (ex: Alimente, Cosmetice).")
    + '<div class="field"><label>Client (proprietar marfă)</label><select id="p_client"><option value="">— intern (al companiei) —</option></select>'+fhint("Cui aparține marfa: un client sau intern al firmei.")+'</div>'
    + '<div class="row"><div style="flex:1"><label>Furnizor (aprovizionare)</label><select id="p_supplier"><option value="">— fără —</option></select>'+fhint("De la cine comanzi produsul — pentru necesarul de aprovizionare pe furnizor.")+'</div>'
      + '<div style="flex:1">'+field("Cost unitar (lei)","p_cost",(p.cost!=null?p.cost:""),"","number","Costul unei bucăți — pentru valoarea de comandat. Opțional.")+'</div></div>'
    + '<div class="row"><div style="flex:1">'+field("UM","p_unit",p.unit||"buc","","text","Unitatea de măsură (ex: buc, kg, cutie).")+'</div><div style="flex:1">'+field("Prag reorder","p_reorder",p.reorder_point||0,"","number","Sub acest stoc primești alertă de reaprovizionare.")+'</div></div>'
    + '<div class="field" style="margin-bottom:4px"><label style="font-size:12.5px;color:var(--muted)">📦 Ambalare implicită (opțional) — pentru stoc pe cutii</label></div>'
    + '<div class="row"><div style="flex:1">'+field("Bucăți / cutie mică","p_pcs_inner",p.pcs_per_inner||"","","number","Câte bucăți încap într-o cutie mică (ex: 10).")+'</div><div style="flex:1">'+field("Cutii mici / cutie mare","p_inner_master",p.inner_per_master||"","","number","Câte cutii mici încap într-o cutie mare (ex: 6).")+'</div></div>'
    + '<div class="row"><div style="flex:1">'+field("Cod bax (carton)","p_bax_bc",p.bax_barcode||"","","text","Codul de bare de pe bax/carton — diferit de EAN-ul bucății. Scanat la recepție, completează automat cantitatea.")+'</div><div style="flex:1">'+field("Bucăți / bax","p_bax_qty",p.bax_qty||"","","number","Câte bucăți are un bax.")+'</div></div>'
    + '<div class="row" style="align-items:center;gap:16px;margin:6px 0 2px;font-size:13px">'
      + '<label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer"><input type="checkbox" id="p_has_bax"'+(p.has_bax?' checked':'')+'> 📦 Are bax (cutie mare)'
        + (id?' <button type="button" class="ghost sm" style="margin-left:4px" onclick="printBaxSample('+id+')">🖨️ etichetă bax</button>':'')+'</label>'
      + '<label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer"><input type="checkbox" id="p_has_inner"'+(p.has_inner?' checked':'')+'> 🔲 Are cutie (cutie mică)'
        + (id?' <button type="button" class="ghost sm" style="margin-left:4px" onclick="printCutieLabel('+id+')">🖨️ etichetă cutie</button>':'')+'</label>'
    + '</div>'
    + '<div class="fhint" style="margin:0 0 6px">Sistemul generează cod de bare propriu <b>doar pentru bax</b> (la recepție). <b>Cutia</b> poartă codul de bare al produsului. Eticheta de cutie = EAN-ul produsului.</div>'
    + (id?'<div id="p_packs" style="margin-top:6px"></div>':'<div class="fhint">Mai multe configurații (loturi diferite) le adaugi după ce salvezi produsul.</div>'),
    function(){
      var body={ sku:el("p_sku").value, barcode:el("p_barcode").value, name:el("p_name").value, category:el("p_category").value, unit:el("p_unit").value, reorder_point:Number(el("p_reorder").value), client_id: el("p_client").value?Number(el("p_client").value):null, supplier_id: (el("p_supplier")&&el("p_supplier").value)?Number(el("p_supplier").value):null, cost: Number(el("p_cost")&&el("p_cost").value)||null, pcs_per_inner:Number(el("p_pcs_inner").value)||null, inner_per_master:Number(el("p_inner_master").value)||null, bax_barcode:(el("p_bax_bc")&&el("p_bax_bc").value)||null, bax_qty:Number(el("p_bax_qty")&&el("p_bax_qty").value)||null, has_bax:(el("p_has_bax")&&el("p_has_bax").checked)?1:0, has_inner:(el("p_has_inner")&&el("p_has_inner").checked)?1:0 };
      var pr = id ? api("PUT","/api/products/"+id,body) : api("POST","/api/products",body);
      pr.then(function(){ closeModal(); toast("Salvat"); loadProducts(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  setTimeout(function(){ if(el("p_barcode")) bcInfo(); }, 20);
  if(id) loadProdPacks(id);
  api("GET","/api/clients").then(function(d){
    var sel=el("p_client"); if(!sel) return;
    sel.innerHTML='<option value="">— intern (al companiei) —</option>'+d.clients.map(function(c){return '<option value="'+c.id+'"'+(String(p.client_id||"")===String(c.id)?' selected':'')+'>'+esc(c.name)+'</option>';}).join("");
  }).catch(function(){});
  api("GET","/api/partners?type=supplier").then(function(d){
    var sel=el("p_supplier"); if(!sel) return;
    sel.innerHTML='<option value="">— fără —</option>'+(d.partners||[]).map(function(s){return '<option value="'+s.id+'"'+(String(p.supplier_id||"")===String(s.id)?' selected':'')+'>'+esc(s.name)+'</option>';}).join("");
  }).catch(function(){});
};
// Eticheta de cutie = codul de bare al PRODUSULUI (sistemul nu generează cod separat pentru cutie).
window.printCutieLabel = function(id){
  var p=(cache.products||[]).find(function(x){return x.id===id;}); if(!p){ toast("Salvează întâi produsul","bad"); return; }
  var code=p.barcode||p.sku; if(!code){ toast("Produsul nu are cod de bare","bad"); return; }
  api("POST","/api/print/jobs",{type:"product", ref_id:id, code:code, title:p.name}).then(function(){ toast("Etichetă cutie trimisă (cod produs)"); }).catch(function(e){ toast(e.message,"bad"); });
};
// Eticheta de bax: dacă produsul are cod de carton (bax) îl printăm; altfel codul de bax
// se generează unic la recepție (fiecare bax primește codul lui atunci).
window.printBaxSample = function(id){
  var p=(cache.products||[]).find(function(x){return x.id===id;}); if(!p){ toast("Salvează întâi produsul","bad"); return; }
  if(p.bax_barcode){ api("POST","/api/print/jobs",{type:"product", ref_id:id, code:p.bax_barcode, title:p.name+" (bax)"}).then(function(){ toast("Etichetă bax trimisă (cod carton)"); }).catch(function(e){ toast(e.message,"bad"); }); }
  else { toast("Codul de bax se generează automat la recepție — fiecare bax primește cod unic."); }
};
window.loadProdPacks = function(id){
  var host=el("p_packs"); if(!host) return;
  api("GET","/api/products/"+id+"/packs").then(function(d){
    var rows=(d.packs||[]).map(function(c){
      return '<div class="row" style="justify-content:space-between;align-items:center;font-size:13px;padding:3px 0;border-top:1px solid var(--border)"><span><b>'+esc(c.name)+'</b> <span class="muted">— '+esc(c.pcs_per_inner)+(c.inner_per_master?(" buc × "+esc(c.inner_per_master)+" mici"):" buc")+'</span></span>'
        +'<button class="danger sm" onclick="delProdPack('+id+','+c.id+')">✕</button></div>';
    }).join("");
    host.innerHTML='<div style="font-size:12px;color:var(--muted);margin:6px 0 2px">Configurații de ambalare (loturi):</div>'
      +(rows||'<div class="muted" style="font-size:12px">Nicio configurație. Adaugă una mai jos.</div>')
      +'<div class="row" style="gap:6px;margin-top:6px;align-items:flex-end">'
      +'<div style="flex:1.4"><input id="pk_name" placeholder="Nume (ex: Lot A)" style="font-size:13px"></div>'
      +'<div style="flex:1"><input id="pk_pcs" type="number" placeholder="buc/mică" style="font-size:13px"></div>'
      +'<div style="flex:1"><input id="pk_inner" type="number" placeholder="mici/mare" style="font-size:13px"></div>'
      +'<button class="sm" onclick="addProdPack('+id+')">+ Adaugă</button></div>';
  }).catch(function(){});
};
window.addProdPack = function(id){
  var body={ name:(el("pk_name")&&el("pk_name").value)||"", pcs_per_inner:Number(el("pk_pcs").value)||0, inner_per_master:Number(el("pk_inner").value)||0 };
  if(!(body.pcs_per_inner>0)){ toast("Pune bucăți/cutie mică (>0)","bad"); return; }
  api("POST","/api/products/"+id+"/packs",body).then(function(){ toast("Configurație adăugată"); loadProdPacks(id); }).catch(function(e){ toast(e.message,"bad"); });
};
window.delProdPack = function(id, packId){
  api("DELETE","/api/products/"+id+"/packs/"+packId).then(function(){ loadProdPacks(id); }).catch(function(e){ toast(e.message,"bad"); });
};

/* ---------------- Tutorial / Ghid ---------------- */
function tutShot(label){
  return '<div style="border:2px dashed var(--border);border-radius:10px;background:var(--panel-2);padding:16px;text-align:center;color:var(--muted);font-size:12.5px;margin:8px 0">📷 '+esc(label||"Captură de ecran")+' <span style="opacity:.7">— se adaugă în curând</span></div>';
}
function tutImg(name, cap, phone){
  var imgStyle = phone
    ? 'width:100%;max-width:260px;margin:0 auto;border:1px solid var(--border);border-radius:10px;display:block;box-shadow:var(--shadow)'
    : 'width:100%;border:1px solid var(--border);border-radius:10px;display:block;box-shadow:var(--shadow)';
  return '<figure style="margin:10px 0;text-align:center"><img src="/assets/tut-'+name+'.jpg" alt="'+esc(cap||"")+'" loading="lazy" style="'+imgStyle+'"/>'
    +(cap?'<figcaption class="muted" style="font-size:12px;margin-top:5px;text-align:center">'+esc(cap)+'</figcaption>':'')+'</figure>';
}
function tutSec(id, icon, title, body){
  return '<div class="card" id="tut_'+id+'" style="padding:18px;margin-bottom:14px;scroll-margin-top:12px">'
    +'<div class="row" style="align-items:center;gap:10px;margin-bottom:8px"><span style="font-size:30px">'+icon+'</span><h2 style="margin:0;font-size:19px">'+esc(title)+'</h2></div>'
    +'<div style="font-size:14px;line-height:1.55">'+body+'</div></div>';
}
function tutSteps(arr){ return '<ol style="margin:6px 0 0;padding-left:20px">'+arr.map(function(s){return '<li style="margin:4px 0">'+s+'</li>';}).join("")+'</ol>'; }
function tutTip(t){ return '<div style="background:rgba(47,109,246,.08);border-left:3px solid var(--brand);border-radius:6px;padding:8px 10px;margin-top:8px;font-size:13px">💡 '+t+'</div>'; }
// diagramă simplă: cutie mare → cutii mici → produse
function tutSvgBoxes(){
  return '<div style="text-align:center;margin:6px 0"><svg viewBox="0 0 420 110" width="100%" style="max-width:420px;height:auto">'
    +'<rect x="6" y="20" width="150" height="70" rx="8" fill="none" stroke="currentColor" stroke-width="2"/>'
    +'<text x="81" y="15" text-anchor="middle" font-size="11" fill="currentColor">📦 Cutie mare (bax)</text>'
    +'<rect x="18" y="38" width="60" height="42" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/>'
    +'<rect x="86" y="38" width="60" height="42" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/>'
    +'<text x="48" y="63" text-anchor="middle" font-size="9" fill="currentColor">🔲 cutie</text>'
    +'<text x="116" y="63" text-anchor="middle" font-size="9" fill="currentColor">🔲 cutie</text>'
    +'<text x="195" y="60" text-anchor="middle" font-size="22" fill="currentColor">→</text>'
    +'<rect x="225" y="35" width="80" height="48" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/>'
    +'<text x="265" y="30" text-anchor="middle" font-size="11" fill="currentColor">🔲 Cutie mică</text>'
    +'<text x="265" y="63" text-anchor="middle" font-size="14" fill="currentColor">🧴🧴🧴</text>'
    +'<text x="330" y="60" text-anchor="middle" font-size="22" fill="currentColor">→</text>'
    +'<text x="385" y="52" text-anchor="middle" font-size="12" fill="currentColor">bucăți</text>'
    +'<text x="385" y="70" text-anchor="middle" font-size="18" fill="currentColor">🧴</text>'
    +'</svg></div>';
}
// diagramă flux comandă de ieșire
function tutSvgOrder(){
  function b(x,t,sub){ return '<rect x="'+x+'" y="25" width="92" height="46" rx="8" fill="var(--panel-2)" stroke="currentColor" stroke-width="1.5"/><text x="'+(x+46)+'" y="46" text-anchor="middle" font-size="11" fill="currentColor">'+t+'</text><text x="'+(x+46)+'" y="61" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.7">'+sub+'</text>'; }
  return '<div style="text-align:center;margin:6px 0"><svg viewBox="0 0 470 90" width="100%" style="max-width:470px;height:auto">'
    +b(2,'Comandă','ciornă')+'<text x="104" y="52" font-size="20" fill="currentColor">→</text>'
    +b(126,'Pregătită','stoc rezervat')+'<text x="228" y="52" font-size="20" fill="currentColor">→</text>'
    +b(250,'Marfa a plecat','stoc scade')+'<text x="352" y="52" font-size="20" fill="currentColor">→</text>'
    +b(374,'Finalizată','✓')
    +'</svg></div>';
}
VIEWS.tutorial = function(){
  var toc=[
    ["intro","🧭","Cum e organizată aplicația"],["dashboard","📊","Dashboard"],["produse","📦","Produse & ambalare"],
    ["stoc","🧮","Stoc"],["receptie","📥","Recepție marfă"],["comenzi","📋","Comenzi & expediere"],
    ["paleti","🟫","Paleți"],["cutii","🧃","Cutii fizice (3 niveluri)"],["consum","♻️","Consumabile"],
    ["cmr","📄","CMR (transport)"],["locatii","🗺️","Locații & gestiuni"],["clienti","👥","Clienți & portal"],
    ["zebra","📱","Aplicația Zebra"],["miscari","🔁","Mișcări & loturi"],["etichete","🏷️","Etichete & imprimare"],
    ["backup","💾","Backup"]
  ];
  var tocHtml='<div class="card" style="padding:14px;margin-bottom:14px"><div style="font-weight:700;margin-bottom:8px">Cuprins</div><div class="dgrid">'
    + toc.map(function(t){ return '<div class="dtile" onclick="tutGo(\\''+t[0]+'\\')"><span class="di">'+t[1]+'</span>'+esc(t[2])+'</div>'; }).join("") + '</div></div>';

  var body=''
    + '<div class="card" style="padding:18px;margin-bottom:14px;background:linear-gradient(135deg,rgba(47,109,246,.10),transparent)"><h1 style="margin:0 0 6px;font-size:22px">📖 Ghid de utilizare WSD WMS</h1><div class="muted" style="font-size:14px">Tot ce trebuie să știi, pas cu pas. Apasă o secțiune din cuprins sau derulează. La fiecare pagină ai și blocul „ℹ️ Cum funcționează" cu ajutor rapid.</div></div>'
    + tocHtml
    + tutSec("intro","🧭","Cum e organizată aplicația",
        '<p>Meniul din stânga grupează totul: <b>Depozit</b> (gestiuni, locații, paleți, cutii), <b>Operațiuni</b> (recepție, expediere, transfer, etichete), <b>Comenzi</b>, <b>CMR</b>, <b>Clienți</b>, <b>Rapoarte</b> etc. Rolurile: <b>viewer</b> (vede), <b>operator</b> (operează), <b>admin</b> (tot).</p>'
        + tutImg("dashboard","Panoul principal și meniul din stânga"))
    + tutSec("dashboard","📊","Dashboard",
        '<p>Privirea de ansamblu: produse, locații, unități în stoc, comenzi deschise, produse sub prag; grafice de activitate și statistici (comenzi pe status, top produse, stoc pe client).</p>'
        + tutSteps(['Alege un <b>client</b> din selectorul de sus ca să filtrezi tot dashboardul pe el.','„Acces rapid" te duce direct la orice modul.','Panoul „Marfă pregătită" îți arată comenzile gata de plecare.']))
    + tutSec("produse","📦","Produse & ambalare",
        '<p>Catalogul de produse (marfă clienți + consumabile interne). Codul principal e <b>EAN-ul</b>.</p>'
        + tutSteps(['<b>+ Produs</b> → scanezi/tastezi EAN-ul + nume; alegi clientul proprietar (sau „intern").','Dacă n-are EAN, lași gol → se generează cod intern.','<b>Ambalare</b>: pui „Bucăți / cutie mică" și „Cutii mici / cutie mare" → ai stoc și pe cutii.','<b>Cod bax</b> + „Bucăți / bax": codul de bare al cartonului (diferit de bucată) — scanat la recepție completează automat cantitatea.','<b>Configurații</b> multiple de ambalare (loturi diferite): le adaugi la produs după salvare.'])
        + tutTip('La recepția pe cutii poți alege configurația potrivită lotului sau „Personalizat".')
        + tutImg("produse","Lista de produse (cu stocul și pe cutii)"))
    + tutSec("stoc","🧮","Stoc",
        '<p>Stocul curent pe produs și pe locație, în bucăți. Dacă produsul are ambalare, apare și pe cutii (ex: <i>125 buc = 2 cutii mari + 5 buc</i>).</p>'
        + tutSteps(['Filtrează pe <b>client</b> sau pe <b>gestiune</b>.','„Rezervat" = cât e prins în comenzi de ieșire nefinalizate; „Disponibil" = total − rezervat.'])
        + tutImg("stoc","Stocul pe produs — și pe cutii, în paralel"))
    + tutSec("receptie","📥","Recepție marfă",
        '<p>Bagi marfă în stoc. Mai multe moduri:</p>'
        + tutSteps(['<b>Recepție simplă</b>: scanezi produsul, alegi locația, pui cantitatea, <b>Lot</b> și <b>Data</b> (de pe aviz).','<b>Recepție palet/colet</b>: creezi un palet (cod auto) cu produsele lui; intră automat în stoc.','<b>Recepție pe cutii (baxuri)</b>: produs + locație, apoi <b>nr. baxuri</b> × <b>cutii în bax</b> × <b>produse în cutie</b> → se calculează totalul, se creează cutiile (CM-/CT-) și intră în stoc.','<b>Cod bax propriu</b>: dacă baxul vine cu cod de bare propriu, îl scanezi la recepție și devine codul acelui bax; dacă nu, sistemul generează automat un cod CM-…','Scanezi <b>codul de bax</b> → produsul e recunoscut și cantitatea se completează cu buc/bax.'])
        + tutImg("receptie","Formularul de recepție (cu lot și dată)"))
    + tutSec("comenzi","📋","Comenzi & expediere",
        '<p>Comenzi de la furnizori (intrare) și către clienți (ieșire). Ieșirile folosesc <b>stoc tampon</b>:</p>'
        + tutSvgOrder()
        + tutSteps(['<b>+ Comandă</b>: alegi tipul, partenerul, apoi liniile. Pe fiecare linie alegi unitatea: <b>bucăți / cutii / baxuri</b> (se înmulțește automat în bucăți).','<b>Procesează</b> (picking): culegi produsele (pe Zebra sau din admin), apoi „Pregătește" — stocul se <b>rezervă</b>, nu scade încă.','<b>Marfa a plecat</b> → stocul scade efectiv.','<b>📦 Din palet</b>: la fiecare linie poți scoate fix dintr-un palet anume (util când ai 2 paleți cu același produs, cantități/loturi diferite).'])
        + tutTip('La „Vezi" pe o comandă vezi cine o procesează și poți elibera o comandă rămasă blocată.')
        + tutImg("comenzi","Lista de comenzi"))
    + tutSec("paleti","🟫","Paleți",
        '<p>Fiecare palet are cod propriu, o locație și produsele lui. Îl poți expedia întreg sau parțial; stocul scade din locația paletului.</p>'
        + tutSteps(['La „Paleți" vezi toți paleții, conținutul și ocuparea locațiilor.','Poți <b>sparge</b> un palet (muți produse) sau genera etichete de cutii pentru el.']))
    + tutSec("cutii","🧃","Cutii fizice (3 niveluri)",
        '<p>Urmărești fizic fiecare cutie: cutie mare (📦 cod CM-) care conține cutii mici (🔲 cod CT-) cu produse.</p>'
        + tutSvgBoxes()
        + tutSteps(['<b>Recepție pe cutii</b> → se creează cutiile și intră în stoc.','<b>Vedere arbore</b>: vezi ce conține fiecare cutie mare.','<b>Expediere</b>: scoți o cutie mare întreagă (cu toate cutiile mici) sau o cutie mică; stocul scade.'])
        + tutImg("cutii","Vederea arbore a cutiilor fizice"))
    + tutSec("consum","♻️","Consumabile",
        '<p>Materialele interne (folie, bandă, mănuși…). Un buton rapid scade din stoc când le folosești.</p>'
        + tutSteps(['La „Consumabile depozit", apasă <b>➖ Consumat</b> → pui cantitatea → scade din stoc.','Pe Zebra ai tile „♻️ Consumabile" cu buton „➖ 1" rapid.']))
    + tutSec("cmr","📄","CMR (transport)",
        '<p>Generezi scrisori de transport CMR pe hârtie albă A4.</p>'
        + tutSteps(['<b>+ CMR nou</b>: numărul se atribuie automat (setezi numărul de pornire o dată). Transportatorul e pre-completat.','Completezi casetele (expeditor, destinatar, marfă, auto/șofer…).','<b>👁️ Previzualizare</b> sau <b>🖨️ Printează</b>. Sau „Fă CMR din comandă" ca să pre-completezi din comandă.'])
        + tutImg("cmr-form","Formularul de CMR"))
    + tutSec("locatii","🗺️","Locații & gestiuni",
        '<p><b>Locațiile</b> sunt spațiile din depozit (rafturi/zone). <b>Gestiunile</b> grupează locații — stocul gestiunii = suma locațiilor ei.</p>'
        + tutSteps(['La „Locații" adaugi spații cu capacitate și le asociezi unei gestiuni.','La „Gestiuni" vezi stocul pe fiecare depozit.']))
    + tutSec("clienti","👥","Clienți & portal",
        '<p>Clienții pentru care depozitezi marfă (3PL). Fiecare poate avea cont de <b>portal</b>.</p>'
        + tutSteps(['<b>+ Client</b> → date firmă. <b>Conturi</b> → login-uri de portal.','Clientul își vede în portal stocul, recepțiile și poate anunța aprovizionări.','„Deschide dosarul" îți arată tot despre un client (produse, comenzi, paleți, conturi).']))
    + tutSec("zebra","📱","Aplicația Zebra (terminal) — ghid complet",
        '<p>Aplicația de pe terminalul Zebra (scanare laser sau cameră). Tot ce faci acolo apare <b>instant în admin</b>. În aplicația nouă intri doar cu <b>badge-ul QR</b> (admin → Utilizatori → „QR conectare”). Pe ecranul principal ai toate operațiunile:</p>'
        + tutImg("zebra-home","Ecranul principal al aplicației Zebra",true)
        + '<div style="font-weight:700;margin:10px 0 4px">Operațiunile:</div>'
        + tutSteps(['🔎 <b>Scanează & caută</b> — scanezi orice cod (produs / palet / colet / cutie) și vezi ce e și unde.','📥 <b>Recepție</b> — scanezi produsul (sau codul de bax), alegi locația, pui cantitatea, lotul și data.','📤 <b>Expediere</b> / 🔄 <b>Transfer</b> — scoți din stoc sau muți marfa între locații.','📦 <b>Recepție palet/colet</b> — creezi un palet cu produsele lui și poți atașa poză la aviz.','🧃 <b>Recepție pe cutii (baxuri)</b> — pui nr. baxuri × cutii în bax × produse în cutie; se calculează totalul și se creează cutiile + etichetele.','📤 <b>Expediere cutie</b> — scanezi codul propriu al baxului sau eticheta CM-/CT- și o expediezi.','✂️ <b>Spargere palet</b> — muți produse dintr-un palet în altul sau în locații.','📋 <b>Comenzi de pregătit</b> — culegi comanda (cu cantitate dintr-o dată), apoi „Pregătită".','🚚 <b>Marfa a plecat</b> — confirmi plecarea; stocul scade efectiv.','♻️ <b>Consumabile</b> — scazi rapid un consumabil (buton „➖ 1").','🖨️ <b>Imprimă etichetă</b> — trimiți eticheta la imprimanta de pe PC (+ test print).','✏️ <b>Actualizare stoc</b> / 🧮 <b>Inventar</b> — corectezi stocul sau faci inventar pe locație.'])
        + '<div class="g2" style="gap:10px">'
        + tutImg("zebra-receptie","Recepție: produs/bax, locație, cantitate, lot, dată",true)
        + tutImg("zebra-cutii","Recepție pe cutii: mari / mici / bucăți",true)
        + '</div>'
        + tutImg("zebra-comenzi","Comenzi de pregătit (picking)",true)
        + tutTip('„Recepție pe cutii", „Expediere cutie" și „Consumabile" fac același lucru ca în admin, dar direct de pe terminal, cu scanare.'))
    + tutSec("miscari","🔁","Mișcări & loturi",
        '<p>Jurnalul complet al tuturor mișcărilor de stoc: cine, ce, când, cât, din ce <b>lot</b> și cu ce <b>dată</b>. Doar pentru consultare/audit.</p>'
        + tutImg("miscari","Jurnalul de mișcări — cu lot și dată"))
    + tutSec("etichete","🏷️","Etichete & imprimare",
        '<p>Printezi etichete de produs, palet sau cutie, cu cod de bare.</p>'
        + tutSteps(['Ții deschisă pagina „Imprimare" (Stație) pe calculatorul cu imprimanta.','De oriunde (admin sau Zebra) trimiți eticheta la imprimantă; stația o tipărește automat.','Poți regla formatul în „Editor etichetă".']))
    + tutSec("backup","💾","Backup",
        '<p>Copii de siguranță ale datelor. Doar admin.</p>'
        + tutTip('Datele stau în cloud (Cloudflare D1); backupul îți dă în plus o copie descărcabilă.'));

  setMain(topbar("Tutorial / Ghid") + body);
};
window.tutGo = function(id){ var e=el("tut_"+id); if(e) e.scrollIntoView({behavior:"smooth",block:"start"}); };

VIEWS.warehouses = function(){
  var addBtn = can("admin") ? '<button onclick="warehouseForm()">+ Gestiune</button>' : '';
  setMain(topbar("Gestiuni (depozite)", addBtn)
    + '<div class="card" style="padding:12px;margin-bottom:12px"><div class="muted" style="font-size:12.5px">O gestiune grupează locații; stocul ei este suma din locațiile care îi aparțin. Asociezi locațiile la gestiune din pagina Locații (Edit → Gestiune).</div></div>'
    + '<div class="card" id="whtbl">…</div>');
  api("GET","/api/warehouses").then(function(d){
    cache.warehouses = d.warehouses;
    var rows=(d.warehouses||[]).map(function(w){
      return '<tr'+(w.active?'':' style="opacity:.6"')+'><td><b>'+esc(w.name)+'</b>'+(w.code?(' <span class="muted">'+esc(w.code)+'</span>'):'')+(w.notes?('<div class="muted" style="font-size:12px">'+esc(w.notes)+'</div>'):'')+'</td>'
        +'<td class="right">'+esc(w.locations||0)+' locații</td>'
        +'<td class="right"><b>'+esc(w.units||0)+'</b> buc</td>'
        +'<td>'+(w.active?'<span class="pill good">activă</span>':'<span class="pill mut">inactivă</span>')+'</td>'
        +'<td class="right"><button class="ghost sm" onclick="go(\\'stock\\');setTimeout(function(){stockSetWarehouse('+w.id+')},60)">Vezi stoc</button>'
        +(can("admin")?' <button class="ghost sm" onclick="warehouseForm('+w.id+')">Edit</button> <button class="danger sm" onclick="deleteWarehouse('+w.id+',\\''+esc(w.name)+'\\')">Șterge</button>':'')
        +'</td></tr>';
    }).join("");
    el("whtbl").innerHTML='<table><thead><tr><th>Gestiune</th><th class="right">Locații</th><th class="right">Stoc</th><th>Status</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan=5 class="muted center">Nicio gestiune. Adaugă una.</td></tr>')+'</tbody></table>';
  }).catch(function(e){ el("whtbl").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
};
window.warehouseForm = function(id){
  var w = id ? (cache.warehouses||[]).find(function(x){return x.id===id;}) : {};
  if(!w) w={};
  modal((id?"Editează":"Adaugă")+" gestiune",
    field("Nume","wh_name",w.name||"","","text","Ex: Depozit central, Marfă retur, Consignație.")
    + field("Cod (opțional)","wh_code",w.code||"","","text","Ex: G1, DEP-CJ.")
    + '<div class="field"><label>Observații (opțional)</label><textarea id="wh_notes" rows="2">'+esc(w.notes||"")+'</textarea></div>'
    + (id?'<div class="field"><label>Activă</label><select id="wh_active"><option value="1"'+(w.active?' selected':'')+'>Da</option><option value="0"'+(w.active?'':' selected')+'>Nu</option></select></div>':''),
    function(){
      var body={ name:el("wh_name").value.trim(), code:el("wh_code").value.trim(), notes:el("wh_notes").value.trim() };
      if(id && el("wh_active")) body.active=el("wh_active").value==="1";
      if(!body.name){ toast("Numele e obligatoriu","bad"); return; }
      var pr = id ? api("PUT","/api/warehouses/"+id,body) : api("POST","/api/warehouses",body);
      pr.then(function(){ closeModal(); toast("Salvat"); go("warehouses"); }).catch(function(e){ toast(e.message,"bad"); });
    });
};
window.deleteWarehouse = function(id, name){
  modal("Șterge gestiunea "+esc(name||("#"+id)),
    '<p>Sigur ștergi gestiunea <b>'+esc(name||("#"+id))+'</b>?</p><p class="muted" style="font-size:13px">Dacă are locații asociate, se <b>dezactivează</b> (nu se pierd asocierile). Dacă e goală, se șterge definitiv.</p>',
    function(){ api("DELETE","/api/warehouses/"+id).then(function(r){ closeModal(); toast(r.deleted?"Gestiune ștearsă":"Gestiune dezactivată (avea locații)"); go("warehouses"); }).catch(function(e){ toast(e.message,"bad"); }); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, șterge"; sv.className="danger"; sv.style.display=""; }
};

VIEWS.locations = function(){
  var addBtn = can("gestionar_sef") ? '<button onclick="locationForm()">+ Locație</button>' : '';
  setMain(topbar("Locații", addBtn) + '<div class="card" id="ltbl">…</div>');
  api("GET","/api/locations").then(function(d){
    cache.locations = d.locations;
    var active = d.locations.filter(function(l){ return l.active; });
    var inactive = d.locations.filter(function(l){ return !l.active; });
    var rows = active.map(function(l){
      return '<tr><td><b>'+esc(l.code)+'</b></td><td>'+esc(l.name||"—")+'</td><td>'+esc(l.zone||"—")+'</td>'
        + '<td>'+(l.warehouse_name?esc(l.warehouse_name):'<span class="muted">—</span>')+'</td>'
        + '<td>'+fillBar(l.used, l.capacity)+'</td>'
        + '<td class="right"><button class="ghost sm" onclick="showQR(appOrigin()+\\'/#loc=\\'+encodeURIComponent(\\''+esc(l.code)+'\\'),\\''+esc(l.code)+'\\')">▦ QR</button>'
        + ' <button class="ghost sm" onclick="locationView(\\''+esc(l.code)+'\\')">Vezi</button>'
        + (can("operator")?' <button class="ghost sm" onclick="moveLocationStock('+l.id+',\\''+esc(l.code)+'\\')">↦ Mută stocul</button>':'')
        + (can("gestionar_sef")?' <button class="ghost sm" onclick="locationForm('+l.id+')">Edit</button>':'')
        + (can("admin")?' <button class="danger sm" onclick="deleteLocation('+l.id+',\\''+esc(l.code)+'\\')">Șterge</button>':'')
        + '</td></tr>';
    }).join("");
    var html='<table><thead><tr><th>Cod</th><th>Nume</th><th>Zonă</th><th>Gestiune</th><th>Ocupare</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan=6 class="muted center">Nicio locație activă</td></tr>')+'</tbody></table>';
    if(inactive.length){
      html += '<div style="margin-top:16px;font-weight:600;font-size:13px" class="muted">Locații dezactivate ('+inactive.length+')</div>';
      html += '<table style="margin-top:6px"><tbody>'+inactive.map(function(l){
        return '<tr style="opacity:.7"><td><b>'+esc(l.code)+'</b></td><td>'+esc(l.name||"—")+'</td><td>'+esc(l.zone||"—")+'</td>'
          + '<td><span class="pill mut">inactiv</span></td>'
          + '<td class="right">'+(can("operator")?'<button class="ghost sm" onclick="reactivateLocation('+l.id+')">Reactivează</button>':'')+'</td></tr>';
      }).join("")+'</tbody></table>';
    }
    el("ltbl").innerHTML=html;
  });
};
window.deleteLocation = function(id, code){
  modal("Șterge locația "+esc(code||("#"+id)),
    '<p>Sigur ștergi locația <b>'+esc(code||("#"+id))+'</b>?</p>'
    +'<p class="muted" style="font-size:13px">Dacă locația nu a fost folosită niciodată, se șterge definitiv. Dacă are istoric de mișcări sau paleți, se <b>dezactivează</b> (se ascunde din listă), ca să nu pierzi trasabilitatea. O locație cu stoc sau paleți depozitați nu poate fi ștearsă — golește-o întâi.</p>',
    function(){
      api("DELETE","/api/locations/"+id).then(function(r){
        closeModal(); toast(r.deleted ? "Locație ștearsă" : "Locație dezactivată (avea istoric)"); go("locations");
      }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, șterge"; sv.className="danger"; sv.style.display=""; }
};
window.reactivateLocation = function(id){
  api("POST","/api/locations/"+id+"/reactivate",{}).then(function(){ toast("Locație reactivată"); go("locations"); }).catch(function(e){ toast(e.message,"bad"); });
};
// Mută tot stocul dintr-o locație în alta (o singură operație).
window.moveLocationStock = function(fromId, fromCode){
  var opts = (cache.locations||[]).filter(function(l){ return l.active && l.id!==fromId; })
    .map(function(l){ return '<option value="'+l.id+'">'+esc(l.code)+'</option>'; }).join("");
  if(!opts){ toast("Nu există altă locație activă unde să muți","bad"); return; }
  modal("Mută tot stocul din "+esc(fromCode),
    '<p class="muted" style="font-size:13px">Se mută <b>tot stocul</b> din <b>'+esc(fromCode)+'</b> în locația aleasă (toate produsele, cantitățile întregi). Mișcările se înregistrează în istoric.</p>'
    + '<div class="field"><label>În locația</label><select id="mv_to">'+opts+'</select></div>',
    function(){
      var to=el("mv_to")?Number(el("mv_to").value):0;
      if(!to){ toast("Alege locația destinație","bad"); return; }
      api("POST","/api/inventory/transfer-location",{from_location_id:fromId, to_location_id:to}).then(function(r){
        closeModal(); toast("Mutat: "+r.moved_products+" produse"); go("locations");
      }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Mută tot"; }
};
window.locationForm = function(id){
  var l = id ? cache.locations.find(function(x){return x.id===id;}) : {};
  modal((id?"Editează":"Adaugă")+" locație",
    field("Cod (ex: A-01-03)","l_code",l.code||"",id?"disabled":"","text","Codul locației: zonă-raft-nivel (ex: A-01-03).") + field("Nume","l_name",l.name||"","","text","Nume descriptiv opțional al locației.") + field("Zonă","l_zone",l.zone||"","","text","Zona din depozit (ex: A, Frig, Retur).")
    + '<div class="field"><label>Gestiune / depozit</label><select id="l_wh"><option value="">— fără —</option></select>'+fhint("Gestiunea (depozitul) de care aparține locația.")+'</div>'
    + field("Capacitate (nr. spații / paleți)","l_cap",l.capacity||0,"","number","Câte spații sau paleți încap aici (ex: 4)."),
    function(){
      var body={ code:el("l_code").value, name:el("l_name").value, zone:el("l_zone").value, capacity:Number(el("l_cap").value)||0, warehouse_id:el("l_wh")&&el("l_wh").value?Number(el("l_wh").value):null };
      var pr = id ? api("PUT","/api/locations/"+id,body) : api("POST","/api/locations",body);
      pr.then(function(){ closeModal(); toast("Salvat"); go("locations"); }).catch(function(e){ toast(e.message,"bad"); });
    });
  api("GET","/api/warehouses").then(function(d){
    var sel=el("l_wh"); if(!sel) return;
    var list=(d.warehouses||[]).filter(function(w){return w.active;});
    sel.innerHTML='<option value="">— fără —</option>'+list.map(function(w){return '<option value="'+w.id+'"'+(l.warehouse_id===w.id?' selected':'')+'>'+esc(w.name)+'</option>';}).join("");
  }).catch(function(){});
};
function fillBar(used, cap){
  used=Number(used)||0; cap=Number(cap)||0;
  if(cap<=0) return '<span class="muted" style="font-size:12px">'+used+' paleți · fără capacitate</span>';
  var pct=Math.min(100, Math.round(used/cap*100));
  var col = pct>=90?'var(--bad)':(pct>=70?'var(--warn)':'var(--good)');
  return '<div class="bar" style="min-width:150px;margin:0"><div class="bar-h"><span class="bl">'+used+' / '+cap+' spații</span><span class="bv">'+pct+'%'+(used>cap?' ⚠':'')+'</span></div>'
    +'<div class="bar-t"><div class="bar-f" style="width:'+pct+'%;background-color:'+col+'"></div></div></div>';
}

window.resetStockConfirm = function(){
  modal("Resetează tot stocul la 0",
    '<div class="pill bad" style="display:block;padding:8px 12px;font-size:12.5px">⚠️ Pune pe <b>0</b> stocul TUTUROR produselor, din toate locațiile.</div>'
    +'<p class="muted" style="font-size:13px;margin-top:8px">Se înregistrează mișcări de ajustare (referință <b>RESET</b>) pentru fiecare poziție, deci rămâne urma în istoric. Acțiunea <b>nu se poate anula automat</b> — stocul se reface prin recepție sau inventar.</p>'
    +'<div class="field"><label>Scrie <b>RESET</b> ca să confirmi</label><input id="rst_c" placeholder="RESET" autocomplete="off"></div>',
    function(){
      if(((el("rst_c")&&el("rst_c").value)||"").trim().toUpperCase()!=="RESET"){ toast("Scrie RESET ca să confirmi","bad"); return; }
      api("POST","/api/inventory/reset-all",{confirm:"RESET"}).then(function(r){ closeModal(); toast("Stoc resetat: "+r.zeroed+" poziții pe 0"); go("stock"); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Resetează la 0"; sv.className="danger"; }
};
VIEWS.stock = function(){
  var exp = '<button class="ghost" onclick="downloadCsv(\\'/api/inventory/export\\',\\'stoc.csv\\')">Export CSV</button>'
    + (can("admin")?' <button class="danger" onclick="resetStockConfirm()">⚠ Resetează stoc la 0</button>':'');
  var filter = '<div class="toolbar"><label style="margin:0">Client:</label><select id="stk_client" onchange="loadStockData()" style="max-width:240px"><option value="">Toți (tot depozitul)</option></select>'
    + ' <label style="margin:0">Gestiune:</label><select id="stk_wh" onchange="loadStockData()" style="max-width:220px"><option value="">Toate</option></select>'
    + ' <span id="stk_hint" class="muted" style="font-size:12.5px"></span></div>';
  setMain(topbar("Stoc", exp) + filter
    + '<div id="occwrap"><h2 style="margin-top:6px">Ocupare rafturi</h2><div class="card" id="occ" style="margin-bottom:18px;padding:8px 4px">…</div></div>'
    + '<h2 id="sumttl">Total per produs</h2><div class="card" id="sumtbl" style="margin-bottom:18px">…</div><h2>Detaliu pe locație</h2><div class="card" id="stbl">…</div>');
  api("GET","/api/clients").then(function(d){
    var sel=el("stk_client"); if(sel) sel.innerHTML='<option value="">Toți (tot depozitul)</option>'+(d.clients||[]).map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join("");
  }).catch(function(){});
  api("GET","/api/warehouses").then(function(d){
    var sel=el("stk_wh"); if(!sel) return;
    sel.innerHTML='<option value="">Toate</option>'+(d.warehouses||[]).map(function(w){return '<option value="'+w.id+'">'+esc(w.name)+'</option>';}).join("");
    if(window._pendStockWh){ sel.value=String(window._pendStockWh); window._pendStockWh=null; loadStockData(); }
  }).catch(function(){});
  api("GET","/api/locations").then(function(d){
    var locs=d.locations.filter(function(l){return l.active;});
    var rows=locs.map(function(l){
      return '<tr><td style="padding-left:14px"><b>'+esc(l.code)+'</b> <span class="muted">'+esc(l.zone||"")+'</span></td><td style="width:200px">'+fillBar(l.used,l.capacity)+'</td></tr>';
    }).join("");
    if(el("occ")) el("occ").innerHTML=rows?('<table><tbody>'+rows+'</tbody></table>'):'<div class="muted center" style="padding:10px">Nicio locație</div>';
  });
  loadStockData();
};
window.stockSetWarehouse = function(id){ window._pendStockWh=String(id); var s=el("stk_wh"); if(s){ s.value=String(id); loadStockData(); } };
window.loadStockData = function(){
  var cid = el("stk_client") ? el("stk_client").value : "";
  var wid = el("stk_wh") ? el("stk_wh").value : "";
  var qp=[]; if(cid) qp.push("client_id="+encodeURIComponent(cid)); if(wid) qp.push("warehouse_id="+encodeURIComponent(wid));
  var q = qp.length ? ("?"+qp.join("&")) : "";
  var ow=el("occwrap"); if(ow) ow.style.display = (cid||wid) ? "none" : "";
  var ttl=el("sumttl"); if(ttl) ttl.textContent = cid ? "Total per produs (client selectat)" : "Total per produs";
  var hint=el("stk_hint"); if(hint) hint.textContent = cid ? "Se afișează doar stocul clientului ales." : "";
  api("GET","/api/inventory/summary"+q).then(function(d){
    var rows=(d.summary||[]).map(function(s){
      var resv=Number(s.reserved||0), avail=Number(s.available!=null?s.available:(s.total-resv));
      var resvCell = resv>0 ? '<span class="pill warn">'+resv+'</span>' : '<span class="muted">0</span>';
      var pbd=packBreakdown(s.total, s.pcs_per_inner, s.inner_per_master);
      var totCell=esc(s.total)+' '+esc(s.unit)+(pbd?('<div class="muted" style="font-size:10.5px;white-space:nowrap">📦 '+esc(pbd)+'</div>'):'');
      return '<tr><td><b>'+esc(s.sku)+'</b></td><td>'+esc(s.name)+'</td>'
        +'<td class="right">'+totCell+'</td>'
        +'<td class="right">'+resvCell+'</td>'
        +'<td class="right"><b>'+avail+'</b></td>'
        +'<td>'+(s.low?'<span class="pill bad">sub prag</span>':(avail<=0&&s.total>0?'<span class="pill warn">tot rezervat</span>':'<span class="pill good">ok</span>'))+'</td></tr>';
    }).join("");
    if(el("sumtbl")) el("sumtbl").innerHTML='<table><thead><tr><th>SKU</th><th>Produs</th><th class="right">În stoc</th><th class="right">Rezervat</th><th class="right">Disponibil</th><th>Status</th></tr></thead><tbody>'+(rows||'<tr><td colspan=6 class="muted center">Fără stoc</td></tr>')+'</tbody></table>';
  });
  api("GET","/api/inventory/stock"+q).then(function(d){
    var rows=(d.stock||[]).map(function(s){
      return '<tr><td><b>'+esc(s.sku)+'</b></td><td>'+esc(s.product_name)+'</td><td>'+esc(s.location_code)+'</td><td class="right">'+esc(s.quantity)+'</td><td class="muted">'+esc(s.updated_at)+'</td></tr>';
    }).join("");
    if(el("stbl")) el("stbl").innerHTML='<table><thead><tr><th>SKU</th><th>Produs</th><th>Locație</th><th class="right">Cant.</th><th>Actualizat</th></tr></thead><tbody>'+(rows||'<tr><td colspan=5 class="muted center">Fără stoc</td></tr>')+'</tbody></table>';
  });
};

function opForm(title, type){
  var avizBtn = type==="receive" ? '<button class="ghost" onclick="palletReceiveUI(\\'palet\\')">📦 Recepție palet</button> <button class="ghost" onclick="palletReceiveUI(\\'colet\\')">📥 Recepție colet</button> <button class="ghost" onclick="palletReceiveUI(\\'ambalaje\\')">🎁 Palet ambalaje</button> <button class="ghost" onclick="xlsInUI()">📊 Recepție Excel</button> <button class="ghost" onclick="avizUI()">📄 Aviz PDF</button>'
    : (type==="ship" ? '<button class="ghost" onclick="palletShipUI()">📦 Expediere palet/colet</button>' : '');
  setMain(topbar(title, avizBtn) + '<div class="card" style="padding:20px;max-width:520px">'
    + '<div id="opmsg"></div>'
    + '<div class="field"><label>⌗ Scanează cod de bare / SKU</label><div class="row"><input id="op_scan" style="flex:1" placeholder="Scanează sau tastează, apoi Enter" onkeydown="if(event.key===\\'Enter\\'){event.preventDefault();opScan();}"><button type="button" class="ghost" onclick="scanCamera(function(t){el(\\'op_scan\\').value=t;opScan();})">📷</button></div>'+fhint("Scanează codul (laser sau 📷), apoi Enter — găsește produsul automat.")+'</div>'
    + '<div class="field"><label>Produs</label><select id="op_prod"></select>'+fhint("Se completează după scanare; sau alege manual din listă.")+'</div>'
    + (type==="transfer"
        ? '<div class="row"><div style="flex:1"><label>Din locația</label><select id="op_from"></select>'+fhint("Locația de unde iei marfa (sursă).")+'</div><div style="flex:1"><label>În locația</label><select id="op_to"></select>'+fhint("Locația unde muți marfa (destinație).")+'</div></div>'
        : '<div class="field"><label>Locație</label><select id="op_loc"></select>'+fhint(type==="receive"?"Locația în care așezi marfa primită.":"Din ce locație scoți marfa.")+'</div>')
    + '<div class="row"><div style="flex:1"><label>Cantitate</label><input id="op_qty" type="number" min="1" value="1">'+fhint("Numărul de bucăți "+(type==="receive"?"primite.":type==="ship"?"expediate.":"mutate."))+'</div><div style="flex:1"><label>Referință (opțional)</label><input id="op_ref">'+fhint("Ex: nr. aviz sau factură.")+'</div></div>'
    + '<div class="field"><label>Notă</label><input id="op_note">'+fhint("Observație opțională despre operațiune.")+'</div>'
    + (type==="receive" ? '<div class="row"><div style="flex:1"><label>Lot (opțional)</label><input id="op_lot">'+fhint("Nr. de lot al mărfii primite.")+'</div><div style="flex:1"><label>Data recepției</label><input id="op_date" type="date">'+fhint("Data de pe aviz (implicit azi).")+'</div></div>' : '')
    + '<button onclick="submitOp(\\''+type+'\\')">'+esc(title)+'</button>'
    + '</div>');
  Promise.all([api("GET","/api/products"),api("GET","/api/locations")]).then(function(r){
    var prods=r[0].products.filter(function(p){return p.active;}), locs=r[1].locations.filter(function(l){return l.active;});
    cache.opProducts=prods;
    el("op_prod").innerHTML = prods.map(function(p){return '<option value="'+p.id+'">'+esc(p.sku+" — "+p.name)+'</option>';}).join("");
    var locOpts = locs.map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join("");
    if(type==="transfer"){ el("op_from").innerHTML=locOpts; el("op_to").innerHTML=locOpts; }
    else {
      el("op_loc").innerHTML=locOpts;
      if(window._opPresetLoc){ var pl=locs.find(function(l){return l.code===window._opPresetLoc;}); if(pl) el("op_loc").value=pl.id; window._opPresetLoc=null; }
    }
    if(el("op_date")) el("op_date").value=new Date().toISOString().slice(0,10);
  });
}
window.opFrom = function(type, locCode){
  window._opPresetLoc = locCode;
  opForm(type==="receive"?"Recepție marfă":"Expediere", type);
};
window.opScan = function(){
  var inp=el("op_scan"); if(!inp) return;
  var raw=String(inp.value||"").trim();
  var mm=raw.match(/[#&?]sku=([^&]+)/); if(mm){ raw=decodeURIComponent(mm[1]); }
  var q=raw.toLowerCase(); if(!q) return;
  var prods=cache.opProducts||[];
  var found=prods.find(function(p){ return String(p.barcode||"").toLowerCase()===q || String(p.sku||"").toLowerCase()===q; });
  var isBax=false;
  if(!found){ found=prods.find(function(p){ return String(p.bax_barcode||"").toLowerCase()===q; }); if(found) isBax=true; }
  if(found){
    el("op_prod").value=found.id; inp.value="";
    if(isBax && Number(found.bax_qty)>0 && el("op_qty")){ el("op_qty").value=found.bax_qty; toast("Bax: "+found.sku+" × "+found.bax_qty); }
    else { toast("Găsit: "+found.sku); }
    var qt=el("op_qty"); if(qt) qt.focus();
  }
  else { toast("Cod negăsit: "+q,"bad"); inp.select(); }
};
VIEWS.receive = function(){ opForm("Recepție marfă","receive"); };
VIEWS.ship = function(){ opForm("Expediere","ship"); };
VIEWS.transfer = function(){ opForm("Transfer între locații","transfer"); };
window.submitOp = function(type){
  var body={ product_id:Number(el("op_prod").value), quantity:Number(el("op_qty").value), reference:el("op_ref").value, note:el("op_note").value };
  if(type==="receive"){ if(el("op_lot")) body.lot=el("op_lot").value||null; if(el("op_date")) body.eff_date=el("op_date").value||null; }
  var path;
  if(type==="transfer"){ path="/api/inventory/transfer"; body.from_location_id=Number(el("op_from").value); body.to_location_id=Number(el("op_to").value); }
  else { path="/api/inventory/"+(type==="receive"?"receive":"ship"); body.location_id=Number(el("op_loc").value); }
  api("POST",path,body).then(function(){ toast("Operațiune înregistrată"); el("op_qty").value=1; el("op_ref").value=""; el("op_note").value=""; })
    .catch(function(e){ el("opmsg").innerHTML='<div class="pill bad" style="margin-bottom:12px">'+esc(e.message)+'</div>'; });
};

/* ---- Recepție din aviz/factură PDF (citire EAN + cantități, fără stocare fișier) ---- */
function ensurePdfjs(){
  if(window._pdfjs) return Promise.resolve(window._pdfjs);
  return import("/vendor/pdf.js").then(function(m){
    if(m.GlobalWorkerOptions) m.GlobalWorkerOptions.workerSrc="/vendor/pdf.worker.js";
    window._pdfjs=m; return m;
  });
}
function eanOK(c){
  if(!/^\\d+$/.test(c)) return false;
  if(c.length!==8 && c.length!==13) return false;
  var s=0,f=3;
  for(var i=c.length-2;i>=0;i--){ s+=(c.charCodeAt(i)-48)*f; f=(f===3?1:3); }
  return ((10-(s%10))%10)===(c.charCodeAt(c.length-1)-48);
}
function pdfLines(buf){
  return ensurePdfjs().then(function(pdfjs){
    return pdfjs.getDocument({data:buf}).promise.then(function(doc){
      var lines=[], seq=Promise.resolve();
      function page(n){ return doc.getPage(n).then(function(pg){ return pg.getTextContent().then(function(tc){
        var rows={};
        tc.items.forEach(function(it){ var y=Math.round(it.transform[5]); (rows[y]=rows[y]||[]).push({x:it.transform[4],s:it.str}); });
        Object.keys(rows).sort(function(a,b){return b-a;}).forEach(function(y){
          lines.push(rows[y].sort(function(a,b){return a.x-b.x;}).map(function(o){return o.s;}).join(" "));
        });
      }); }); }
      for(var n=1;n<=doc.numPages;n++){ (function(nn){ seq=seq.then(function(){return page(nn);}); })(n); }
      return seq.then(function(){ return lines; });
    });
  });
}
// Încearcă să extragă denumirea produsului din linia avizului (după eliminarea
// EAN-ului, cantităților, prețurilor și unităților). Rezultat = sugestie, editabilă.
var _avizUnits={buc:1,"buc.":1,bucata:1,bucati:1,kg:1,g:1,gr:1,l:1,ml:1,cl:1,set:1,seturi:1,cutie:1,cutii:1,pac:1,pachet:1,pachete:1,rola:1,role:1,mp:1,ron:1,lei:1,eur:1,tva:1,cod:1,nr:1,um:1};
function avizClean(t){ return t.toLowerCase().replace(/[.,;:]+$/,""); }
function avizName(line, ean){
  var rest=line.split(ean).join(" ");
  var toks=rest.split(/\\s+/).filter(Boolean);
  if(toks.length && /^\\d{1,4}$/.test(toks[0])) toks=toks.slice(1); // elimină nr. de rând
  function hasLetter(t){ return /[A-Za-zĂÂÎȘȚăâîșț]/.test(t); }
  function isNum(t){ return /^\\d+([.,]\\d+)?$/.test(t); }
  function clean(t){ return avizClean(t); }
  var keep=toks.map(function(t,idx){
    var low=clean(t);
    if(_avizUnits[low]) return false;
    if(hasLetter(t)) return true; // cuvânt (poate conține și cifre: „500ml")
    if(isNum(t)){ // număr izolat: îl păstrăm doar dacă e lipit de un cuvânt (ex. „500 ML", „7 capse")
      var nx=toks[idx+1]?clean(toks[idx+1]):"";
      if(nx && hasLetter(nx) && !_avizUnits[nx]) return true;
    }
    return false;
  });
  var bestS=-1,bestLen=0,curS=-1,curLen=0;
  for(var i=0;i<toks.length;i++){
    if(keep[i]){ if(curS<0){curS=i;curLen=0;} curLen++; if(curLen>bestLen){bestLen=curLen;bestS=curS;} }
    else { curS=-1; curLen=0; }
  }
  if(bestLen<=0) return "";
  var name=toks.slice(bestS,bestS+bestLen).join(" ").replace(/\\s+/g," ").trim();
  name=name.replace(/^[-–—•.\\s]+/,"").replace(/[-–—•.\\s]+$/,"").trim();
  if(name.length>80) name=name.slice(0,80).trim();
  return name;
}
function avizExtract(lines){
  var byEan={};
  lines.forEach(function(line){
    var all=line.match(/\\d{6,14}/g)||[];
    var eans=all.filter(function(x){ return (x.length===8||x.length===13)&&eanOK(x); });
    if(!eans.length) return;
    var ean=eans[0];
    var rest=line.split(ean).join(" ");
    var rtoks=rest.split(/\\s+/).filter(Boolean);
    if(rtoks.length && /^\\d{1,4}$/.test(rtoks[0])) rtoks=rtoks.slice(1); // ignoră nr. de rând
    var qty=null;
    for(var u=0;u<rtoks.length-1;u++){ if(_avizUnits[avizClean(rtoks[u])] && /^\\d{1,5}$/.test(rtoks[u+1])){ qty=Number(rtoks[u+1]); break; } } // cantitate după unitate (buc 5)
    if(qty===null){ for(var q=0;q<rtoks.length;q++){ if(/^\\d{1,5}$/.test(rtoks[q])){ qty=Number(rtoks[q]); break; } } }
    if(!(qty>0)) qty=1;
    var rec=byEan[ean]||(byEan[ean]={qty:0,name:""});
    rec.qty+=qty;
    if(!rec.name){ var nm=avizName(line,ean); if(nm) rec.name=nm; }
  });
  return byEan;
}
window._avizRows=[];
window.avizUI=function(){
  modal("Recepție din aviz PDF",
    '<div class="field"><label>Fișier aviz / factură (PDF)</label><input id="av_file" type="file" accept="application/pdf,.pdf">'+fhint("Citim codurile EAN și cantitățile din PDF. Fișierul NU se salvează.")+'</div>'
    +'<div class="field"><label>Locația de recepție</label><select id="av_loc"></select>'+fhint("Unde așezi marfa primită.")+'</div>'
    +'<div class="field"><label>Client pentru produsele noi (opțional)</label><select id="av_client"><option value="">— intern (al companiei) —</option></select>'+fhint("Marfa nouă (EAN necunoscut) se adaugă ca produs al acestui client.")+'</div>'
    +field("Referință","av_ref","","","text","Ex: nr. aviz / factură.")
    +'<div id="av_status" class="muted" style="font-size:12.5px;margin:8px 0"></div>'
    +'<div id="av_res" style="max-height:44vh;overflow:auto"></div>',
    function(){ avizReceiveAll(); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Recepționează"; sv.disabled=true; }
  api("GET","/api/locations").then(function(d){ if(el("av_loc")) el("av_loc").innerHTML=(d.locations||[]).filter(function(l){return l.active;}).map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join(""); });
  api("GET","/api/clients").then(function(d){ if(el("av_client")) el("av_client").innerHTML='<option value="">— intern (al companiei) —</option>'+(d.clients||[]).map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join(""); }).catch(function(){});
  el("av_file").onchange=avizParse;
};
// Generează și descarcă un fișier .xlsx model (antet + exemple).
function downloadXlsx(aoa, filename, sheetName){
  ensureXLSX().then(function(){
    var ws=XLSX.utils.aoa_to_sheet(aoa);
    var wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, sheetName||"Model");
    var out=XLSX.write(wb,{bookType:"xlsx",type:"array"});
    var blob=new Blob([out],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    var url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }).catch(function(){ toast("Nu s-a putut genera modelul Excel","bad"); });
}
window.downloadReceiveTemplate=function(){
  downloadXlsx([
    ["cod_bare","cantitate","nume"],
    ["5941234567890", 10, "Exemplu produs existent"],
    ["2000000000015", 5, "Exemplu produs nou"]
  ], "model-receptie.xlsx", "Receptie");
};
// Recepție din Excel/CSV — refolosește potrivirea + crearea de produse noi din fluxul de aviz.
window.xlsInUI=function(){
  modal("Recepție din Excel",
    '<div class="muted" style="margin-bottom:8px;font-size:12.5px">Coloane recunoscute: <b>cod_bare (EAN)</b>, <b>cantitate</b>, nume (opțional, pentru produse noi).</div>'
    +'<div style="margin-bottom:10px"><button class="ghost sm" onclick="downloadReceiveTemplate()">⬇ Descarcă model Excel</button></div>'
    +'<div class="field"><label>Fișier (.xlsx / .xls / .csv)</label><input id="av_file" type="file" accept=".xlsx,.xls,.csv">'+fhint("Citim EAN-ul și cantitatea din fișier.")+'</div>'
    +'<div class="field"><label>Locația de recepție</label><select id="av_loc"></select>'+fhint("Unde așezi marfa primită.")+'</div>'
    +'<div class="field"><label>Client pentru produsele noi (opțional)</label><select id="av_client"><option value="">— intern (al companiei) —</option></select>'+fhint("Marfa nouă (EAN necunoscut) se adaugă ca produs al acestui client.")+'</div>'
    +field("Referință","av_ref","","","text","Ex: nr. aviz / factură.")
    +'<div id="av_status" class="muted" style="font-size:12.5px;margin:8px 0"></div>'
    +'<div id="av_res" style="max-height:44vh;overflow:auto"></div>',
    function(){ avizReceiveAll(); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Recepționează"; sv.disabled=true; }
  api("GET","/api/locations").then(function(d){ if(el("av_loc")) el("av_loc").innerHTML=(d.locations||[]).filter(function(l){return l.active;}).map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join(""); });
  api("GET","/api/clients").then(function(d){ if(el("av_client")) el("av_client").innerHTML='<option value="">— intern (al companiei) —</option>'+(d.clients||[]).map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join(""); }).catch(function(){});
  el("av_file").onchange=xlsInParse;
};
function xlsInParse(){
  var f=el("av_file").files[0]; if(!f) return;
  if(!el("av_ref").value) el("av_ref").value=f.name.replace(/\\.(xlsx|xls|csv)$/i,"");
  el("av_status").textContent="Se citește fișierul…";
  ensureXLSX().then(function(){
    var reader=new FileReader();
    reader.onload=function(e){
      try{
        var wb=XLSX.read(new Uint8Array(e.target.result),{type:"array"});
        var rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:""});
        var byEan={};
        rows.forEach(function(r){
          var ean=String(impGet(r,["cod_bare","cod bare","cod de bare","barcode","ean","cod ean"])).trim();
          if(!ean) return;
          var qty=Math.round(Number(String(impGet(r,["cantitate","cant","qty","quantity","stoc","stoc initial","bucati","buc"])).replace(",",".")))||0;
          var name=String(impGet(r,["nume","name","denumire","produs","descriere"])).trim();
          var rec=byEan[ean]||(byEan[ean]={qty:0,name:""});
          rec.qty+=(qty>0?qty:0);
          if(!rec.name && name) rec.name=name;
        });
        var eans=Object.keys(byEan);
        if(!eans.length){ el("av_status").innerHTML='<span class="pill bad" style="display:inline-block;padding:6px 10px">Nu am găsit coduri EAN în fișier (coloana «cod_bare» sau «ean»).</span>'; el("av_res").innerHTML=''; return; }
        api("GET","/api/products").then(function(d){
          var map={}; (d.products||[]).forEach(function(p){ if(p.barcode) map[String(p.barcode)]=p; });
          window._avizRows=eans.map(function(en){ return {ean:en, product:map[en]||null, qty:byEan[en].qty, name:byEan[en].name||""}; });
          avizRender();
        });
      }catch(err){ el("av_status").innerHTML='<span class="pill bad" style="display:inline-block;padding:6px 10px">Nu am putut citi fișierul Excel.</span>'; }
    };
    reader.readAsArrayBuffer(f);
  }).catch(function(){ el("av_status").innerHTML='<span class="pill bad" style="display:inline-block;padding:6px 10px">Nu s-a putut încărca cititorul Excel.</span>'; });
}
function avizParse(){
  var f=el("av_file").files[0]; if(!f) return;
  if(!el("av_ref").value) el("av_ref").value=f.name.replace(/\\.pdf$/i,"");
  el("av_status").textContent="Se citește PDF-ul…";
  f.arrayBuffer().then(function(buf){ return pdfLines(buf); }).then(function(lines){
    var byEan=avizExtract(lines);
    var eans=Object.keys(byEan);
    if(!eans.length){ el("av_status").innerHTML='<span class="pill bad" style="display:inline-block;padding:6px 10px">Nu am găsit coduri EAN valide în PDF.</span>'; el("av_res").innerHTML=''; return; }
    return api("GET","/api/products").then(function(d){
      var map={}; (d.products||[]).forEach(function(p){ if(p.barcode) map[String(p.barcode)]=p; });
      window._avizRows=eans.map(function(e){ return {ean:e, product:map[e]||null, qty:byEan[e].qty, name:byEan[e].name||""}; });
      avizRender();
    });
  }).catch(function(e){ el("av_status").innerHTML='<span class="pill bad" style="display:inline-block;padding:6px 10px">Eroare la citirea PDF: '+esc(e.message)+'</span>'; });
}
function avizRender(){
  var rows=window._avizRows||[];
  var matched=rows.filter(function(r){return r.product;});
  var unknown=rows.length-matched.length;
  el("av_status").innerHTML='Găsite <b>'+rows.length+'</b> coduri · potrivite: <b>'+matched.length+'</b>'+(unknown?(' · noi (de adăugat): <b>'+unknown+'</b>'):'');
  var html='<table><thead><tr><th></th><th>Produs</th><th>EAN</th><th class="right">Cant.</th></tr></thead><tbody>';
  rows.forEach(function(r,i){
    if(r.product){
      html+='<tr><td><input type="checkbox" class="avchk" data-i="'+i+'" checked style="width:auto"></td><td>'+esc(r.product.name)+'</td><td class="muted" style="font-size:12px">'+esc(r.ean)+'</td>'
        +'<td class="right"><input type="number" min="1" value="'+esc(r.qty)+'" class="avqty" data-i="'+i+'" style="width:72px"></td></tr>';
    } else {
      html+='<tr><td><input type="checkbox" class="avnew" data-i="'+i+'"'+(r.name?" checked":"")+' style="width:auto" title="Adaugă produs nou"></td>'
        +'<td><input type="text" class="avname" data-i="'+i+'" value="'+esc(r.name||"")+'" placeholder="Nume produs nou…" style="width:100%"></td>'
        +'<td class="muted" style="font-size:12px">'+esc(r.ean)+' <span class="pill warn" style="font-size:10px">nou</span></td>'
        +'<td class="right"><input type="number" min="1" value="'+esc(r.qty)+'" class="avqty" data-i="'+i+'" style="width:72px"></td></tr>';
    }
  });
  html+='</tbody></table>';
  if(unknown) html+='<div class="muted" style="margin-top:8px;font-size:12.5px">💡 Marfă nouă? Bifează rândurile «nou», dă-le un nume și alege clientul mai sus — se adaugă în catalog și se recepționează automat.</div>';
  el("av_res").innerHTML=html;
  var sv=el("modalSave"); if(sv) sv.disabled = rows.length===0;
}
window.avizReceiveAll=function(){
  var loc=el("av_loc")?Number(el("av_loc").value):0; if(!loc){ toast("Alege locația","bad"); return; }
  var ref=el("av_ref")?el("av_ref").value:"";
  var clientId=(el("av_client")&&el("av_client").value)?Number(el("av_client").value):null;
  function qtyOf(i,fallback){ var qEl=document.querySelector('.avqty[data-i="'+i+'"]'); return qEl?Number(qEl.value):fallback; }

  // produse existente bifate
  var items=[];
  Array.prototype.forEach.call(document.querySelectorAll(".avchk:checked"), function(c){
    var i=Number(c.getAttribute("data-i")); var r=window._avizRows[i]; var qty=qtyOf(i,r.qty);
    if(r&&r.product&&qty>0) items.push({product_id:r.product.id, quantity:qty});
  });
  // produse noi bifate (creare + recepție)
  var news=[], missingName=false;
  Array.prototype.forEach.call(document.querySelectorAll(".avnew:checked"), function(c){
    var i=Number(c.getAttribute("data-i")); var r=window._avizRows[i];
    var nEl=document.querySelector('.avname[data-i="'+i+'"]'); var name=nEl?nEl.value.trim():"";
    var qty=qtyOf(i,r.qty);
    if(!name){ missingName=true; return; }
    if(qty>0) news.push({ean:r.ean, name:name, quantity:qty});
  });
  if(missingName){ toast("Completează numele produselor noi bifate","bad"); return; }
  if(!items.length && !news.length){ toast("Selectează cel puțin un produs","bad"); return; }

  var sv=el("modalSave"); if(sv) sv.disabled=true;
  var done=0, fail=0, created=0, seq=Promise.resolve();
  // întâi creăm și recepționăm produsele noi
  news.forEach(function(it){ seq=seq.then(function(){
    return api("POST","/api/products",{barcode:it.ean, name:it.name, unit:"buc", client_id:clientId})
      .then(function(res){ created++; return api("POST","/api/inventory/receive",{product_id:res.product.id, location_id:loc, quantity:it.quantity, reference:ref}).then(function(){done++;}); })
      .catch(function(){ fail++; });
  }); });
  // apoi produsele existente
  items.forEach(function(it){ seq=seq.then(function(){
    return api("POST","/api/inventory/receive",{product_id:it.product_id, location_id:loc, quantity:it.quantity, reference:ref}).then(function(){done++;}).catch(function(){fail++;});
  }); });
  seq.then(function(){ closeModal(); toast("Recepționat din aviz: "+done+" produse"+(created?(" · adăugate noi: "+created):"")+(fail?(" · "+fail+" eșuate"):"")); });
};

VIEWS.movements = function(){
  setMain(topbar("Mișcări de stoc") + '<div class="card" id="mtbl">…</div>');
  api("GET","/api/inventory/movements?limit=200").then(function(d){
    var rows=d.movements.map(function(m){
      var q=m.quantity, pill = q>0?'<span class="pill good">+'+q+'</span>':'<span class="pill bad">'+q+'</span>';
      return '<tr><td class="muted">'+esc(m.created_at)+'</td><td><span class="pill mut">'+esc(m.type)+'</span></td>'
        +'<td><b>'+esc(m.sku)+'</b> '+esc(m.product_name)+'</td><td>'+esc(m.location_code)+'</td><td class="right">'+pill+'</td>'
        +'<td>'+esc(m.lot||"—")+'</td><td class="muted">'+esc(m.eff_date||"—")+'</td>'
        +'<td>'+esc(m.reference||"—")+'</td><td class="muted">'+esc(m.user_name||"—")+'</td></tr>';
    }).join("");
    el("mtbl").innerHTML='<table><thead><tr><th>Data</th><th>Tip</th><th>Produs</th><th>Locație</th><th class="right">Cant.</th><th>Lot</th><th>Dată lot</th><th>Ref.</th><th>User</th></tr></thead><tbody>'+(rows||'<tr><td colspan=9 class="muted center">Nicio mișcare</td></tr>')+'</tbody></table>';
  });
};

/* ---------------- Modul comercial (oferte + contract) ---------------- */
var FURNIZOR = { name:"WSD Logistics", cui:"[CUI furnizor]", reg:"[Nr. Reg. Com.]", address:"[Adresa furnizor]", iban:"[IBAN]", bank:"[Banca]" };
var _ofrLines=[], _ofrServices=[];
function ofrMoney(n){ return (Number(n)||0).toFixed(2); }
function ofrStatusPill(s){
  if(s==="accepted") return '<span class="pill good">acceptată</span>';
  if(s==="rejected") return '<span class="pill bad">respinsă</span>';
  if(s==="sent") return '<span class="pill warn">trimisă</span>';
  return '<span class="pill mut">ciornă</span>';
}
VIEWS.commercial = function(){
  setMain(topbar("Comercial — Oferte", '<button onclick="offerForm()">+ Ofertă nouă</button>') + '<div class="card" id="ofrtbl">Se încarcă…</div>');
  api("GET","/api/offers").then(function(d){
    cache.offers=d.offers;
    var rows=(d.offers||[]).map(function(o){
      var to=o.client_name||o.recipient_name||"—";
      return '<tr onclick="offerView('+o.id+')" style="cursor:pointer"><td><b>'+esc(o.code)+'</b></td>'
        +'<td class="muted">'+esc(String(o.created_at).slice(0,10))+'</td>'
        +'<td>'+esc(to)+'</td>'
        +'<td class="right">'+ofrMoney(o.total)+' lei</td>'
        +'<td>'+ofrStatusPill(o.status)+'</td></tr>';
    }).join("");
    el("ofrtbl").innerHTML='<table><thead><tr><th>Ofertă</th><th>Data</th><th>Client</th><th class="right">Total</th><th>Status</th></tr></thead><tbody>'
      +(rows||'<tr><td colspan=5 class="muted center">Nicio ofertă. Apasă «+ Ofertă nouă».</td></tr>')+'</tbody></table>';
  }).catch(function(e){ if(el("ofrtbl")) el("ofrtbl").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
};
window.offerForm = function(){
  _ofrLines=[];
  modal("Ofertă nouă",
    '<div class="field"><label>Client (din listă)</label><select id="ofr_client"><option value="">— sau scrie destinatarul mai jos —</option></select>'+fhint("Alege un client existent sau completează destinatarul.")+'</div>'
    +'<div class="row"><div style="flex:1">'+field("Destinatar (dacă nu e client)","ofr_rname","","","text","Nume firmă/persoană.")+'</div><div style="flex:1">'+field("Contact","ofr_rcontact","","","text","Email/telefon.")+'</div></div>'
    +'<div class="row" style="align-items:flex-end;gap:8px"><div style="flex:1"><label>Serviciu</label><select id="ofr_sv"><option value="">Se încarcă…</option></select></div><div style="width:80px"><label>Cant.</label><input id="ofr_qty" type="number" min="1" value="1"></div><button class="sm" type="button" onclick="offerAddLine()">Adaugă</button></div>'
    +'<div id="ofr_lines" style="margin:10px 0"></div>'
    +'<div class="row"><div style="width:120px">'+field("TVA (%)","ofr_vat","19",'step="0.1" min="0"',"number","Ex: 19. Pune 0 dacă nu aplici TVA.")+'</div><div style="flex:1">'+field("Valabilă până la","ofr_valid","","","text","Ex: 31.12.2026 (opțional).")+'</div></div>'
    +'<div class="field"><label>Observații (opțional)</label><textarea id="ofr_note" rows="2"></textarea></div>',
    function(){ offerSubmit(); });
  var sv=el("modalSave"); if(sv) sv.textContent="Salvează oferta";
  api("GET","/api/clients").then(function(d){ if(el("ofr_client")) el("ofr_client").innerHTML='<option value="">— sau scrie destinatarul mai jos —</option>'+(d.clients||[]).map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join(""); }).catch(function(){});
  api("GET","/api/services").then(function(d){ _ofrServices=d.services||[]; if(el("ofr_sv")) el("ofr_sv").innerHTML=_ofrServices.length?_ofrServices.map(function(s){return '<option value="'+s.id+'">'+esc(s.name)+' ('+ofrMoney(s.price)+' lei)</option>';}).join(""):'<option value="">Niciun serviciu definit</option>'; }).catch(function(){});
  offerRenderLines();
};
window.offerAddLine = function(){
  var sid=Number(el("ofr_sv").value), qty=Number(el("ofr_qty").value)||1;
  var s=_ofrServices.find(function(x){return x.id===sid;});
  if(!s){ toast("Alege un serviciu","bad"); return; }
  var ex=_ofrLines.find(function(l){return l.service_id===sid;});
  if(ex) ex.quantity+=qty; else _ofrLines.push({service_id:sid, name:s.name, price:Number(s.price)||0, quantity:qty});
  el("ofr_qty").value=1; offerRenderLines();
};
window.offerDelLine = function(i){ _ofrLines.splice(i,1); offerRenderLines(); };
function offerRenderLines(){
  var c=el("ofr_lines"); if(!c) return;
  if(!_ofrLines.length){ c.innerHTML='<div class="muted" style="font-size:12.5px">Nicio linie. Adaugă servicii din listă.</div>'; return; }
  var sub=_ofrLines.reduce(function(a,l){return a+l.price*l.quantity;},0);
  c.innerHTML='<table><thead><tr><th>Serviciu</th><th class="right">Preț</th><th class="right">Cant.</th><th class="right">Valoare</th><th></th></tr></thead><tbody>'
    +_ofrLines.map(function(l,i){ return '<tr><td>'+esc(l.name)+'</td><td class="right">'+ofrMoney(l.price)+'</td><td class="right">'+l.quantity+'</td><td class="right">'+ofrMoney(l.price*l.quantity)+'</td><td class="right"><button class="danger sm" onclick="offerDelLine('+i+')">✕</button></td></tr>'; }).join("")
    +'</tbody></table><div class="right" style="margin-top:6px">Subtotal: <b>'+ofrMoney(sub)+' lei</b></div>';
}
window.offerSubmit = function(){
  if(!_ofrLines.length){ toast("Adaugă cel puțin un serviciu","bad"); return; }
  var body={
    client_id: el("ofr_client").value?Number(el("ofr_client").value):null,
    recipient_name: el("ofr_rname").value.trim(),
    recipient_contact: el("ofr_rcontact").value.trim(),
    vat_rate: Number(el("ofr_vat").value)||0,
    valid_until: el("ofr_valid").value.trim(),
    note: el("ofr_note").value.trim(),
    lines: _ofrLines.map(function(l){ return {name:l.name, price:l.price, quantity:l.quantity}; })
  };
  if(!body.client_id && !body.recipient_name){ toast("Alege un client sau scrie destinatarul","bad"); return; }
  api("POST","/api/offers",body).then(function(){ closeModal(); toast("Ofertă creată"); go("commercial"); }).catch(function(e){ toast(e.message,"bad"); });
};
window.offerView = function(id){
  api("GET","/api/offers/"+id).then(function(d){
    var o=d.offer;
    var to = o.client_name || o.recipient_name || "—";
    var lines=(d.lines||[]).map(function(l){ return '<tr><td>'+esc(l.name)+'</td><td class="right">'+ofrMoney(l.price)+'</td><td class="right">'+l.quantity+'</td><td class="right">'+ofrMoney(l.price*l.quantity)+'</td></tr>'; }).join("");
    var actions='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">'
      +'<button onclick="offerPrintDoc('+id+',\\'oferta\\')">📄 Ofertă PDF</button>'
      +'<button class="ghost" onclick="offerPrintDoc('+id+',\\'contract\\')">📝 Contract PDF</button>'
      +(o.status!=="sent"?'<button class="ghost sm" onclick="offerStatus('+id+',\\'sent\\')">Marchează trimisă</button>':'')
      +(o.status!=="accepted"?'<button class="ghost sm" onclick="offerStatus('+id+',\\'accepted\\')">Acceptată</button>':'')
      +(o.status!=="rejected"?'<button class="ghost sm" onclick="offerStatus('+id+',\\'rejected\\')">Respinsă</button>':'')
      +'<button class="danger sm" onclick="offerDelete('+id+')">Șterge</button></div>';
    modal("Oferta "+o.code,
      '<div style="margin-bottom:8px">'+ofrStatusPill(o.status)+'</div>'
      +'<div class="muted" style="margin-bottom:8px">Către: <b>'+esc(to)+'</b>'+(o.recipient_contact?(' · '+esc(o.recipient_contact)):'')+' · '+esc(String(o.created_at).slice(0,10))+'</div>'
      +'<table><thead><tr><th>Serviciu</th><th class="right">Preț</th><th class="right">Cant.</th><th class="right">Valoare</th></tr></thead><tbody>'+lines+'</tbody></table>'
      +'<div class="right" style="margin-top:8px">Subtotal: <b>'+ofrMoney(d.subtotal)+' lei</b><br>TVA ('+ofrMoney(o.vat_rate)+'%): '+ofrMoney(d.vat)+' lei<br><span style="font-size:16px">Total: <b>'+ofrMoney(d.total)+' lei</b></span></div>'
      +(o.note?'<div class="muted" style="margin-top:8px;font-size:13px">📝 '+esc(o.note)+'</div>':'')
      +actions, null);
    var sv=el("modalSave"); if(sv) sv.style.display="none";
  }).catch(function(e){ toast(e.message,"bad"); });
};
window.offerStatus = function(id,st){ api("PUT","/api/offers/"+id+"/status",{status:st}).then(function(){ closeModal(); toast("Actualizat"); go("commercial"); }).catch(function(e){ toast(e.message,"bad"); }); };
window.offerDelete = function(id){
  modal("Confirmă ștergerea", '<p>Ștergi oferta? Acțiune ireversibilă.</p>', function(){ api("DELETE","/api/offers/"+id).then(function(){ closeModal(); toast("Ștearsă"); go("commercial"); }).catch(function(e){ toast(e.message,"bad"); }); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, șterge"; sv.className="danger"; }
};
window.offerPrintDoc = function(id, kind){
  api("GET","/api/offers/"+id).then(function(d){
    var html = kind==="contract" ? buildContractHtml(d) : buildOfferHtml(d);
    var w=window.open("","_blank"); if(!w){ toast("Permite ferestrele pop-up","bad"); return; }
    w.document.write(html+'<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print()},300)}</scr'+'ipt>');
    w.document.close();
  }).catch(function(e){ toast(e.message,"bad"); });
};
function docCss(){
  return '<style>*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#1a2233;margin:24px;font-size:13px;line-height:1.5}'
    +'h1{color:#0f1a3a;font-size:22px;margin:0 0 2px}.mut{color:#5b6577}.right{text-align:right}'
    +'table{width:100%;border-collapse:collapse;margin:12px 0}th{background:#0f1a3a;color:#fff;text-align:left;padding:7px 9px}td{border-bottom:1px solid #e4e8f0;padding:7px 9px}'
    +'.tot{text-align:right;margin-top:8px}.box{border:1px solid #e4e8f0;border-radius:8px;padding:12px;margin:10px 0}'
    +'.hd{display:flex;justify-content:space-between;border-bottom:3px solid #0f1a3a;padding-bottom:8px;margin-bottom:14px}'
    +'.sign{display:flex;justify-content:space-between;margin-top:50px}.sign div{width:45%}</style>';
}
function buildOfferHtml(d){
  var o=d.offer, to=o.client_name||o.recipient_name||"—";
  var rows=(d.lines||[]).map(function(l){ return '<tr><td>'+esc(l.name)+'</td><td class="right">'+ofrMoney(l.price)+'</td><td class="right">'+l.quantity+'</td><td class="right">'+ofrMoney(l.price*l.quantity)+'</td></tr>'; }).join("");
  return '<html><head><title>Ofertă '+esc(o.code)+'</title>'+docCss()+'</head><body>'
    +'<div class="hd"><div><h1>'+esc(FURNIZOR.name)+'</h1><div class="mut">'+esc(FURNIZOR.cui)+' · '+esc(FURNIZOR.address)+'</div></div><div class="right"><b>OFERTĂ</b><br>'+esc(o.code)+'<br>'+esc(String(o.created_at).slice(0,10))+'</div></div>'
    +'<div class="box"><b>Către:</b> '+esc(to)+(o.client_cui?(' · CUI '+esc(o.client_cui)):'')+(o.recipient_contact?(' · '+esc(o.recipient_contact)):'')+(o.client_address?('<br>'+esc(o.client_address)):'')+'</div>'
    +'<table><thead><tr><th>Serviciu</th><th class="right">Preț unitar</th><th class="right">Cant.</th><th class="right">Valoare</th></tr></thead><tbody>'+rows+'</tbody></table>'
    +'<div class="tot">Subtotal: <b>'+ofrMoney(d.subtotal)+' lei</b><br>TVA ('+ofrMoney(o.vat_rate)+'%): '+ofrMoney(d.vat)+' lei<br><span style="font-size:16px">Total: <b>'+ofrMoney(d.total)+' lei</b></span></div>'
    +(o.valid_until?('<p class="mut">Ofertă valabilă până la: '+esc(o.valid_until)+'</p>'):'')
    +(o.note?('<p>'+esc(o.note)+'</p>'):'')
    +'</body></html>';
}
function buildContractHtml(d){
  var o=d.offer, to=o.client_name||o.recipient_name||"—";
  var rows=(d.lines||[]).map(function(l){ return '<tr><td>'+esc(l.name)+'</td><td class="right">'+ofrMoney(l.price)+' lei</td></tr>'; }).join("");
  var today=new Date().toISOString().slice(0,10);
  return '<html><head><title>Contract '+esc(o.code)+'</title>'+docCss()+'</head><body>'
    +'<div class="right mut">Anexă la oferta '+esc(o.code)+'</div>'
    +'<h1 style="text-align:center">CONTRACT DE PRESTĂRI SERVICII</h1>'
    +'<p class="right mut">Nr. _______ / '+today+'</p>'
    +'<p><b>1. PĂRȚILE</b><br><b>Prestator:</b> '+esc(FURNIZOR.name)+', CUI '+esc(FURNIZOR.cui)+', '+esc(FURNIZOR.reg)+', '+esc(FURNIZOR.address)+', IBAN '+esc(FURNIZOR.iban)+' ('+esc(FURNIZOR.bank)+').<br>'
    +'<b>Beneficiar:</b> '+esc(to)+(o.client_cui?(', CUI '+esc(o.client_cui)):'')+(o.client_reg_com?(', '+esc(o.client_reg_com)):'')+(o.client_address?(', '+esc(o.client_address)):'')+'.</p>'
    +'<p><b>2. OBIECTUL CONTRACTULUI</b><br>Prestatorul asigură Beneficiarului serviciile de logistică/depozitare de mai jos, conform ofertei '+esc(o.code)+'.</p>'
    +'<table><thead><tr><th>Serviciu</th><th class="right">Tarif</th></tr></thead><tbody>'+rows+'</tbody></table>'
    +'<p class="mut">Prețurile nu includ TVA, dacă nu se specifică altfel. TVA aplicat: '+ofrMoney(o.vat_rate)+'%.</p>'
    +'<p><b>3. DURATA</b><br>Contractul se încheie pe o perioadă de ______ , începând cu data de ____________ .</p>'
    +'<p><b>4. PLATA</b><br>Facturile se emit lunar, cu scadență de ____ zile. Plata se face în contul Prestatorului.</p>'
    +'<p><b>5. ALTE CLAUZE</b><br>_______________________________________________________________________</p>'
    +'<div class="sign"><div>Prestator,<br><b>'+esc(FURNIZOR.name)+'</b><br><br>__________________</div><div>Beneficiar,<br><b>'+esc(to)+'</b><br><br>__________________</div></div>'
    +'</body></html>';
}

VIEWS.services = function(){
  setMain(topbar("Servicii", '<button onclick="serviceForm()">+ Serviciu</button>')
    + '<p class="muted" style="margin:0 0 12px;font-size:12.5px">Definești serviciile și prețurile. La procesarea unei comenzi (inclusiv pe Zebra) le poți adăuga pe comandă.</p>'
    + '<div class="card" id="svtbl">Se încarcă…</div>');
  loadServices();
};
window.loadServices = function(){
  api("GET","/api/services?all=1").then(function(d){
    cache.services=d.services;
    var rows=(d.services||[]).map(function(s){
      return '<tr><td><b>'+esc(s.name)+'</b></td><td class="right">'+(Number(s.price)||0).toFixed(2)+' lei</td><td>'+esc(s.unit||"")+'</td>'
        +'<td>'+(s.active?'<span class="pill good">activ</span>':'<span class="pill bad">inactiv</span>')+'</td>'
        +'<td class="right"><button class="ghost sm" onclick="serviceForm('+s.id+')">Edit</button> <button class="danger sm" onclick="serviceDelete('+s.id+')">Șterge</button></td></tr>';
    }).join("");
    el("svtbl").innerHTML='<table><thead><tr><th>Serviciu</th><th class="right">Preț</th><th>UM</th><th>Status</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan=5 class="muted center">Niciun serviciu. Apasă «+ Serviciu».</td></tr>')+'</tbody></table>';
  }).catch(function(e){ if(el("svtbl")) el("svtbl").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
};
window.serviceForm = function(id){
  var s=id?((cache.services||[]).find(function(x){return x.id===id;})):{name:"",price:0,unit:"",active:1};
  if(!s) return;
  modal(id?"Editează serviciu":"Serviciu nou",
    field("Nume serviciu","sv_name",s.name,"","text","Ex: Manipulare, Ambalare, Etichetare, Transport.")
    + '<div class="row"><div style="flex:1">'+field("Preț (lei)","sv_price",s.price,'step="0.01" min="0"',"number","Prețul unitar.")+'</div><div style="flex:1">'+field("Unitate (opțional)","sv_unit",s.unit||"","","text","Ex: buc, comandă, palet, oră.")+'</div></div>'
    + (id?'<label class="row" style="gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="sv_active" '+(s.active?"checked":"")+' style="width:auto"> Activ</label>':''),
    function(){ serviceSave(id); });
};
window.serviceSave = function(id){
  var body={ name:el("sv_name").value.trim(), price:Number(el("sv_price").value)||0, unit:el("sv_unit").value.trim() };
  if(id && el("sv_active")) body.active=el("sv_active").checked?1:0;
  if(!body.name){ toast("Completează numele serviciului","bad"); return; }
  var p=id?api("PUT","/api/services/"+id,body):api("POST","/api/services",body);
  p.then(function(){ closeModal(); toast("Salvat"); loadServices(); }).catch(function(e){ toast(e.message,"bad"); });
};
window.serviceDelete = function(id){
  var s=(cache.services||[]).find(function(x){return x.id===id;});
  modal("Confirmă ștergerea", '<p>Ștergi serviciul <b>'+esc(s?s.name:("#"+id))+'</b>?</p><p class="muted" style="font-size:12.5px">Nu afectează comenzile deja procesate (prețul e păstrat pe comandă).</p>',
    function(){ api("DELETE","/api/services/"+id).then(function(){ closeModal(); toast("Șters"); loadServices(); }).catch(function(e){ toast(e.message,"bad"); }); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, șterge"; sv.className="danger"; }
};

/* Descărcarea aplicației de mobil: QR pentru Zebra, buton, pași. /apk trimite mereu la ultimul fișier. */
VIEWS.mobileapp = function(){
  var u=location.origin+"/apk";
  setMain(topbar("Aplicația de mobil")
    + '<style>.mapp{display:flex;gap:28px;flex-wrap:wrap;align-items:flex-start}.mapp .q{width:216px;flex:0 0 auto;text-align:center}.mapp .q>div{width:216px;height:216px;background:#fff;border:1px solid var(--border);border-radius:16px;padding:12px}.mapp .q svg{width:100%;height:100%;display:block}.mapp .d{flex:1 1 300px;min-width:0}.mapp ol{margin:16px 0 0;padding-left:20px;line-height:1.55}.mapp li{margin-bottom:6px}.mapp a.bt{display:inline-block;text-decoration:none;border-radius:12px;padding:12px 18px;font-weight:700;background:var(--brand);color:#fff}.mapp a.bt.g{background:transparent;color:var(--text);border:1px solid var(--border)}</style>'
    + '<div class="card" style="padding:22px;max-width:860px"><div class="mapp">'
    + '<div class="q"><div id="mapp_qr"></div><p class="muted" style="font-size:13px;margin:8px 0 0">Scanează cu Zebra sau cu telefonul</p></div>'
    + '<div class="d"><div class="row" style="gap:12px;align-items:center;flex-wrap:nowrap;margin-bottom:10px"><img src="/assets/wms-task-192.png" alt="" width="56" height="56" style="border-radius:14px;flex:0 0 auto"><div><h2 style="margin:0">WMS Task-uri</h2><span class="muted" style="font-size:14px">Aplicația nouă, cu Paletel</span></div></div>'
    + '<div class="row" style="gap:10px"><a class="bt" href="/apk">Descarcă pentru Android</a><a class="bt g" href="/app" target="_blank" rel="noopener">Deschide în browser</a></div>'
    + '<ol><li>Scanează codul QR cu Zebra. Fișierul se descarcă singur.</li><li>Deschide fișierul și apasă <b>Instalează</b>. Dacă Android întreabă, permite instalarea din această sursă.</li><li>Deschide aplicația și scanează badge-ul de conectare. Badge-ul se face la Utilizatori → „QR conectare”.</li></ol>'
    + '<p class="muted" style="font-size:14px;margin:14px 0 0">Se instalează o singură dată. Schimbările noi apar singure în ea. Are nevoie de internet.</p>'
    + '<p class="muted" style="font-size:14px;margin:8px 0 0"><b>Pe iPhone:</b> deschide '+esc(location.origin)+'/app în Safari, apasă Partajare, apoi „Adaugă pe ecranul principal”.</p>'
    + '</div></div></div>'
    + '<div class="card" style="padding:18px 22px;max-width:860px;margin-top:14px"><div class="row" style="justify-content:space-between;gap:12px"><div><b>Aplicația veche</b><div class="muted" style="font-size:14px">Merge în paralel, pe aceleași date, până o închidem.</div></div><a class="mapp" style="font-weight:600;color:var(--brand)" href="/apk-vechi">Descarcă aplicația veche</a></div></div>');
  fetch(API+"/api/qr?data="+encodeURIComponent(u),{headers:token?{Authorization:"Bearer "+token}:{}}).then(function(r){ if(!r.ok) throw 0; return r.text(); })
    .then(function(s){ var q=document.getElementById("mapp_qr"); if(q) q.innerHTML=s; })
    .catch(function(){ var q=document.getElementById("mapp_qr"); if(q) q.innerHTML='<p class="muted" style="font-size:14px">Codul QR nu s-a încărcat. Scrie pe Zebra adresa '+esc(u)+'</p>'; });
};
VIEWS.settings = function(){
  setMain(topbar("Setări site") + '<div class="card" id="setcard" style="padding:20px;max-width:720px">Se încarcă…</div>');
  loadSiteContent().then(function(){
    function inp(key,label,def,hint,ta){
      var id="set_"+key, val=sv(key,def);
      return '<div class="field"><label>'+esc(label)+'</label>'
        +(ta?('<textarea id="'+id+'" rows="2">'+esc(val)+'</textarea>'):('<input id="'+id+'" value="'+esc(val)+'">'))
        +(hint?('<div class="fhint">'+esc(hint)+'</div>'):'')+'</div>';
    }
    function statRow(n,dv,du,dl){
      return '<div class="row" style="gap:8px"><div style="flex:1">'+inp("stat"+n+"_value","Cifra "+n,dv)+'</div>'
        +'<div style="flex:1">'+inp("stat"+n+"_unit","Unitate",du)+'</div>'
        +'<div style="flex:1.4">'+inp("stat"+n+"_label","Etichetă",dl)+'</div></div>';
    }
    el("setcard").innerHTML=
      '<p class="muted" style="margin:0 0 14px;font-size:12.5px">Editezi textele de pe site-ul de prezentare. Se salvează instant și apar public.</p>'
      + '<h2 style="margin:0 0 6px;font-size:16px">Pagina principală</h2>'
      + inp("hero_title","Titlu principal","Depozitare & transport marfă pentru afacerea ta")
      + inp("hero_subtitle","Subtitlu","WSD Logistics îți gestionează și transportă marfa în siguranță, iar tu vezi stocul online, în timp real. Tu vinzi — de restul ne ocupăm noi.","",true)
      + '<h2 style="margin:16px 0 6px;font-size:16px">Cifre afișate (statistici)</h2>'
      + statRow(1,"12.000","m²","Spațiu de depozitare")
      + statRow(2,"8.500","+ paleți","Gestionați lunar")
      + statRow(3,"300","+ livrări","Expediate lunar")
      + statRow(4,"99,2","%","Comenzi la timp")
      + '<h2 style="margin:16px 0 6px;font-size:16px">Contact & footer</h2>'
      + '<div class="row" style="gap:8px"><div style="flex:1">'+inp("contact_email","Email","contact@depozit.ro")+'</div><div style="flex:1">'+inp("contact_phone","Telefon","0700 000 000")+'</div></div>'
      + inp("contact_address","Adresă","Adresă depozit (de completat)")
      + inp("contact_program","Program","Luni–Vineri, 09:00–18:00")
      + inp("footer_desc","Descriere footer","Depozitare securizată și transport marfă pentru afacerea ta. Tu vinzi — de restul ne ocupăm noi.","",true)
      + '<div class="row" style="gap:8px;margin-top:14px"><button onclick="settingsSave()">Salvează modificările</button><button class="ghost" onclick="renderLanding()">Vezi site-ul</button></div>';
  });
};
window.settingsSave = function(){
  var keys=["hero_title","hero_subtitle","stat1_value","stat1_unit","stat1_label","stat2_value","stat2_unit","stat2_label","stat3_value","stat3_unit","stat3_label","stat4_value","stat4_unit","stat4_label","contact_email","contact_phone","contact_address","contact_program","footer_desc"];
  var content={};
  keys.forEach(function(k){ var e=el("set_"+k); if(e) content[k]=e.value; });
  api("PUT","/api/admin/site-content",{content:content}).then(function(){ toast("Setări salvate ✓"); loadSiteContent(); }).catch(function(e){ toast(e.message,"bad"); });
};

VIEWS.backup = function(){
  setMain(topbar("Backup & Restaurare")
    + '<div class="card" style="padding:18px">'
    + '<h2 style="margin:0 0 4px">💾 Backup bază de date</h2>'
    + '<p class="muted" style="margin:0 0 12px;font-size:12.5px">Descarcă toată baza (produse, stoc, comenzi, clienți, mișcări…) ca fișier <b>.sql</b> compatibil MySQL/MariaDB. În phpMyAdmin: alege baza ta → tab <b>Import</b> → încarcă fișierul.</p>'
    + '<div class="row" style="gap:8px;flex-wrap:wrap"><button onclick="downloadBackup()">⬇ Backup MySQL (.sql)</button>'
    + '<button class="ghost" onclick="downloadSnapshot()">⬇ Snapshot restaurabil (.json)</button>'
    + '<button class="ghost" onclick="pushBackup()">☁ Trimite backup pe server</button></div>'
    + '<div class="muted" style="margin-top:6px;font-size:11.5px">.sql = pentru phpMyAdmin/MySQL · .json = pentru <b>restaurare în WMS</b> (păstrează-l la loc sigur).</div>'
    + '<div id="bk_res" style="margin-top:8px"></div>'
    + '<div style="margin-top:14px;border-top:1px solid var(--line,#e4e8f0);padding-top:12px">'
    + '<div class="row" style="align-items:flex-end;gap:12px;flex-wrap:wrap">'
    +   '<div><label>Backup automat — la cât timp?</label><select id="bk_interval" onchange="saveBackupSettings()">'
    +     '<option value="0">Oprit</option>'
    +     '<option value="1">La fiecare oră</option>'
    +     '<option value="6">La 6 ore</option>'
    +     '<option value="12">La 12 ore</option>'
    +     '<option value="24">Zilnic</option>'
    +     '<option value="168">Săptămânal</option>'
    +   '</select></div>'
    +   '<div id="bk_status" class="muted" style="font-size:12px"></div>'
    + '</div>'
    + '<div class="muted" style="margin-top:6px;font-size:11.5px">Se trimite automat pe serverul tău (wsdlogistics.ro) la intervalul ales. Verificarea se face din oră în oră.</div>'
    + '</div>'
    + '</div>'
    + '<div class="card" style="padding:18px;margin-top:16px">'
    + '<h2 style="margin:0 0 4px;font-size:16px">♻️ Restaurare din snapshot</h2>'
    + '<p class="muted" style="margin:0 0 8px;font-size:12px">Reîncarcă baza WMS dintr-un fișier snapshot <b>.json</b> descărcat anterior. <b>Înlocuiește datele curente.</b></p>'
    + '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><input id="rs_file" type="file" accept="application/json,.json">'
    + '<button class="danger" onclick="restoreConfirm()">♻️ Restaurează</button></div>'
    + '<div id="rs_res" style="margin-top:8px"></div>'
    + '</div>'
    + '<div class="card" style="padding:18px;margin-top:16px">'
    + '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px"><h2 style="margin:0;font-size:16px">🕘 Istoric backup</h2>'
    + '<button class="ghost sm" onclick="loadBackupLog()">↻ Reîmprospătează</button></div>'
    + '<div id="bk_log" class="muted">Se încarcă…</div>'
    + '</div>');
  loadBackupSettings();
  loadBackupLog();
};

VIEWS.users = function(){
  setMain(topbar("Utilizatori", '<button onclick="userForm()">+ Utilizator</button>') + '<div class="card" id="utbl">…</div>');
  api("GET","/api/users").then(function(d){
    cache.users=d.users;
    // Ultima conectare: valoarea e UTC ("YYYY-MM-DD HH:MM:SS"); o afișăm în ora locală.
    function fmtLogin(s){
      if(!s) return '<span class="muted">niciodată</span>';
      var dt=new Date(String(s).replace(' ','T')+'Z');
      if(isNaN(dt.getTime())) return esc(s);
      var dd=dt.toLocaleDateString('ro-RO',{day:'2-digit',month:'2-digit',year:'numeric'});
      var tt=dt.toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'});
      return '<b>'+esc(dd)+'</b> <span class="muted">'+esc(tt)+'</span>';
    }
    var rows=d.users.map(function(u){
      return '<tr><td>'+esc(u.name)+'</td><td>'+esc(u.email)+'</td><td><span class="pill mut">'+esc(roleLabel(u.role))+'</span></td>'
        +'<td>'+(u.active?'<span class="pill good">activ</span>':'<span class="pill bad">inactiv</span>')+'</td>'
        +'<td>'+fmtLogin(u.last_login)+'</td>'
        +'<td>'+(u.has_badge?'<span class="pill good">are badge</span>':'<span class="pill warn">fără badge</span>')+'</td>'
        +'<td class="right"><button class="ghost sm" onclick="userLoginQR('+u.id+')">▦ QR conectare</button> <button class="ghost sm" onclick="userForm('+u.id+')">Edit</button></td></tr>';
    }).join("");
    el("utbl").innerHTML='<table><thead><tr><th>Nume</th><th>Email</th><th>Rol</th><th>Status</th><th>Ultima conectare</th><th>Badge mobil</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>';
  });
};
// Generează un badge QR de conectare rapidă pentru un operator (rotește tokenul; QR-urile vechi se invalidează).
window.userLoginQR = function(id){
  var u = (cache.users||[]).find(function(x){return x.id===id;});
  if(u&&u.has_badge&&!window.confirm(u.name+" are deja un badge. Dacă faci unul nou, cel vechi nu mai merge. Continui?")) return;
  api("POST","/api/users/"+id+"/login-token",{}).then(function(d){
    if(view==="users") VIEWS.users();
    showQR(d.payload, ((u&&u.name)||"operator")+" — conectare Zebra");
  }).catch(function(e){ toast(e.message,"bad"); });
};
window.userForm = function(id){
  var u = id ? cache.users.find(function(x){return x.id===id;}) : {role:"user_zebra",active:1};
  // normalizează rolul vechi (operator/viewer) la cel nou, ca să fie pre-selectat corect
  var curRole = (u.role==="operator")?"gestionar_sef":(u.role==="viewer")?"user_zebra":u.role;
  var roleSel='<div class="field"><label>Rol</label><select id="u_role">'
    + ["admin","gestionar_sef","user_zebra"].map(function(r){return '<option value="'+r+'"'+(curRole===r?' selected':'')+'>'+roleLabel(r)+'</option>';}).join("")
    + '</select></div>';
  modal((id?"Editează":"Adaugă")+" utilizator",
    field("Nume","u_name",u.name||"","","text","Numele angajatului care folosește aplicația.") + field("Email","u_email",u.email||"",id?"disabled":"","email","Emailul cu care angajatul se conectează.") + roleSel + fhint("User Zebra = doar execuție (recepție/expediere/picking) · Gestionar șef = tot operațional + management (fără utilizatori/setări/backup) · Admin = tot.")
    + field(id?"Parolă nouă (opțional)":"Parolă","u_pass","","","password",id?"Completează doar dacă vrei să schimbi parola.":"Parola inițială a angajatului."),
    function(){
      var body={ name:el("u_name").value, email:el("u_email").value, role:el("u_role").value, password:el("u_pass").value||undefined };
      var pr = id ? api("PUT","/api/users/"+id,body) : api("POST","/api/users",body);
      pr.then(function(){ closeModal(); toast("Salvat"); go("users"); }).catch(function(e){ toast(e.message,"bad"); });
    });
};

/* ---------------- Paleți (staff) ---------------- */
VIEWS.pallets = function(){
  var addBtn = can("operator") ? '<button class="ghost" onclick="palletSplitUI()">✂️ Spargere / mutare</button> <button onclick="palletForm()">+ Palet</button>' : '';
  setMain(topbar("Paleți", addBtn) + '<div class="card" id="pal">…</div>');
  api("GET","/api/pallets").then(function(d){
    var rows=d.pallets.map(function(p){
      return '<tr><td><b>'+esc(p.code)+'</b></td><td>'+esc(p.client_name||"—")+'</td>'
        +'<td>'+(p.location_code?esc(p.location_code):'<span class="pill warn">neplasat</span>')+'</td>'
        +'<td class="right">'+esc(p.item_count)+'</td><td class="right">'+esc(p.total_qty)+'</td>'
        +'<td class="right"><button class="ghost sm" onclick="showQR(\\''+esc(p.code)+'\\',\\''+esc(p.code)+'\\')">▦ QR</button> <button class="ghost sm" onclick="palletDetail('+p.id+')">Vezi</button></td></tr>';
    }).join("");
    el("pal").innerHTML='<table><thead><tr><th>Cod palet</th><th>Client</th><th>Locație</th><th class="right">Produse</th><th class="right">Cant.</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan=6 class="muted center">Niciun palet</td></tr>')+'</tbody></table>';
  });
};
var palLines=[];
window.palletForm = function(){
  palLines=[{product_id:"",quantity:1}];
  setMain(topbar("Palet nou")
    + '<div class="card" style="padding:20px;max-width:640px"><div id="plmsg"></div>'
    + '<div class="row"><div style="flex:1">'+field("Cod palet","pl_code","","","text","Codul unic al paletului (ex: PAL-000123).")+'</div>'
    + '<div style="flex:1"><label>Client (proprietar)</label><select id="pl_client"><option value="">— fără —</option></select>'+fhint("Clientul care deține marfa de pe palet.")+'</div></div>'
    + '<div class="field"><label>Locație (spațiu)</label><select id="pl_loc"><option value="">— neplasat (draft) —</option></select>'+fhint("Spațiul unde stă paletul (ex: A-01-03).")+'</div>'
    + '<h2 style="margin-top:8px">Produse pe palet</h2>'+fhint("Adaugă produsele și cantitățile aflate pe palet.")+'<div id="pl_lines"></div>'
    + '<button class="ghost sm" onclick="palAddLine()" style="margin-top:8px">+ Adaugă produs</button>'
    + '<div style="margin-top:16px"><button onclick="palSubmit()">Creează paletul</button></div></div>');
  Promise.all([api("GET","/api/products"),api("GET","/api/clients"),api("GET","/api/locations")]).then(function(r){
    cache.palProducts=r[0].products.filter(function(p){return p.active;});
    el("pl_client").innerHTML='<option value="">— fără —</option>'+r[1].clients.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join("");
    el("pl_loc").innerHTML='<option value="">— neplasat (draft) —</option>'+r[2].locations.filter(function(l){return l.active;}).map(function(l){
      var full=(l.capacity>0 && l.used>=l.capacity);
      return '<option value="'+l.id+'"'+(full?' disabled':'')+'>'+esc(l.code)+(l.capacity>0?(' ('+l.used+'/'+l.capacity+')'):'')+(full?' — plin':'')+'</option>';
    }).join("");
    palRenderLines();
  });
};
window.palAddLine = function(){ palLines.push({product_id:"",quantity:1}); palRenderLines(); };
window.palRemoveLine = function(i){ palLines.splice(i,1); if(!palLines.length) palLines.push({product_id:"",quantity:1}); palRenderLines(); };
function palRenderLines(){
  var prods=cache.palProducts||[];
  el("pl_lines").innerHTML=palLines.map(function(l,i){
    var opts=prods.map(function(p){return '<option value="'+p.id+'"'+(String(l.product_id)===String(p.id)?' selected':'')+'>'+esc(p.sku+" — "+p.name)+'</option>';}).join("");
    return '<div class="row" style="margin-bottom:8px;align-items:flex-end"><div style="flex:3"><select onchange="palLines['+i+'].product_id=this.value"><option value="">— produs —</option>'+opts+'</select></div>'
      +'<div style="flex:1"><input type="number" min="1" value="'+esc(l.quantity)+'" onchange="palLines['+i+'].quantity=Number(this.value)"></div>'
      +'<button class="ghost sm" onclick="palRemoveLine('+i+')">✕</button></div>';
  }).join("");
}
window.palSubmit = function(){
  var items=palLines.filter(function(l){return l.product_id && Number(l.quantity)>0;}).map(function(l){return {product_id:Number(l.product_id),quantity:Number(l.quantity)};});
  var body={ code:el("pl_code").value, client_id:el("pl_client").value?Number(el("pl_client").value):null, location_id:el("pl_loc").value?Number(el("pl_loc").value):null, items:items };
  if(!body.code){ el("plmsg").innerHTML='<div class="pill bad" style="margin-bottom:12px">Codul paletului e obligatoriu</div>'; return; }
  api("POST","/api/pallets",body).then(function(){ toast("Palet creat"); go("pallets"); }).catch(function(e){ el("plmsg").innerHTML='<div class="pill bad" style="margin-bottom:12px">'+esc(e.message)+'</div>'; });
};
/* ---- Recepție pe palet / colet / palet ambalaje (creează unitatea + produse + stoc + aviz + etichetă) ---- */
function palKind(k){ return k==="colet"?"Colet":(k==="ambalaje"?"Palet ambalaje":"Palet"); }
var _palRec = { lines: [], products: [], kind: "palet", avizFile: null };
window.palletReceiveUI = function(kind){
  kind = (kind==="colet"||kind==="ambalaje") ? kind : "palet";
  _palRec = { lines: [], products: [], kind: kind, avizFile: null };
  var isColet = kind==="colet", isPal = !isColet;
  var kindLbl = palKind(kind), kindLc = kindLbl.toLowerCase();
  var pref = kind==="colet"?"COL":(kind==="ambalaje"?"AMB":"PAL");
  var today = new Date().toISOString().slice(0,10);
  var coleteField = isPal
    ? '<div style="flex:1"><label>Nr. colete pe palet</label><input id="pal_colete" type="number" min="0" placeholder="ex: 24"></div>'
    : '';
  setMain(topbar("Recepție "+kindLc, '<button class="ghost" onclick="go(\\'receive\\')">← Recepție</button>')
    + '<div class="card" style="padding:20px;max-width:660px"><div id="palmsg"></div>'
    + '<div class="row"><div style="flex:1"><label>Client (opțional)</label><select id="pal_client"><option value="">— intern (al companiei) —</option></select></div>'
    + '<div style="flex:1"><label>Locație *</label><select id="pal_loc"></select></div></div>'
    + '<div class="row">'+coleteField+'<div style="flex:1"><label>Nr. lot</label><input id="pal_lot" placeholder="ex: LOT-2026-014"></div></div>'
    + '<div class="row"><div style="flex:1"><label>Nr. aviz</label><input id="pal_aviz" placeholder="ex: 12345"></div>'
    + '<div style="flex:1"><label>Data recepției (de pe aviz)</label><input id="pal_recv" type="date" value="'+today+'"></div></div>'
    + '<div class="row"><div style="flex:1"><label>Cod '+kindLc+' (opțional)</label><input id="pal_code" placeholder="auto: '+pref+'-xxxxx"></div>'
    + '<div style="flex:1"><label>Aviz scanat (poză/PDF)</label><input id="pal_avizfile" type="file" accept="image/*,application/pdf" onchange="palReadAviz(this)"><div id="pal_aviz_info" class="muted" style="font-size:11.5px;margin-top:3px"></div></div></div>'
    + '<h2 style="font-size:14px;margin:16px 0 6px">Produse '+(isColet?'în colet':'pe palet')+'</h2>'
    + '<div class="row" style="align-items:flex-end;flex-wrap:wrap"><div style="flex:2;min-width:150px"><label>Produs</label><select id="pal_prod"></select></div>'
    + '<button type="button" class="ghost sm" onclick="palNewProduct()">+ Produs nou</button>'
    + '<div style="width:90px"><label>Nr. cutii</label><input id="pal_boxes" type="number" min="1" value="1"></div>'
    + '<div style="width:90px"><label>Buc/cutie</label><input id="pal_perbox" type="number" min="1" value="1"></div>'
    + '<button class="sm" onclick="palrAddLine()">Adaugă</button></div>'
    + '<div id="pal_lines" style="margin-top:10px"></div>'
    + '<button class="big" style="margin-top:16px" onclick="palReceiveSubmit()">Recepționează '+kindLc+'</button></div>');
  api("GET","/api/clients").then(function(d){ var s=el("pal_client"); if(s) s.innerHTML='<option value="">— intern (al companiei) —</option>'+(d.clients||[]).map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join(""); }).catch(function(){});
  api("GET","/api/locations").then(function(d){ var s=el("pal_loc"); if(s) s.innerHTML=(d.locations||[]).filter(function(l){return l.active;}).map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join(""); }).catch(function(){});
  api("GET","/api/products").then(function(d){ _palRec.products=d.products||[]; var s=el("pal_prod"); if(s) s.innerHTML=_palRec.products.map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+' ('+esc(p.barcode||p.sku)+')</option>';}).join(""); }).catch(function(){});
  palrRenderLines();
};
function palAvizInfo(){ var h=el("pal_aviz_info"); if(h) h.textContent=_palRec.avizFile?("Atașat: "+_palRec.avizFile.name+" ("+Math.round(_palRec.avizFile.data.length/1024)+" KB)"):""; }
// Creează un produs nou direct din formularul de recepție (client = cel selectat sus).
window.palNewProduct = function(){
  modal("Produs nou",
    field("Nume produs","pnp_name","","","text","Denumirea produsului.")
    + '<div class="field"><label>Cod de bare (EAN) — opțional</label><input id="pnp_bc" placeholder="lasă gol = cod intern automat"></div>'
    + field("UM","pnp_unit","buc","","text","Unitatea de măsură (buc, kg, cutie...)."),
    function(){
      var name=el("pnp_name")?el("pnp_name").value.trim():""; if(!name){ toast("Scrie numele produsului","bad"); return; }
      var body={ name:name, barcode:(el("pnp_bc")&&el("pnp_bc").value.trim())||"", unit:(el("pnp_unit")&&el("pnp_unit").value.trim())||"buc",
        client_id:(el("pal_client")&&el("pal_client").value)?Number(el("pal_client").value):null };
      api("POST","/api/products",body).then(function(r){
        var p=r.product; _palRec.products.push(p);
        var s=el("pal_prod"); if(s){ var o=document.createElement("option"); o.value=p.id; o.textContent=p.name+" ("+(p.barcode||p.sku)+")"; s.appendChild(o); s.value=String(p.id); }
        closeModal(); toast("Produs creat: "+p.name);
      }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv) sv.textContent="Creează";
};
window.palReadAviz = function(inp){
  var f = inp.files && inp.files[0]; if(!f){ _palRec.avizFile=null; palAvizInfo(); return; }
  if(f.type.indexOf("image/")===0){
    var img=new Image(), url=URL.createObjectURL(f);
    img.onload=function(){
      var max=1400, sc=Math.min(1, max/Math.max(img.width,img.height));
      var cw=Math.round(img.width*sc), ch=Math.round(img.height*sc);
      var c=document.createElement("canvas"); c.width=cw; c.height=ch;
      c.getContext("2d").drawImage(img,0,0,cw,ch);
      var data=c.toDataURL("image/jpeg",0.7); URL.revokeObjectURL(url);
      _palRec.avizFile={ name:(f.name||"aviz").replace(/\\.[^.]+$/,"")+".jpg", mime:"image/jpeg", data:data };
      palAvizInfo();
    };
    img.onerror=function(){ URL.revokeObjectURL(url); toast("Nu am putut citi imaginea","bad"); };
    img.src=url;
  } else {
    if(f.size > 1000000){ toast("Fișierul e prea mare (max ~1MB). Fă o poză în loc de PDF.","bad"); inp.value=""; return; }
    var r=new FileReader();
    r.onload=function(){ _palRec.avizFile={ name:f.name||"aviz", mime:f.type||"application/octet-stream", data:r.result }; palAvizInfo(); };
    r.readAsDataURL(f);
  }
};
window.palrAddLine = function(){
  var pid=el("pal_prod")?Number(el("pal_prod").value):0;
  var boxes=el("pal_boxes")?Number(el("pal_boxes").value):0;
  var per=el("pal_perbox")?Number(el("pal_perbox").value):0;
  if(!pid){ toast("Alege un produs","bad"); return; }
  if(!(boxes>0)||!(per>0)){ toast("Completează nr. cutii și buc/cutie","bad"); return; }
  var p=(_palRec.products||[]).find(function(x){return x.id===pid;});
  var ex=_palRec.lines.find(function(l){return l.product_id===pid;});
  if(ex){ ex.boxes=(ex.boxes||0)+boxes; ex.per_box=per; ex.quantity=ex.boxes*ex.per_box; }
  else _palRec.lines.push({product_id:pid, boxes:boxes, per_box:per, quantity:boxes*per, name:(p?p.name:("#"+pid)), code:(p?(p.barcode||p.sku):"")});
  if(el("pal_boxes")) el("pal_boxes").value=1;
  palrRenderLines();
};
window.palrDelLine = function(pid){ _palRec.lines=_palRec.lines.filter(function(l){return l.product_id!==pid;}); palrRenderLines(); };
function palrRenderLines(){
  var host=el("pal_lines"); if(!host) return;
  if(!_palRec.lines.length){ host.innerHTML='<div class="muted" style="font-size:13px">Niciun produs adăugat.</div>'; return; }
  var tot=_palRec.lines.reduce(function(a,l){return a+(l.quantity||0);},0);
  host.innerHTML='<table><thead><tr><th>Produs</th><th class="right">Cutii × buc</th><th class="right">Total</th><th></th></tr></thead><tbody>'
    +_palRec.lines.map(function(l){ return '<tr><td>'+esc(l.name)+' <span class="muted" style="font-size:11.5px">'+esc(l.code)+'</span></td><td class="right">'+(l.boxes&&l.per_box?(l.boxes+' × '+l.per_box):'—')+'</td><td class="right"><b>'+l.quantity+'</b></td><td class="right"><button class="danger sm" onclick="palrDelLine('+l.product_id+')">✕</button></td></tr>'; }).join("")
    +'<tr><td colspan="2" class="right"><b>Total bucăți</b></td><td class="right"><b>'+tot+'</b></td><td></td></tr>'
    +'</tbody></table>';
}
window.palReceiveSubmit = function(){
  var loc=el("pal_loc")?Number(el("pal_loc").value):0;
  if(!loc){ toast("Alege locația","bad"); return; }
  if(!_palRec.lines.length){ toast("Adaugă cel puțin un produs","bad"); return; }
  var body={ kind:_palRec.kind, location_id:loc,
    client_id: el("pal_client")&&el("pal_client").value?Number(el("pal_client").value):null,
    colete: el("pal_colete")&&el("pal_colete").value?Number(el("pal_colete").value):null,
    lot: el("pal_lot")&&el("pal_lot").value.trim()?el("pal_lot").value.trim():null,
    aviz: el("pal_aviz")&&el("pal_aviz").value.trim()?el("pal_aviz").value.trim():null,
    received_at: el("pal_recv")&&el("pal_recv").value?el("pal_recv").value:null,
    code: el("pal_code")&&el("pal_code").value.trim()?el("pal_code").value.trim():null,
    aviz_file: _palRec.avizFile || null,
    items:_palRec.lines.map(function(l){return {product_id:l.product_id, boxes:l.boxes, per_box:l.per_box, quantity:l.quantity};}) };
  api("POST","/api/pallets/receive",body).then(function(r){
    toast(palKind(_palRec.kind)+" recepționat: "+r.pallet.code);
    printPalletLabel(r.pallet, r.items);
    go("pallets");
  }).catch(function(e){ var m=el("palmsg"); if(m) m.innerHTML='<div class="pill bad" style="margin-bottom:12px">'+esc(e.message)+'</div>'; else toast(e.message,"bad"); });
};
function buildPalletLabelHTML(pallet, items, autoprint){
  var bc = lblBarcodeURL(pallet.code);
  var rows=(items||[]).map(function(i){ var bx=(i.boxes&&i.per_box)?(i.boxes+'×'+i.per_box+' = '):''; return '<tr><td>'+esc(i.product_name)+' <span style="color:#666">'+esc(i.sku||"")+'</span></td><td style="text-align:right">'+bx+esc(i.quantity)+' '+esc(i.unit||"")+'</td></tr>'; }).join("");
  var kindLbl = (pallet.kind==="colet") ? "COLET" : (pallet.kind==="ambalaje" ? "PALET AMBALAJE" : "PALET");
  var script = autoprint ? ('<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print()},250)}</scr'+'ipt>') : '';
  return '<html><head><meta charset="utf-8"><title>Etichetă '+esc(pallet.code)+'</title><style>@page{size:auto;margin:0}html,body{margin:0}body{font-family:Arial,Helvetica,sans-serif;color:#000;padding:10px}h1{font-size:20px;margin:0;text-align:center}table{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}td{border-bottom:1px solid #ddd;padding:3px 6px}.meta{font-size:13px;margin:4px 0;line-height:1.45}.code{font-size:22px;font-weight:bold;letter-spacing:1px;text-align:center}</style></head><body>'
    +'<h1>'+kindLbl+'</h1><div class="code">'+esc(pallet.code)+'</div>'
    +'<img src="'+bc+'" style="display:block;max-width:100%;max-height:120px;margin:6px auto">'
    +'<div class="meta">'
      +(pallet.client_name?('Client: <b>'+esc(pallet.client_name)+'</b><br>'):'')
      +(pallet.location_code?('Locație: <b>'+esc(pallet.location_code)+'</b><br>'):'')
      +(pallet.colete?('Nr. colete: <b>'+esc(pallet.colete)+'</b><br>'):'')
      +(pallet.lot?('Lot: <b>'+esc(pallet.lot)+'</b><br>'):'')
      +(pallet.aviz?('Aviz: <b>'+esc(pallet.aviz)+'</b><br>'):'')
      +(pallet.received_at?('Data recepției: <b>'+esc(pallet.received_at)+'</b><br>'):('Data: '+esc(new Date().toLocaleString())))+'</div>'
    +'<table><thead><tr><td><b>Produs</b></td><td style="text-align:right"><b>Cant.</b></td></tr></thead><tbody>'+(rows||'<tr><td colspan=2>—</td></tr>')+'</tbody></table>'
    +script+'</body></html>';
}
// Trimite eticheta de palet/colet la imprimantă prin agent (coadă de printare).
window.printPalletLabel = function(pallet, items){
  if(!pallet||!pallet.id) return;
  api("POST","/api/print/jobs",{type:"pallet", ref_id:pallet.id, code:pallet.code}).then(function(){ toast("Etichetă trimisă la imprimantă: "+pallet.code); }).catch(function(e){ toast(e.message,"bad"); });
};
/* ---- Imprimare etichete: prin agentul local ZPL (fără browser) ---- */
VIEWS.printstation = function(){
  setMain(topbar("Imprimare etichete")
    + '<div class="card" style="padding:16px">'
    + '<p>Etichetele trimise de pe Zebra sau din WMS se printează prin <b>agentul local</b> instalat pe calculatorul cu imprimanta Zebra.</p>'
    + '<div id="st_status" style="margin:8px 0;font-weight:600">Verific agentul…</div>'
    + '<div class="row" style="margin-top:6px"><button onclick="stationTest()">🖨️ Test print</button></div>'
    + (can("gestionar_sef") ? ('<div class="card" style="margin-top:14px;border:1px solid var(--brand);padding:12px"><b>⚙️ Agent de imprimare (pe PC-ul cu imprimanta)</b>'
      + '<div class="muted" style="font-size:12.5px;margin:4px 0 10px">Rulează un programel pe PC-ul cu imprimanta Zebra — trimite etichetele direct (ZPL), fără browser și fără nicio fereastră.</div>'
      + '<div class="field"><label>Numele imprimantei (exact ca în Windows)</label><input id="ag_printer" value="ZDesigner ZT411-300dpi">'+fhint("Îl vezi la Windows → Imprimante. Copiază-l exact.")+'</div>'
      + '<div class="field" style="max-width:220px"><label>Lățime etichetă (mm)</label><input id="ag_w" type="number" min="20" value="100">'+fhint("Lățimea rolei de etichete. Implicit 100 mm.")+'</div>'
      + '<div id="ag_token" class="muted" style="font-size:11.5px;margin:2px 0 8px">Token: …</div>'
      + '<div class="row" style="flex-wrap:wrap;gap:8px"><button onclick="agentDownloadSilent()">⬇️ Descarcă print-server (fundal)</button> <button class="ghost sm" onclick="agentDownload()">Varianta cu fereastră (.bat)</button> <button class="ghost sm" onclick="agentRegen()">Regenerează token</button></div>'
      + '<div style="margin-top:10px;font-weight:700;font-size:13px">🖥️ Print-server în fundal (recomandat):</div>'
      + '<ol class="muted" style="font-size:12.5px;line-height:1.7;margin:4px 0 0 18px"><li>Apasă <b>„Descarcă print-server (fundal)"</b> și pune fișierul <code>print-server-wms.vbs</code> pe PC-ul cu imprimanta.</li><li>Ca să pornească <b>singur la fiecare deschidere a calculatorului</b>: apasă <b>Win+R</b>, scrie <code>shell:startup</code>, Enter, și pune fișierul <code>.vbs</code> în folderul care se deschide.</li><li>Dublu-click pe el o dată acum (sau repornești PC-ul) — rulează <b>în fundal, fără nicio fereastră</b>, non-stop, și se re-pornește singur dacă pică.</li><li>Ca să-l oprești: Task Manager → Details → închizi procesele <code>wscript.exe</code> / <code>powershell.exe</code>.</li></ol>'
      + '<div class="muted" style="font-size:11.5px;margin-top:8px">Varianta „.bat" face același lucru dar lasă o fereastră neagră deschisă — bună doar pentru test.</div></div>') : '')
    + '<div class="card" style="margin-top:14px;padding:12px"><b>🖨️ Sau: printare prin browser (fără agent)</b>'
    + '<div class="muted" style="font-size:12.5px;margin:4px 0 8px">Ține pagina asta deschisă pe calculatorul cu imprimanta; etichetele din coadă se printează automat aici. <b>Folosește ori agentul, ori browserul — nu amândouă în același timp</b> (altfel se printează dublu).</div>'
    + '<div id="bst_status" class="muted" style="font-size:12.5px;margin-bottom:4px">Oprit.</div>'
    + '<div id="bst_count" style="font-size:13px;font-weight:600;margin-bottom:8px">În coadă: …</div>'
    + '<div class="row"><button onclick="printNow()">🖨️ Printează acum</button> <button class="ghost sm" onclick="startBrowserStation()">▶️ Pornește automat</button> <button class="ghost sm" onclick="stopBrowserStation()">⏹️ Oprește</button></div>'
    + '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:12.5px;font-weight:600">Cum printez fără fereastra de confirmare</summary>'
    + '<div class="muted" style="font-size:12px;line-height:1.6;margin-top:6px">Deschide pagina în <b>Google Chrome</b> pornit cu <code>--kiosk-printing</code> și pune imprimanta ca implicită. Atunci etichetele ies direct, fără dialog. (Merge și cu Edge/Brave.)</div></details>'
    + '</div>'
    + '</div>');
  stationStatusTick();
  if(window._stTimer) clearInterval(window._stTimer);
  window._stTimer=setInterval(stationStatusTick, 5000);
  if(window._bstTimer){ clearInterval(window._bstTimer); window._bstTimer=null; } // oprit la (re)intrare
  if(can("gestionar_sef")) agentLoadToken();
};
window.startBrowserStation = function(){
  if(!el("ps_iframe")){ var f=document.createElement("iframe"); f.id="ps_iframe"; f.style.cssText="position:fixed;left:-9999px;top:0;width:520px;height:760px;border:0"; document.body.appendChild(f); }
  window._stBusy=false;
  if(el("bst_status")) el("bst_status").innerHTML='<span style="color:var(--good)">● Pornit</span> — verific la fiecare 4 secunde. Ține fila deschisă.';
  stationTick();
  if(window._bstTimer) clearInterval(window._bstTimer);
  window._bstTimer=setInterval(stationTick, 4000);
  toast("Printare prin browser pornită");
};
window.stopBrowserStation = function(){
  if(window._bstTimer){ clearInterval(window._bstTimer); window._bstTimer=null; }
  var f=el("ps_iframe"); if(f) f.remove();
  if(el("bst_status")) el("bst_status").textContent="Oprit.";
  toast("Printare prin browser oprită");
};
function stationPrintHTML(html){
  var f=el("ps_iframe"); if(!f) return;
  var doc=f.contentWindow.document; doc.open(); doc.write(html); doc.close();
  setTimeout(function(){ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){} }, 400);
}
function stationLog(job){
  var h=el("bst_status"); if(!h) return;
  h.innerHTML='<span style="color:var(--good)">● Pornit</span> — ultima: <b>'+esc(job.code||("#"+job.id))+'</b> ('+new Date().toLocaleTimeString()+')';
}
function buildTestLabelHTML(title){
  return '<html><head><meta charset="utf-8"><title>Test</title><style>@page{size:auto;margin:0}html,body{margin:0}body{font-family:Arial;color:#000;padding:10px;text-align:center}h1{font-size:20px;margin:0 0 4px}img{max-width:100%;max-height:120px}</style></head><body>'
    +'<h1>TEST PRINT</h1><img src="'+lblBarcodeURL("TEST-OK")+'"><div>'+esc(title||"")+'</div></body></html>';
}
function combinedLabelCss(){
  return '@page{size:auto;margin:0}html,body{margin:0}'
    +'.pg{page-break-after:always;text-align:center;padding:10px;box-sizing:border-box}.pg:last-child{page-break-after:auto}'
    +'.pg .nm{font-size:15px;font-weight:bold;margin-bottom:4px}.pg img{max-width:100%;max-height:120px}.pg .cd{font-size:13px;letter-spacing:1px}.pg .mt{font-size:12px;color:#333;margin-top:4px}'
    +'.pg h1{font-size:20px;margin:0}.pg table{width:100%;border-collapse:collapse;margin-top:8px;font-size:12px}.pg td{border-bottom:1px solid #ddd;padding:2px 5px}.pg .meta{font-size:12px;margin:4px 0}'
    +boxLabelCss();
}
function labelFragment(it){
  var j=it.job;
  if(j.type==="test") return '<div class="pg"><div class="nm">TEST PRINT</div><img src="'+lblBarcodeURL("TEST-OK")+'"><div class="cd">'+esc(j.title||"")+'</div></div>';
  if(j.type==="product"){ var meta=(j.lot?("Lot: "+esc(j.lot)+"   "):"")+esc(new Date().toLocaleString()); return '<div class="pg"><div class="nm">'+esc(j.title||"")+'</div><img src="'+lblBarcodeURL(j.code)+'"><div class="cd">'+esc(j.code||"")+'</div><div class="mt">'+meta+'</div></div>'; }
  if(j.type==="box" && it.box) return buildBoxLabelBody(it.box);
  if(it.pallet){ var p=it.pallet.pallet, items=it.pallet.items;
    var rows=(items||[]).map(function(i){return '<tr><td>'+esc(i.product_name)+'</td><td style="text-align:right">'+esc(i.quantity)+'</td></tr>';}).join("");
    var kind=(p.kind==="colet")?"COLET":(p.kind==="ambalaje"?"PALET AMBALAJE":"PALET");
    return '<div class="pg"><h1>'+kind+'</h1><div style="font-size:22px;font-weight:bold">'+esc(p.code)+'</div><img src="'+lblBarcodeURL(p.code)+'"><div class="meta">'+(p.client_name?("Client: "+esc(p.client_name)):"")+(p.lot?(" · Lot: "+esc(p.lot)):"")+'</div><table><tbody>'+rows+'</tbody></table></div>'; }
  return '<div class="pg"><div class="cd">'+esc(j.code||"")+'</div></div>';
}
// Printează TOATE etichetele din coadă deodată (una pe pagină), într-un singur print.
function stationTick(){
  if(!el("ps_iframe")){ if(window._bstTimer){ clearInterval(window._bstTimer); window._bstTimer=null; } return; }
  if(window._stBusy) return;
  api("GET","/api/print/jobs").then(function(d){
    var jobs=d.jobs||[]; if(!jobs.length) return;
    window._stBusy=true;
    Promise.all(jobs.map(function(job){
      if(job.type==="box") return api("GET","/api/boxes/"+encodeURIComponent(job.code)).then(function(r){return {job:job, box:r.box};}).catch(function(){return {job:job};});
      if(job.type!=="test" && job.type!=="product") return api("GET","/api/pallets/"+job.ref_id).then(function(pd){return {job:job, pallet:pd};}).catch(function(){return {job:job};});
      return Promise.resolve({job:job});
    })).then(function(items){
      var body=items.map(labelFragment).join("");
      stationPrintHTML('<html><head><meta charset="utf-8"><title>Etichete</title><style>'+combinedLabelCss()+'</style></head><body>'+body+'</body></html>');
      return Promise.all(jobs.map(function(job){ return api("POST","/api/print/jobs/"+job.id+"/done").catch(function(){}); }));
    }).then(function(){ stationLog({code: jobs.length+" etichetă/e"}); })
      .catch(function(e){ toast(e.message,"bad"); })
      .then(function(){ setTimeout(function(){ window._stBusy=false; }, 1200); });
  }).catch(function(){});
}
function stationStatusTick(){
  var host=el("st_status"); if(!host){ if(window._stTimer){ clearInterval(window._stTimer); window._stTimer=null; } return; }
  api("GET","/api/print/status").then(function(s){
    if(s.online){ host.innerHTML='<span style="color:var(--good)">● Agent online</span>'+(s.station?(' <span class="muted" style="font-weight:400">· '+esc(s.station)+'</span>'):'')+(s.pending?(' <span class="muted" style="font-weight:400">· '+esc(s.pending)+' în coadă</span>'):''); }
    else { host.innerHTML='<span style="color:var(--bad)">● Agent offline</span> <span class="muted" style="font-weight:400">— pornește agentul pe PC-ul cu imprimanta</span>'; }
    var cc=el("bst_count"); if(cc) cc.textContent="În coadă: "+(s.pending||0)+" etichetă/e";
  }).catch(function(){ host.textContent="Nu am putut verifica agentul."; });
}
// Printează manual, o singură dată, tot ce e în coadă (fără să pornești bucla automată).
window.printNow = function(){
  if(!el("ps_iframe")){ var f=document.createElement("iframe"); f.id="ps_iframe"; f.style.cssText="position:fixed;left:-9999px;top:0;width:520px;height:760px;border:0"; document.body.appendChild(f); }
  window._stBusy=false;
  stationTick();
  toast("Trimit la imprimantă ce e în coadă…");
  setTimeout(stationStatusTick, 1500);
};
window.stationTest = function(){ api("POST","/api/print/test",{}).then(function(){ toast("Test trimis la imprimantă (prin agent)"); stationStatusTick(); }).catch(function(e){ toast(e.message,"bad"); }); };
var _agentToken="";
function agentLoadToken(){ api("GET","/api/print/agent-token").then(function(r){ _agentToken=r.token||""; if(el("ag_token")) el("ag_token").textContent="Token: "+_agentToken; }).catch(function(){ if(el("ag_token")) el("ag_token").textContent="Token: (indisponibil)"; }); }
window.agentRegen = function(){
  modal("Regenerează token agent","<p>Token-ul vechi nu va mai funcționa. Agenții existenți trebuie descărcați din nou. Continui?</p>", function(){
    api("POST","/api/print/agent-token/regen",{}).then(function(r){ _agentToken=r.token||""; if(el("ag_token")) el("ag_token").textContent="Token: "+_agentToken; closeModal(); toast("Token nou generat — redescarcă agentul"); }).catch(function(e){ toast(e.message,"bad"); });
  });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, regenerează"; sv.className="danger"; sv.style.display=""; }
};
window.agentDownload = function(){
  if(!_agentToken){ toast("Aștept token-ul…","bad"); return; }
  var printer=el("ag_printer")?el("ag_printer").value.trim():"ZDesigner ZT411-300dpi";
  var mm=el("ag_w")?Number(el("ag_w").value)||100:100;
  var dots=Math.round(mm/25.4*300);
  var u=API+"/print-agent.bat?token="+encodeURIComponent(_agentToken)+"&printer="+encodeURIComponent(printer)+"&w="+dots;
  window.location.href=u; // răspunsul e attachment -> se descarcă
  toast("Se descarcă agentul…");
};
// Print-server în fundal (launcher .vbs care rulează agentul ascuns, pornește singur).
window.agentDownloadSilent = function(){
  if(!_agentToken){ toast("Aștept token-ul…","bad"); return; }
  var printer=el("ag_printer")?el("ag_printer").value.trim():"ZDesigner ZT411-300dpi";
  var mm=el("ag_w")?Number(el("ag_w").value)||100:100;
  var dots=Math.round(mm/25.4*300);
  var u=API+"/print-agent.vbs?token="+encodeURIComponent(_agentToken)+"&printer="+encodeURIComponent(printer)+"&w="+dots;
  window.location.href=u;
  toast("Se descarcă print-server-ul…");
};

/* ================= Editor de etichetă (admin) ================= */
var _le = { type:"product", fields:[], tpl:{elements:[]} };
var LE_TYPES = [["product","Produs"],["pallet","Palet / colet"],["box","Cutie"]];
// Presetări gata făcute per tip (le aplici, apoi Salvezi).
var LE_PRESETS = {
  product:[
    {name:"Complet (nume + cod + lot/dată)", elements:[{field:"title",render:"text",size:"lg",align:"C"},{field:"code",render:"barcode",size:"lg",align:"C"},{field:"meta",render:"text",size:"sm",align:"C"}]},
    {name:"Doar cod de bare mare", elements:[{field:"code",render:"barcode",size:"lg",align:"C"}]},
    {name:"Nume + cod de bare", elements:[{field:"title",render:"text",size:"lg",align:"C"},{field:"code",render:"barcode",size:"md",align:"C"}]},
    {name:"Compact (etichetă mică)", elements:[{field:"title",render:"text",size:"md",align:"C"},{field:"code",render:"barcode",size:"sm",align:"C"}]},
    {name:"Cu lot pe rând separat", elements:[{field:"title",render:"text",size:"lg",align:"C"},{field:"code",render:"barcode",size:"md",align:"C"},{field:"lot",render:"text",size:"md",align:"C"},{field:"date",render:"text",size:"sm",align:"C"}]}
  ],
  pallet:[
    {name:"Complet", elements:[{field:"kind",render:"text",size:"lg",align:"C"},{field:"code",render:"text",size:"md",align:"C"},{field:"code",render:"barcode",size:"md",align:"C"},{field:"client",render:"text",size:"sm",align:"C"},{field:"lot",render:"text",size:"sm",align:"C"},{field:"date",render:"text",size:"sm",align:"C"}]},
    {name:"Doar cod palet (mare)", elements:[{field:"kind",render:"text",size:"lg",align:"C"},{field:"code",render:"barcode",size:"lg",align:"C"}]},
    {name:"Cod + client + lot", elements:[{field:"code",render:"text",size:"md",align:"C"},{field:"code",render:"barcode",size:"md",align:"C"},{field:"client",render:"text",size:"sm",align:"C"},{field:"lot",render:"text",size:"sm",align:"C"}]},
    {name:"Cu listă produse", elements:[{field:"kind",render:"text",size:"md",align:"C"},{field:"code",render:"barcode",size:"md",align:"C"},{field:"items",render:"text",size:"sm",align:"L"}]}
  ],
  box:[
    {name:"Ambele coduri (cutie + produs)", elements:[{field:"box_code",render:"barcode",size:"md",align:"C"},{field:"product_name",render:"text",size:"md",align:"C"},{field:"product_barcode",render:"barcode",size:"md",align:"C"},{field:"meta",render:"text",size:"sm",align:"C"}]},
    {name:"Doar cod cutie (mare)", elements:[{field:"box_code",render:"barcode",size:"lg",align:"C"}]},
    {name:"Cutie + produs + lot", elements:[{field:"box_code",render:"barcode",size:"md",align:"C"},{field:"product_name",render:"text",size:"md",align:"C"},{field:"lot",render:"text",size:"sm",align:"C"},{field:"qty",render:"text",size:"sm",align:"C"}]}
  ]
};
window.leApplyPreset = function(idx){
  if(idx===""||idx==null) return;
  var p=(LE_PRESETS[_le.type]||[])[Number(idx)]; if(!p) return;
  _le.tpl={ width_mm:_le.tpl.width_mm||100, height_mm:_le.tpl.height_mm||150, valign:_le.tpl.valign||"center", orient:_le.tpl.orient||"portrait", elements:JSON.parse(JSON.stringify(p.elements)) };
  leRenderRows(); lePreview();
  toast("Model aplicat — apasă Salvează ca să-l păstrezi");
};
VIEWS.labeleditor = function(){
  var tabs = LE_TYPES.map(function(t){ return '<button class="sm'+(_le.type===t[0]?'':' ghost')+'" onclick="leSetType(\\''+t[0]+'\\')">'+esc(t[1])+'</button>'; }).join(" ");
  var presets=(LE_PRESETS[_le.type]||[]);
  var presetSel = presets.length ? ('<div class="row" style="gap:6px;align-items:center;margin-bottom:10px"><span style="font-size:12.5px">Presetare:</span><select id="le_preset" onchange="leApplyPreset(this.value)" style="max-width:260px"><option value="">— alege un model —</option>'+presets.map(function(p,i){return '<option value="'+i+'">'+esc(p.name)+'</option>';}).join("")+'</select></div>') : '';
  setMain(topbar("Editor etichetă")
    + '<div class="card" style="padding:14px"><div class="row" style="gap:6px;margin-bottom:10px">'+tabs+'</div>'
    + presetSel
    + '<div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:10px">'
    + '<div class="field" style="width:110px;margin:0"><label>Lățime (mm)</label><input id="le_w" type="number" min="20" max="300" value="'+esc((_le.tpl.width_mm||100))+'" oninput="leSetDim(\\'width_mm\\',this.value)"></div>'
    + '<div class="field" style="width:110px;margin:0"><label>Înălțime (mm)</label><input id="le_h" type="number" min="20" max="400" value="'+esc((_le.tpl.height_mm||150))+'" oninput="leSetDim(\\'height_mm\\',this.value)"></div>'
    + '<div class="field" style="width:150px;margin:0"><label>Aliniere verticală</label><select id="le_valign" onchange="leSetDim(\\'valign\\',this.value)">'
    + [["top","Sus"],["center","Centru"],["spread","Distribuit"]].map(function(a){return '<option value="'+a[0]+'"'+((_le.tpl.valign||"center")===a[0]?' selected':'')+'>'+a[1]+'</option>';}).join("")
    + '</select></div>'
    + '<div class="field" style="width:140px;margin:0"><label>Orientare</label><select id="le_orient" onchange="leSetDim(\\'orient\\',this.value)">'
    + [["portrait","Portret"],["landscape","Landscape"]].map(function(a){return '<option value="'+a[0]+'"'+((_le.tpl.orient||"portrait")===a[0]?' selected':'')+'>'+a[1]+'</option>';}).join("")
    + '</select></div>'
    + '<div class="muted" style="font-size:11.5px;flex:1;min-width:180px">Pune dimensiunea reală a etichetei tale. Așa iese pe hârtie exact ca în previzualizare.</div>'
    + '</div>'
    + '<div class="muted" style="font-size:12.5px;margin-bottom:10px">Alege un model din „Presetare" sau construiește-ți eticheta pe rânduri. Data și ora se pun automat la print.</div>'
    + '<div class="grid" style="grid-template-columns:1fr 320px;gap:16px;align-items:start">'
    + '<div><div id="le_rows"></div><button class="sm" style="margin-top:8px" onclick="leAdd()">+ Adaugă rând</button></div>'
    + '<div><div style="font-weight:600;font-size:13px;margin-bottom:6px">Previzualizare</div><div style="border:1px solid var(--border);border-radius:8px;padding:6px;background:#fff"><canvas id="le_canvas" style="width:100%;display:block"></canvas></div>'
    + '<div class="muted" style="font-size:11.5px;margin-top:6px">Aproximativ — pe imprimanta Zebra iese centrat exact.</div></div>'
    + '</div>'
    + '<div class="row" style="margin-top:14px"><button onclick="leSave()">Salvează</button> <button class="ghost sm" onclick="leResetTpl()">Revino la implicit</button></div>'
    + '</div>');
  leLoad();
};
window.leSetType = function(t){ _le.type=t; go("labeleditor"); };
function leLoad(){
  api("GET","/api/print/label-template?type="+_le.type).then(function(r){
    _le.fields=r.fields||[]; _le.tpl=(r.template&&Array.isArray(r.template.elements))?r.template:{elements:[]};
    leRenderRows(); lePreview();
  }).catch(function(e){ toast(e.message,"bad"); });
}
function leCanBc(field){ var f=_le.fields.find(function(x){return x[0]===field;}); return !!(f&&f[2]); }
function leFieldLabel(field){ var f=_le.fields.find(function(x){return x[0]===field;}); return f?f[1]:field; }
function leRenderRows(){
  var host=el("le_rows"); if(!host) return;
  if(!_le.tpl.elements.length){ host.innerHTML='<div class="muted" style="font-size:12.5px;padding:8px 0">Niciun rând. Apasă „+ Adaugă rând".</div>'; return; }
  host.innerHTML=_le.tpl.elements.map(function(e,i){
    var canBc=leCanBc(e.field);
    var fopts=_le.fields.map(function(f){return '<option value="'+f[0]+'"'+(f[0]===e.field?' selected':'')+'>'+esc(f[1])+'</option>';}).join("");
    var isBc=(e.render==="barcode"&&canBc);
    var renderSel = canBc ? ('<select onchange="leSet('+i+',\\'render\\',this.value)"><option value="text"'+(!isBc?' selected':'')+'>Text</option><option value="barcode"'+(isBc?' selected':'')+'>Cod de bare</option></select>') : '<span class="muted" style="font-size:12px">text</span>';
    var sizes = isBc ? [["sm","Mic"],["md","Mediu"],["lg","Mare"]] : [["sm","Mic"],["md","Mediu"],["lg","Mare"],["xl","F. mare"]];
    var sizeSel='<select onchange="leSet('+i+',\\'size\\',this.value)">'+sizes.map(function(s){return '<option value="'+s[0]+'"'+(e.size===s[0]?' selected':'')+'>'+s[1]+'</option>';}).join("")+'</select>';
    var alignSel='<select onchange="leSet('+i+',\\'align\\',this.value)">'+[["L","Stânga"],["C","Centru"],["R","Dreapta"]].map(function(a){return '<option value="'+a[0]+'"'+(e.align===a[0]?' selected':'')+'>'+a[1]+'</option>';}).join("")+'</select>';
    var fixedInput = e.field==="fixed" ? ('<input placeholder="text fix" value="'+esc(e.text||"")+'" oninput="leSet('+i+',\\'text\\',this.value)" style="margin-top:6px;width:100%">') : '';
    return '<div class="card" style="padding:8px;margin-bottom:6px;background:var(--panel-2)">'
      +'<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">'
      +'<select onchange="leSet('+i+',\\'field\\',this.value)" style="flex:2;min-width:130px">'+fopts+'</select>'
      +renderSel+sizeSel+alignSel
      +'<span style="flex:1"></span>'
      +'<button class="ghost sm" onclick="leMove('+i+',-1)" title="Sus">▲</button>'
      +'<button class="ghost sm" onclick="leMove('+i+',1)" title="Jos">▼</button>'
      +'<button class="danger sm" onclick="leDel('+i+')">✕</button>'
      +'</div>'+fixedInput+'</div>';
  }).join("");
}
window.leSetDim = function(key,val){
  if(key==="valign"||key==="orient"){ _le.tpl[key]=val; }
  else { _le.tpl[key]=Math.max(20, Math.min(key==="height_mm"?400:300, Number(val)||(key==="height_mm"?150:100))); }
  lePreview();
};
window.leSet = function(i,key,val){
  var e=_le.tpl.elements[i]; if(!e) return;
  e[key]=val;
  if(key==="field"){ if(!leCanBc(val)) e.render="text"; leRenderRows(); }
  else if(key==="render"){ leRenderRows(); }
  lePreview();
};
window.leAdd = function(){
  var first=_le.fields[0]?_le.fields[0][0]:"fixed";
  _le.tpl.elements.push({field:first, render:"text", size:"md", align:"C", text:""});
  leRenderRows(); lePreview();
};
window.leDel = function(i){ _le.tpl.elements.splice(i,1); leRenderRows(); lePreview(); };
window.leMove = function(i,d){ var a=_le.tpl.elements; var j=i+d; if(j<0||j>=a.length) return; var t=a[i]; a[i]=a[j]; a[j]=t; leRenderRows(); lePreview(); };
function leSample(type){
  var d=new Date().toLocaleString();
  if(type==="pallet") return {kind:"PALET",code:"PAL-00001",client:"ACME SRL",location:"A1",lot:"LOT 1",aviz:"AV123",date:d,items:"Produs A  10\\nProdus B  5"};
  if(type==="box") return {box_code:"CUT-00001",product_barcode:"2000000002088",product_name:"CUTIA BEBELUSULUI",lot:"LOT 1",qty:"12",date:d,meta:"Lot: LOT 1   "+d};
  return {title:"CUTIA BEBELUSULUI",code:"2000000002088",lot:"LOT 1",date:d,meta:"Lot: LOT 1   "+d};
}
function lePreview(){
  var c=el("le_canvas"); if(!c) return;
  var cw=c.clientWidth||300;
  var wmm=Number(_le.tpl.width_mm)||100, hmm=Number(_le.tpl.height_mm)||150;
  var landscape=(_le.tpl.orient==="landscape");
  // cadrul de design (upright) desenat offscreen, apoi rotit la blit pentru landscape
  var offW = landscape ? Math.round(cw*(wmm/hmm)) : cw;
  var offH = Math.round(offW*(hmm/wmm));
  var visW = cw, visH = landscape ? Math.round(cw*(wmm/hmm)) : offH;
  var scale=offW/(wmm/25.4*300);
  var sample=leSample(_le.type), pad=Math.round(24*scale);
  var FSd={sm:24,md:32,lg:46,xl:62}, BHd={sm:90,md:150,lg:210};
  var blocks=[];
  _le.tpl.elements.forEach(function(e){
    var val=e.field==="fixed"?(e.text||""):sample[e.field];
    if(val==null||val==="") return;
    if(e.render==="barcode"&&leCanBc(e.field)){ var bh=(BHd[e.size]||BHd.md)*scale; blocks.push({t:"bc",val:String(val),align:e.align,bh:bh,h:bh+30*scale,gap:20*scale}); }
    else { var fs=(FSd[e.size]||FSd.md)*scale; var lc=e.field==="items"?String(val).split("\\n").length:1; blocks.push({t:"tx",val:String(val),align:e.align,fs:fs,field:e.field,h:fs*lc,gap:12*scale}); }
  });
  var contentH=blocks.reduce(function(a,b,i){return a+b.h+(i<blocks.length-1?b.gap:0);},0);
  var valign=_le.tpl.valign||"center", y0=pad, extra=0;
  if(valign==="center") y0=Math.max(pad,(offH-contentH)/2);
  else if(valign==="spread"&&blocks.length>1) extra=Math.max(0,(offH-contentH-2*pad)/(blocks.length-1));
  function ax(al,wpx){ if(al==="L")return pad; if(al==="R")return offW-pad-wpx; return (offW-wpx)/2; }
  // offscreen (design upright)
  var off=document.createElement("canvas"); off.width=offW; off.height=offH;
  var octx=off.getContext("2d"); octx.fillStyle="#fff"; octx.fillRect(0,0,offW,offH); octx.fillStyle="#000";
  // preload barcode images
  var imgs=[]; blocks.forEach(function(b){ if(b.t==="bc"){ var im=new Image(); im.src=lblBarcodeURL(b.val); b._img=im; imgs.push(im); } });
  function drawAll(){
    var yy=y0;
    blocks.forEach(function(b){
      if(b.t==="tx"){ octx.font="bold "+Math.max(7,b.fs)+"px Arial"; octx.textBaseline="top";
        var lines=b.field==="items"?b.val.split("\\n"):[b.val]; var ly=yy;
        lines.forEach(function(ln){ var wpx=octx.measureText(ln).width; octx.fillText(ln, ax(b.align,wpx), ly); ly+=b.fs+2; });
      } else if(b._img&&b._img.complete&&b._img.width){
        var wpx=Math.min(offW-2*pad,b._img.width), hpx=b.bh, x=ax(b.align,wpx); octx.drawImage(b._img,x,yy,wpx,hpx);
        octx.font=Math.max(7,11*scale)+"px Arial"; octx.textBaseline="top"; var tw=octx.measureText(b.val).width; octx.fillText(b.val, ax(b.align,tw), yy+hpx+1);
      }
      yy+=b.h+b.gap+extra;
    });
    // blit pe canvas vizibil
    c.width=visW; c.height=visH;
    var ctx=c.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,visW,visH);
    if(!landscape){ ctx.drawImage(off,0,0,visW,visH); }
    else { ctx.save(); ctx.translate(visW,0); ctx.rotate(Math.PI/2); ctx.drawImage(off,0,0,offW,offH,0,0,visH,visW); ctx.restore(); }
  }
  var pending=imgs.filter(function(im){return !im.complete;}).length;
  if(!pending){ drawAll(); }
  else { imgs.forEach(function(im){ if(im.complete) return; im.onload=function(){ pending--; if(pending<=0) drawAll(); }; im.onerror=function(){ pending--; if(pending<=0) drawAll(); }; }); drawAll(); }
}
window.leSave = function(){
  api("PUT","/api/print/label-template",{type:_le.type, template:{width_mm:_le.tpl.width_mm, height_mm:_le.tpl.height_mm, valign:_le.tpl.valign, orient:_le.tpl.orient, elements:_le.tpl.elements}}).then(function(){ toast("Șablon salvat pentru "+_le.type); }).catch(function(e){ toast(e.message,"bad"); });
};
window.leResetTpl = function(){
  modal("Revino la implicit","<p>Sigur revii la eticheta implicită pentru acest tip? Modificările tale se pierd.</p>", function(){
    api("POST","/api/print/label-template/reset",{type:_le.type}).then(function(r){ _le.tpl=r.template||{elements:[]}; closeModal(); leRenderRows(); lePreview(); toast("Revenit la implicit"); }).catch(function(e){ toast(e.message,"bad"); });
  });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, revino"; sv.className="danger"; sv.style.display=""; }
};
/* ---- Etichetă -> PDF descărcabil (fără librării: canvas -> JPEG -> PDF minimal) ---- */
function jpegToPdf(dataUrl, wpx, hpx){
  var jpg=atob(dataUrl.substring(dataUrl.indexOf(",")+1));
  var pw=Math.round(wpx*72/96*100)/100, ph=Math.round(hpx*72/96*100)/100;
  var content="q "+pw+" 0 0 "+ph+" 0 0 cm /Im0 Do Q";
  var objs=[null,
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+pw+" "+ph+"]/Resources<</XObject<</Im0 5 0 R>>>>/Contents 4 0 R>>",
    "<</Length "+content.length+">>\\nstream\\n"+content+"\\nendstream",
    "<</Type/XObject/Subtype/Image/Width "+wpx+"/Height "+hpx+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+jpg.length+">>\\nstream\\n"+jpg+"\\nendstream"
  ];
  var out="%PDF-1.4\\n", off=[];
  for(var i=1;i<=5;i++){ off[i]=out.length; out+=i+" 0 obj\\n"+objs[i]+"\\nendobj\\n"; }
  var xref=out.length;
  out+="xref\\n0 6\\n0000000000 65535 f \\n";
  for(var j=1;j<=5;j++){ out+=("0000000000"+off[j]).slice(-10)+" 00000 n \\n"; }
  out+="trailer\\n<</Size 6/Root 1 0 R>>\\nstartxref\\n"+xref+"\\n%%EOF";
  var arr=new Uint8Array(out.length);
  for(var k=0;k<out.length;k++) arr[k]=out.charCodeAt(k)&0xff;
  return new Blob([arr],{type:"application/pdf"});
}
function renderLabelCanvas(head, bcUrl, body, cb){
  var img=new Image();
  img.onload=function(){
    var W=520, pad=18;
    var imgW=Math.min(W-2*pad, img.width), imgH=img.height*(imgW/img.width);
    var h=pad + head.length*30 + 8 + imgH + 10 + body.length*20 + pad;
    var c=document.createElement("canvas"); c.width=W; c.height=Math.ceil(h);
    var ctx=c.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle="#000"; ctx.textAlign="center";
    var y=pad+22;
    head.forEach(function(t){ ctx.font="bold 22px Arial"; ctx.fillText(String(t), W/2, y); y+=30; });
    y+=6; ctx.drawImage(img,(W-imgW)/2,y,imgW,imgH); y+=imgH+14;
    ctx.font="14px Arial";
    body.forEach(function(t){ ctx.fillText(String(t), W/2, y); y+=20; });
    cb(c);
  };
  img.onerror=function(){ cb(null); };
  img.src=bcUrl;
}
function downloadLabelPdf(head, code, body, filename){
  renderLabelCanvas(head, lblBarcodeURL(code||""), (body||[]), function(c){
    if(!c){ toast("Nu am putut genera eticheta","bad"); return; }
    var blob=jpegToPdf(c.toDataURL("image/jpeg",0.92), c.width, c.height);
    var url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url; a.download=filename||("eticheta.pdf"); document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  });
}
window.prodLabelPdf=function(id){
  var p=(cache.products||[]).find(function(x){return x.id===id;}); if(!p) return;
  if(!(p.barcode||p.sku)){ toast("Produsul nu are cod","bad"); return; }
  prodPrintDialog([id], true);
};
window.palletLabelPdf=function(pallet, items){
  var kindLbl=(pallet.kind==="colet")?"COLET":(pallet.kind==="ambalaje"?"PALET AMBALAJE":"PALET");
  var body=[];
  if(pallet.client_name) body.push("Client: "+pallet.client_name);
  if(pallet.location_code) body.push("Locatie: "+pallet.location_code);
  if(pallet.colete) body.push("Colete: "+pallet.colete);
  if(pallet.lot) body.push("Lot: "+pallet.lot);
  if(pallet.aviz) body.push("Aviz: "+pallet.aviz);
  (items||[]).forEach(function(it){ body.push(it.product_name+": "+it.quantity+(it.boxes&&it.per_box?(" ("+it.boxes+"x"+it.per_box+")"):"")); });
  downloadLabelPdf([kindLbl, pallet.code], pallet.code, body, "eticheta_"+pallet.code+".pdf");
};
function buildProductLabelHTML(barcode, name, autoprint, lot){
  var bc=lblBarcodeURL(barcode||"");
  var script = autoprint ? ('<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print()},250)}</scr'+'ipt>') : '';
  var meta = (lot?('Lot: '+esc(lot)):'') + (lot?' · ':'') + esc(new Date().toLocaleString());
  return '<html><head><meta charset="utf-8"><title>Etichetă '+esc(barcode||"")+'</title><style>@page{size:auto;margin:0}html,body{margin:0}body{font-family:Arial,Helvetica,sans-serif;color:#000;padding:8px;text-align:center;box-sizing:border-box;min-height:100vh;display:flex;flex-direction:column;justify-content:center;align-items:center}.nm{font-size:15px;font-weight:bold;margin-bottom:4px}img{max-width:100%;max-height:120px}.cd{font-size:13px;margin-top:2px;letter-spacing:1px}.mt{font-size:12px;margin-top:4px;color:#333}</style></head><body>'
    +'<div class="nm">'+esc(name||"")+'</div><img src="'+bc+'"><div class="cd">'+esc(barcode||"")+'</div><div class="mt">'+meta+'</div>'+script+'</body></html>';
}

/* ---- Etichete de cutie: cod unic de cutie (CUT-...) + codul produsului, ambele scanabile ---- */
window.palBoxLabels = function(id){
  api("GET","/api/pallets/"+id).then(function(d){
    var p=d.pallet;
    if(!(d.items||[]).length){ toast("Paletul nu are produse","bad"); return; }
    var rows=d.items.map(function(it){
      return '<tr><td><b>'+esc(it.sku)+'</b><br><span class="muted" style="font-size:12px">'+esc(it.product_name)+'</span></td>'
        +'<td><input id="bxq_'+it.product_id+'" type="number" min="0" value="'+esc(it.per_box||1)+'" style="width:78px"></td>'
        +'<td><input id="bxn_'+it.product_id+'" type="number" min="1" value="'+esc(it.boxes||1)+'" style="width:78px"></td>'
        +'<td><button class="sm" onclick="palBoxGen('+id+','+it.product_id+')">Generează</button></td></tr>';
    }).join("");
    modal("Etichete cutii — "+esc(p.code),
      '<div class="muted" style="font-size:12.5px;margin-bottom:10px">Fiecare cutie primește un cod unic <b>CUT-...</b> (scanabil). Eticheta arată codul cutiei ȘI codul produsului. Alege câte etichete printezi pe fiecare produs.</div>'
      +'<table><thead><tr><th>Produs</th><th>Buc/cutie</th><th>Nr. etichete</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>'
      +'<div id="bxresult" style="margin-top:12px"></div>', null);
    var sv=el("modalSave"); if(sv) sv.style.display="none";
  }).catch(function(e){ toast(e.message,"bad"); });
};
var _boxSet=[];
window.palBoxGen = function(palletId, productId){
  var q=el("bxq_"+productId), n=el("bxn_"+productId);
  var quantity=q?Number(q.value):0, count=n?Number(n.value):0;
  if(!(count>0)){ toast("Pune nr. de etichete","bad"); return; }
  api("POST","/api/pallets/"+palletId+"/boxes",{product_id:productId, count:count, quantity:quantity}).then(function(r){
    _boxSet=r.boxes||[];
    if(!_boxSet.length){ toast("Nicio etichetă generată","bad"); return; }
    var first=_boxSet[0].code, last=_boxSet[_boxSet.length-1].code;
    var host=el("bxresult"); if(host){
      host.innerHTML='<div class="card" style="padding:12px;background:var(--panel-2)"><b>'+_boxSet.length+' etichete generate</b> <span class="muted">('+esc(first)+(first!==last?(' … '+esc(last)):'')+')</span>'
        +'<div class="row" style="margin-top:8px"><button class="sm" onclick="boxLabelsPrint()">🖨️ Printează</button> <button class="ghost sm" onclick="boxLabelsPdf()">📄 PDF</button></div></div>';
    }
    toast(_boxSet.length+" etichete generate");
  }).catch(function(e){ toast(e.message,"bad"); });
};
function boxLabelCss(){
  return '@page{size:auto;margin:0}html,body{margin:0}body{font-family:Arial,Helvetica,sans-serif;color:#000}'
    +'.lbl{page-break-after:always;text-align:center;padding:10px 8px;box-sizing:border-box;min-height:100vh;display:flex;flex-direction:column;justify-content:center;align-items:center}'
    +'.lbl:last-child{page-break-after:auto}'
    +'.t{font-size:11px;letter-spacing:2px;color:#555}.c{font-size:20px;font-weight:bold;letter-spacing:1px;margin:2px 0 3px}'
    +'.nm{font-size:14px;font-weight:bold;margin:8px 0 2px}.c2{font-size:12px;letter-spacing:1px;margin-top:2px}'
    +'.meta{font-size:12px;color:#333;margin-top:6px}img{max-width:100%;max-height:90px}';
}
function buildBoxLabelBody(box){
  return '<div class="lbl">'
    +'<div class="t">CUTIE</div><div class="c">'+esc(box.code)+'</div>'
    +'<img src="'+lblBarcodeURL(box.code)+'">'
    +'<div class="nm">'+esc(box.product_name||"")+'</div>'
    +'<img src="'+lblBarcodeURL(box.product_barcode||box.code)+'">'
    +'<div class="c2">'+esc(box.product_barcode||"")+'</div>'
    +'<div class="meta">'+(box.quantity?('Buc/cutie: <b>'+esc(box.quantity)+'</b>'):'')
      +(box.lot?(' · Lot: '+esc(box.lot)):'')+(box.pallet_code?(' · '+esc(box.pallet_code)):'')+'</div>'
    +'<div class="meta">'+esc(new Date().toLocaleString())+'</div>'
    +'</div>';
}
window.boxLabelsPrint = function(){
  if(!_boxSet.length){ toast("Generează întâi etichetele","bad"); return; }
  var n=0;
  _boxSet.forEach(function(b){ if(b.id){ api("POST","/api/print/jobs",{type:"box", ref_id:b.id, code:b.code, title:b.product_name, lot:b.lot||null}).catch(function(){}); n++; } });
  toast(n+" etichete de cutie trimise la imprimantă");
};
// Canvas cu 2 coduri de bare (pentru PDF)
function renderBoxLabelCanvas(box, cb){
  var imgB=new Image(), imgP=new Image(), loaded=0, ok=true;
  function step(){ loaded++; if(loaded<2) return; if(!ok){ cb(null); return; } draw(); }
  imgB.onload=step; imgP.onload=step;
  imgB.onerror=function(){ ok=false; step(); }; imgP.onerror=function(){ ok=false; step(); };
  function draw(){
    var W=520, pad=18;
    var bw=Math.min(W-2*pad,imgB.width), bh=imgB.height*(bw/imgB.width);
    var pw=Math.min(W-2*pad,imgP.width), ph=imgP.height*(pw/imgP.width);
    var meta=[]; if(box.quantity) meta.push("Buc/cutie: "+box.quantity); if(box.lot) meta.push("Lot: "+box.lot); if(box.pallet_code) meta.push(box.pallet_code);
    var h=pad+18+26+8+bh+10 + 22+ph+18 + (meta.length?20:0) + pad;
    var c=document.createElement("canvas"); c.width=W; c.height=Math.ceil(h);
    var ctx=c.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,W,c.height);
    ctx.fillStyle="#000"; ctx.textAlign="center";
    var y=pad+14;
    ctx.font="12px Arial"; ctx.fillText("CUTIE", W/2, y); y+=22;
    ctx.font="bold 22px Arial"; ctx.fillText(String(box.code||""), W/2, y); y+=10;
    ctx.drawImage(imgB,(W-bw)/2,y,bw,bh); y+=bh+22;
    ctx.font="bold 14px Arial"; ctx.fillText(String(box.product_name||""), W/2, y); y+=8;
    ctx.drawImage(imgP,(W-pw)/2,y,pw,ph); y+=ph+16;
    ctx.font="12px Arial"; ctx.fillText(String(box.product_barcode||""), W/2, y); y+=18;
    if(meta.length){ ctx.fillText(meta.join(" · "), W/2, y); }
    cb(c);
  }
  imgB.src=lblBarcodeURL(box.code||"");
  imgP.src=lblBarcodeURL(box.product_barcode||box.code||"");
}
// PDF cu mai multe pagini (o etichetă pe pagină)
function jpegsToPdf(pages){
  var objList=[]; objList[1]="<</Type/Catalog/Pages 2 0 R>>";
  var kids=[];
  pages.forEach(function(pg,i){
    var pageNo=3+i*3, contentNo=pageNo+1, imageNo=pageNo+2;
    kids.push(pageNo+" 0 R");
    var pw=Math.round(pg.wpx*72/96*100)/100, ph=Math.round(pg.hpx*72/96*100)/100;
    var content="q "+pw+" 0 0 "+ph+" 0 0 cm /Im0 Do Q";
    objList[pageNo]="<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+pw+" "+ph+"]/Resources<</XObject<</Im0 "+imageNo+" 0 R>>>>/Contents "+contentNo+" 0 R>>";
    objList[contentNo]="<</Length "+content.length+">>\\nstream\\n"+content+"\\nendstream";
    objList[imageNo]="<</Type/XObject/Subtype/Image/Width "+pg.wpx+"/Height "+pg.hpx+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+pg.jpg.length+">>\\nstream\\n"+pg.jpg+"\\nendstream";
  });
  objList[2]="<</Type/Pages/Kids["+kids.join(" ")+"]/Count "+pages.length+">>";
  var total=2+pages.length*3;
  var out="%PDF-1.4\\n", off=[];
  for(var n=1;n<=total;n++){ off[n]=out.length; out+=n+" 0 obj\\n"+objList[n]+"\\nendobj\\n"; }
  var xref=out.length;
  out+="xref\\n0 "+(total+1)+"\\n0000000000 65535 f \\n";
  for(var m=1;m<=total;m++){ out+=("0000000000"+off[m]).slice(-10)+" 00000 n \\n"; }
  out+="trailer\\n<</Size "+(total+1)+"/Root 1 0 R>>\\nstartxref\\n"+xref+"\\n%%EOF";
  var arr=new Uint8Array(out.length);
  for(var k=0;k<out.length;k++) arr[k]=out.charCodeAt(k)&0xff;
  return new Blob([arr],{type:"application/pdf"});
}
window.boxLabelsPdf = function(){
  if(!_boxSet.length){ toast("Generează întâi etichetele","bad"); return; }
  var pages=[], i=0;
  (function next(){
    if(i>=_boxSet.length){ finish(); return; }
    renderBoxLabelCanvas(_boxSet[i], function(c){
      if(c){ var jpg=atob(c.toDataURL("image/jpeg",0.92).split(",")[1]); pages.push({jpg:jpg, wpx:c.width, hpx:c.height}); }
      i++; next();
    });
  })();
  function finish(){
    if(!pages.length){ toast("Nu am putut genera PDF-ul","bad"); return; }
    var blob=jpegsToPdf(pages), url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url; a.download="etichete_cutii.pdf"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast(pages.length+" etichete în PDF");
  }
};
window.viewAviz = function(id){
  fetch(API+"/api/pallets/"+id+"/aviz",{ headers: token?{Authorization:"Bearer "+token}:{} })
    .then(function(r){ if(!r.ok) throw new Error("Nu am putut încărca avizul"); return r.blob(); })
    .then(function(b){ var u=URL.createObjectURL(b); window.open(u,"_blank"); setTimeout(function(){URL.revokeObjectURL(u);},60000); })
    .catch(function(e){ toast(e.message,"bad"); });
};
/* ---- Expediere pe palet / colet (scanezi codul, vezi info, expediezi) ---- */
window.palletShipUI = function(){
  setMain(topbar("Expediere palet/colet", '<button class="ghost" onclick="go(\\'ship\\')">← Expediere</button>')
    + '<div class="card" style="padding:16px;max-width:660px">'
    + '<div class="field"><label>Scanează / scrie codul paletului sau coletului</label><div class="row"><input id="ps_code" style="flex:1" placeholder="ex: PAL-00001 / COL-00001" onkeydown="if(event.key===\\'Enter\\'){event.preventDefault();palShipFind();}"><button type="button" class="ghost" onclick="scanCamera(function(t){el(\\'ps_code\\').value=t;palShipFind();})">📷</button><button onclick="palShipFind()">Caută</button></div></div>'
    + '<div id="ps_res"></div></div>');
  setTimeout(function(){ if(el("ps_code")) el("ps_code").focus(); }, 60);
};
window.palShipFind = function(){
  var code=(el("ps_code")?el("ps_code").value:"").trim();
  if(!code){ toast("Scanează un cod","bad"); return; }
  api("GET","/api/pallets?code="+encodeURIComponent(code)).then(function(d){
    var p=(d.pallets||[])[0];
    if(!p){ if(el("ps_res")) el("ps_res").innerHTML='<div class="card center muted" style="margin-top:12px">Niciun palet/colet activ cu codul <b>'+esc(code)+'</b>. (Poate e deja expediat.)</div>'; return; }
    return api("GET","/api/pallets/"+p.id).then(function(dd){ palShipRender(dd.pallet, dd.items); });
  }).catch(function(e){ toast(e.message,"bad"); });
};
function palShipRender(p, items){
  window._psShip = { id:p.id, code:p.code, kind:p.kind, items:(items||[]) };
  var rows=(items||[]).map(function(it,idx){ var bx=(it.boxes&&it.per_box)?('<span class="muted" style="font-size:11.5px"> ('+it.boxes+'×'+it.per_box+')</span>'):'';
    return '<tr><td><b>'+esc(it.sku)+'</b></td><td>'+esc(it.product_name)+bx+'</td><td class="right">'+esc(it.quantity)+' '+esc(it.unit||"")+'</td>'
      +'<td class="right"><input id="psq_'+idx+'" type="number" min="0" max="'+it.quantity+'" value="'+it.quantity+'" style="width:80px"></td></tr>'; }).join("");
  var meta='<div class="muted" style="font-size:13px;line-height:1.7;margin-top:4px">'
    +'Tip: <b>'+palKind(p.kind)+'</b> · Client: <b>'+esc(p.client_name||"—")+'</b> · Locație: <b>'+esc(p.location_code||"—")+'</b><br>'
    +(p.colete?('Nr. colete: <b>'+esc(p.colete)+'</b> · '):'')+(p.lot?('Lot: <b>'+esc(p.lot)+'</b> · '):'')
    +(p.aviz?('Aviz: <b>'+esc(p.aviz)+'</b> · '):'')+(p.received_at?('Recepționat: <b>'+esc(p.received_at)+'</b>'):'')+'</div>';
  var shipped = p.status==="shipped";
  if(el("ps_res")) el("ps_res").innerHTML='<div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">'+esc(p.code)+'</h2>'+(shipped?'<span class="pill mut">expediat</span>':'<span class="pill good">'+esc(p.status)+'</span>')+'</div>'
    + meta
    + '<table style="margin-top:10px"><thead><tr><th>SKU</th><th>Produs</th><th class="right">Pe unitate</th><th class="right">Expediază</th></tr></thead><tbody>'+(rows||'<tr><td colspan=4 class="muted center">Fără produse</td></tr>')+'</tbody></table>'
    + (shipped?'':'<div class="muted" style="font-size:12.5px;margin-top:6px">Poți expedia <b>tot</b> sau doar o parte (fracție) — modifică valorile din „Expediază". Restul rămâne pe '+(p.kind==="colet"?"colet":"palet")+'.</div>')
    + (p.has_aviz?'<div style="margin-top:8px"><button class="ghost sm" onclick="viewAviz('+p.id+')">📄 Vezi avizul scanat</button></div>':'')
    + (shipped?'':'<button class="big" style="margin-top:12px;background:var(--bad)" onclick="palShipConfirm()">📤 Expediază</button>')
    + '</div>';
}
window.palShipConfirm = function(){
  var s=window._psShip; if(!s) return;
  var items=[], total=0, full=true;
  s.items.forEach(function(it,idx){ var v=el("psq_"+idx); var q=v?Math.max(0,Number(v.value)||0):0; q=Math.min(q, Number(it.quantity)); if(q>0){ items.push({product_id:it.product_id, quantity:q}); total+=q; } if(q<Number(it.quantity)) full=false; });
  if(!total){ toast("Pune cantități > 0","bad"); return; }
  modal("Expediază "+esc(s.code),
    '<p>Confirmi expedierea a <b>'+total+'</b> bucăți'+(full?' (tot)':' (parțial)')+' din '+(s.kind==="colet"?"colet":"palet")+'?</p>'+(full?'':'<p class="muted" style="font-size:13px">Restul rămâne pe '+(s.kind==="colet"?"colet":"palet")+', disponibil pentru altă expediere.</p>'),
    function(){ api("POST","/api/pallets/"+s.id+"/ship",{items:items}).then(function(r){ closeModal(); toast("Expediat: "+r.code+(r.partial?(" · rest "+r.remaining+" buc"):"")); palletShipUI(); }).catch(function(e){ toast(e.message,"bad"); }); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, expediază"; sv.className="danger"; }
};
/* ---- Spargere / mutare marfă de pe un palet pe altul (rubrică separată) ---- */
window.palletSplitUI = function(){
  setMain(topbar("Spargere / mutare palet", '<button class="ghost" onclick="go(\\'pallets\\')">← Paleți</button>')
    + '<div class="card" style="padding:16px;max-width:700px">'
    + '<div class="field"><label>Palet/colet SURSĂ — scanează / scrie codul</label><div class="row"><input id="sp_code" style="flex:1" placeholder="ex: PAL-00001" onkeydown="if(event.key===\\'Enter\\'){event.preventDefault();palSplitFind();}"><button type="button" class="ghost" onclick="scanCamera(function(t){el(\\'sp_code\\').value=t;palSplitFind();})">📷</button><button onclick="palSplitFind()">Caută</button></div></div>'
    + '<div id="sp_res"></div></div>');
  setTimeout(function(){ if(el("sp_code")) el("sp_code").focus(); }, 60);
};
window.palSplitFind = function(){
  var code=(el("sp_code")?el("sp_code").value:"").trim(); if(!code){ toast("Scrie un cod","bad"); return; }
  api("GET","/api/pallets?code="+encodeURIComponent(code)).then(function(d){
    var p=(d.pallets||[])[0];
    if(!p){ if(el("sp_res")) el("sp_res").innerHTML='<div class="card center muted" style="margin-top:12px">Niciun palet/colet activ cu codul <b>'+esc(code)+'</b>.</div>'; return; }
    return api("GET","/api/pallets/"+p.id).then(function(dd){ palSplitRender(dd.pallet, dd.items); });
  }).catch(function(e){ toast(e.message,"bad"); });
};
function palSplitRender(p, items){
  window._spSrc={ id:p.id, code:p.code, items:(items||[]) };
  var rows=(items||[]).map(function(it,idx){ return '<tr><td><b>'+esc(it.sku)+'</b> '+esc(it.product_name)+'</td><td class="right">'+esc(it.quantity)+' '+esc(it.unit||"")+'</td><td class="right"><input id="spq_'+idx+'" type="number" min="0" max="'+it.quantity+'" value="0" style="width:80px"></td></tr>'; }).join("");
  if(el("sp_res")) el("sp_res").innerHTML='<div class="card" style="margin-top:12px"><b>Sursă: '+esc(p.code)+'</b> <span class="muted">('+palKind(p.kind)+' · loc '+esc(p.location_code||"—")+')</span>'
    +'<table style="margin-top:8px"><thead><tr><th>Produs</th><th class="right">Pe palet</th><th class="right">Mută</th></tr></thead><tbody>'+(rows||'<tr><td colspan=3 class="muted center">Fără produse</td></tr>')+'</tbody></table>'
    +'<h2 style="font-size:14px;margin:14px 0 6px">Destinație</h2>'
    +'<div class="field"><label style="cursor:pointer"><input type="radio" name="spdest" value="exist" checked onchange="palSplitDestMode()" style="width:auto"> Palet existent</label> <label style="margin-left:14px;cursor:pointer"><input type="radio" name="spdest" value="new" onchange="palSplitDestMode()" style="width:auto"> Palet nou</label></div>'
    +'<div id="sp_exist"><div class="field"><label>Cod palet destinație</label><div class="row"><input id="sp_to" style="flex:1" placeholder="ex: PAL-00002"><button type="button" class="ghost" onclick="scanCamera(function(t){el(\\'sp_to\\').value=t;})">📷</button></div></div></div>'
    +'<div id="sp_new" style="display:none"><div class="row"><div style="flex:1"><label>Tip</label><select id="sp_kind"><option value="palet">Palet</option><option value="colet">Colet</option><option value="ambalaje">Palet ambalaje</option></select></div><div style="flex:1"><label>Locație</label><select id="sp_loc"></select></div></div></div>'
    +'<button class="big" style="margin-top:14px" onclick="palSplitSubmit()">Execută spargerea</button></div>';
  api("GET","/api/locations").then(function(d){ var s=el("sp_loc"); if(s) s.innerHTML=(d.locations||[]).filter(function(l){return l.active;}).map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join(""); }).catch(function(){});
}
window.palSplitDestMode = function(){ var mode=document.querySelector("input[name=spdest]:checked"); var m=mode?mode.value:"exist"; if(el("sp_exist")) el("sp_exist").style.display=(m==="exist"?"":"none"); if(el("sp_new")) el("sp_new").style.display=(m==="new"?"":"none"); };
window.palSplitSubmit = function(){
  var s=window._spSrc; if(!s) return;
  var items=[]; s.items.forEach(function(it,idx){ var v=el("spq_"+idx); var q=v?Math.max(0,Number(v.value)||0):0; q=Math.min(q,Number(it.quantity)); if(q>0) items.push({product_id:it.product_id, quantity:q}); });
  if(!items.length){ toast("Pune cantități de mutat (> 0)","bad"); return; }
  var mode=document.querySelector("input[name=spdest]:checked"); var m=mode?mode.value:"exist";
  var body={ items:items };
  if(m==="exist"){ var toc=(el("sp_to")&&el("sp_to").value.trim()); if(!toc){ toast("Scrie codul paletului destinație","bad"); return; } body.to_code=toc; }
  else { body.new_kind=el("sp_kind")?el("sp_kind").value:"palet"; body.new_location_id=(el("sp_loc")&&el("sp_loc").value)?Number(el("sp_loc").value):null; }
  api("POST","/api/pallets/"+s.id+"/split",body).then(function(r){ toast("Mutat din "+r.source+" în "+r.dest+(r.moved_stock?" (+transfer stoc)":"")); palSplitFind(); }).catch(function(e){ toast(e.message,"bad"); });
};
window.palletDetail = function(id){
  api("GET","/api/pallets/"+id).then(function(d){
    var p=d.pallet;
    var items='<table><thead><tr><th>SKU</th><th>Produs</th><th class="right">Cant.</th>'+(can("operator")?'<th></th>':'')+'</tr></thead><tbody>'
      + d.items.map(function(it){ var bx=(it.boxes&&it.per_box)?('<span class="muted" style="font-size:11.5px"> ('+it.boxes+'×'+it.per_box+')</span>'):''; return '<tr><td><b>'+esc(it.sku)+'</b></td><td>'+esc(it.product_name)+'</td><td class="right">'+esc(it.quantity)+bx+'</td>'+(can("operator")?'<td class="right"><button class="ghost sm" onclick="palDelItem('+id+','+it.id+')">✕</button></td>':'')+'</tr>'; }).join("")
      + '</tbody></table>';
    var actions='';
    if(can("operator")){
      actions='<div class="field" style="margin-top:14px"><label>Mută în locația</label><div class="row"><select id="pd_loc" style="flex:1"></select><button onclick="palMove('+id+')">Mută</button></div></div>'
        + '<h2 style="margin-top:10px;font-size:14px">Adaugă produs</h2><div class="row"><select id="pd_prod" style="flex:3"></select><input id="pd_qty" type="number" min="1" value="1" style="flex:1"><button onclick="palAddItem('+id+')">+</button></div>'
        + '<div class="row" style="margin-top:12px"><button class="danger sm" onclick="palDelete('+id+')">Șterge paletul</button></div>';
    }
    window._pdData = { pallet:p, items:d.items };
    var title = palKind(p.kind)+" "+esc(p.code)+(p.location_code?(" · "+esc(p.location_code)):" · neplasat");
    var meta='Client: <b>'+esc(p.client_name||"—")+'</b> · status: '+esc(p.status)
      +(p.colete?(' · '+esc(p.colete)+' colete'):'')+(p.lot?(' · lot '+esc(p.lot)):'')
      +(p.aviz?(' · aviz '+esc(p.aviz)):'')+(p.received_at?(' · recepție '+esc(p.received_at)):'');
    modal(title,
      '<div class="muted" style="margin-bottom:10px">'+meta+'</div>'
      +'<div class="row" style="margin-bottom:10px"><button class="ghost sm" onclick="printPalletLabel(_pdData.pallet,_pdData.items)">🏷️ Etichetă palet</button> <button class="ghost sm" onclick="palletLabelPdf(_pdData.pallet,_pdData.items)">📄 PDF</button>'
      +(can("operator")?' <button class="ghost sm" onclick="palBoxLabels('+id+')">📦 Etichete cutii</button>':'')
      +(p.has_aviz?' <button class="ghost sm" onclick="viewAviz('+id+')">📄 Vezi avizul scanat</button>':'')
      +'</div>'
      +items+actions, null);
    var sv=el("modalSave"); if(sv) sv.style.display="none";
    if(can("operator")){
      Promise.all([api("GET","/api/locations"),api("GET","/api/products")]).then(function(r){
        if(el("pd_loc")) el("pd_loc").innerHTML='<option value="">— scoate din locație —</option>'+r[0].locations.filter(function(l){return l.active;}).map(function(l){return '<option value="'+l.id+'"'+(l.id===p.location_id?' selected':'')+'>'+esc(l.code)+(l.capacity>0?(' ('+l.used+'/'+l.capacity+')'):'')+'</option>';}).join("");
        if(el("pd_prod")) el("pd_prod").innerHTML=r[1].products.filter(function(x){return x.active;}).map(function(x){return '<option value="'+x.id+'">'+esc(x.sku+" — "+x.name)+'</option>';}).join("");
      });
    }
  });
};
window.palMove = function(id){ api("PUT","/api/pallets/"+id,{location_id:el("pd_loc").value?Number(el("pd_loc").value):null}).then(function(){ closeModal(); toast("Palet mutat"); go("pallets"); }).catch(function(e){ toast(e.message,"bad"); }); };
window.palAddItem = function(id){ api("POST","/api/pallets/"+id+"/items",{product_id:Number(el("pd_prod").value),quantity:Number(el("pd_qty").value)}).then(function(){ toast("Adăugat"); palletDetail(id); }).catch(function(e){ toast(e.message,"bad"); }); };
window.palDelItem = function(id,itemId){ api("DELETE","/api/pallets/"+id+"/items/"+itemId).then(function(){ palletDetail(id); }).catch(function(e){ toast(e.message,"bad"); }); };
window.palDelete = function(id){ api("DELETE","/api/pallets/"+id).then(function(){ closeModal(); toast("Palet șters"); go("pallets"); }).catch(function(e){ toast(e.message,"bad"); }); };

/* ---------------- Clienți de depozitare (staff) ---------------- */
VIEWS.clients = function(){
  var addBtn = can("admin") ? '<button onclick="clientForm()">+ Client</button>' : '';
  setMain(topbar("Clienți de depozitare", addBtn) + '<div class="card" id="cln">…</div>');
  api("GET","/api/clients").then(function(d){
    cache.clients=d.clients;
    var rows=d.clients.map(function(c){
      var fiscal = c.cui ? ('<b>'+esc(c.cui)+'</b>'+(c.reg_com?('<div class="muted" style="font-size:11.5px">'+esc(c.reg_com)+'</div>'):'')) : '<span class="muted">—</span>';
      return '<tr><td><a href="#" onclick="clientDetail('+c.id+');return false" style="color:var(--accent,#3b82f6);font-weight:700;text-decoration:none">'+esc(c.name)+'</a>'+(c.address?('<div class="muted" style="font-size:11.5px">'+esc(c.address)+'</div>'):'')+'</td>'
        +'<td>'+fiscal+'</td><td>'+esc(c.email||"—")+'</td><td>'+esc(c.phone||"—")+'</td>'
        +'<td class="right">'+esc(c.product_count)+'</td><td class="right">'+esc(c.user_count)+'</td>'
        +'<td class="right"><button class="ghost sm" onclick="clientDetail('+c.id+')">Deschide</button>'+(can("admin")?' <button class="ghost sm" onclick="clientUsers('+c.id+')">Conturi</button> <button class="ghost sm" onclick="clientForm('+c.id+')">Edit</button> <button class="danger sm" onclick="deleteClient('+c.id+')">Șterge</button>':'')+'</td></tr>';
    }).join("");
    el("cln").innerHTML='<table><thead><tr><th>Client</th><th>CUI / Reg. Com.</th><th>Email</th><th>Telefon</th><th class="right">Produse</th><th class="right">Conturi</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan=7 class="muted center">Niciun client</td></tr>')+'</tbody></table>';
  });
};
/* ---- Dosar client (produse & stoc, comenzi, conturi, paleți) ---- */
var _cd=null, _cdTab="products";
window.clientDetail = function(id){
  api("GET","/api/clients/"+id+"/overview").then(function(d){ _cd=d; _cdTab="products"; renderClientDetail(); })
    .catch(function(e){ toast(e.message,"bad"); });
};
function cdTbtn(t,l){ return '<button class="sm'+(_cdTab===t?'':' ghost')+'" onclick="cdTab(\\''+t+'\\')">'+esc(l)+'</button>'; }
window.cdTab = function(t){ _cdTab=t; renderClientDetail(); };
function renderClientDetail(){
  var d=_cd, c=d.client, s=d.stats;
  var back='<button class="ghost sm" onclick="go(\\'clients\\')">← Clienți</button>';
  var actions=back
    + (can("operator")?' <button class="ghost" onclick="productForm()">+ Produs</button> <button class="ghost" onclick="go(\\'orders\\')">Comenzi</button>':'')
    + (can("admin")?' <button class="ghost" onclick="clientUsers('+c.id+')">Conturi</button> <button class="ghost" onclick="clientForm('+c.id+')">Edit</button>':'');
  var info='<div class="muted" style="font-size:13px;margin:2px 0 10px">'
    + (c.cui?('CUI '+esc(c.cui)+' · '):'') + (c.reg_com?(esc(c.reg_com)+' · '):'')
    + (c.email?(esc(c.email)+' · '):'') + (c.phone?esc(c.phone):'') + (c.address?('<div>'+esc(c.address)+'</div>'):'') + '</div>';
  var kpis='<div class="kpis">'
    + kpi(s.products,"Produse") + kpi(s.units,"Unități") + kpi(s.low,"Sub prag", s.low>0?"bad":null)
    + kpi(s.open_orders,"Comenzi deschise") + kpi(s.users,"Conturi") + kpi(s.pallets,"Paleți") + '</div>';
  var tabs='<div class="toolbar" id="cdtabs" style="margin-top:12px">'
    + cdTbtn("products","Produse & stoc") + cdTbtn("orders","Comenzi") + cdTbtn("users","Conturi") + cdTbtn("pallets","Paleți") + '</div>';
  setMain(topbar(c.name, actions) + info + kpis + tabs + '<div class="card" id="cdbody" style="margin-top:12px"></div>');
  el("cdbody").innerHTML=renderClientTab();
}
function renderClientTab(){
  var d=_cd;
  if(_cdTab==="orders"){
    var rows=(d.orders||[]).map(function(o){
      return '<tr onclick="orderDetail('+o.id+')" style="cursor:pointer"><td><b>'+esc(o.code)+'</b></td>'
        +'<td class="muted">'+esc(String(o.created_at).slice(0,16))+'</td>'
        +'<td>'+esc(o.recipient_name||"—")+(o.recipient_city?(' <span class="muted">· '+esc(o.recipient_city)+'</span>'):'')+(o.source==="portal"?' <span class="pill warn" style="font-size:10px">portal</span>':'')+'</td>'
        +'<td class="right">'+esc(o.line_count)+' prod. / '+esc(o.total_qty)+' buc.</td>'
        +'<td>'+orderStatusPill(o.status)+'</td></tr>';
    }).join("");
    return '<table><thead><tr><th>Comandă</th><th>Data</th><th>Destinatar</th><th class="right">Conținut</th><th>Status</th></tr></thead><tbody>'+(rows||'<tr><td colspan=5 class="muted center">Nicio comandă</td></tr>')+'</tbody></table>';
  }
  if(_cdTab==="users"){
    var us=(d.users||[]).map(function(u){ return '<tr><td>'+esc(u.name)+'</td><td class="muted">'+esc(u.email)+'</td><td>'+(u.active?'<span class="pill good">activ</span>':'<span class="pill bad">inactiv</span>')+'</td></tr>'; }).join("");
    return '<table><thead><tr><th>Nume</th><th>Email (login)</th><th>Status</th></tr></thead><tbody>'+(us||'<tr><td colspan=3 class="muted center">Niciun cont de portal</td></tr>')+'</tbody></table>'
      + (can("admin")?'<div style="margin-top:10px"><button class="ghost sm" onclick="clientUsers('+d.client.id+')">Gestionează conturile</button></div>':'');
  }
  if(_cdTab==="pallets"){
    var ps=(d.pallets||[]).map(function(p){ return '<tr onclick="palletDetail('+p.id+')" style="cursor:pointer"><td><b>'+esc(p.code)+'</b></td><td>'+esc(p.location_code||"—")+'</td><td><span class="pill mut">'+esc(p.status)+'</span></td></tr>'; }).join("");
    return '<table><thead><tr><th>Palet</th><th>Locație</th><th>Status</th></tr></thead><tbody>'+(ps||'<tr><td colspan=3 class="muted center">Niciun palet</td></tr>')+'</tbody></table>';
  }
  // products (default)
  var pr=(d.products||[]).map(function(p){
    var lowBadge=p.low?' <span class="pill bad">sub prag</span>':'';
    var resv=Number(p.reserved||0);
    return '<tr'+(p.low?' style="background:rgba(220,50,50,.06)"':'')+'><td><b>'+esc(p.barcode||p.sku)+'</b></td><td>'+esc(p.name)+'</td>'
      +'<td class="right">'+esc(p.total)+' '+esc(p.unit||"")+lowBadge+'</td>'
      +'<td class="right">'+(Number(p.reorder_point)>0?esc(p.reorder_point):'<span class="muted">—</span>')+'</td>'
      +'<td class="right">'+(resv>0?'<span class="pill warn">'+resv+'</span>':'<span class="muted">0</span>')+'</td>'
      +'<td class="right"><b>'+esc(p.available)+'</b></td></tr>';
  }).join("");
  return '<table><thead><tr><th>EAN</th><th>Produs</th><th class="right">În stoc</th><th class="right">Prag</th><th class="right">Rezervat</th><th class="right">Disponibil</th></tr></thead><tbody>'+(pr||'<tr><td colspan=6 class="muted center">Niciun produs</td></tr>')+'</tbody></table>';
}
window.clientForm = function(id){
  var c = id ? cache.clients.find(function(x){return x.id===id;}) : {};
  modal((id?"Editează":"Adaugă")+" client",
    field("Nume / denumire firmă","cl_name",c.name||"","","text","Denumirea completă a firmei client.")
    + '<div class="row"><div style="flex:1">'+field("CUI / CIF","cl_cui",c.cui||"","placeholder=\\'ex: RO12345678\\'","text","Codul fiscal (CUI) al firmei.")+'</div>'
    + '<div style="flex:1">'+field("Nr. Reg. Com.","cl_reg",c.reg_com||"","placeholder=\\'ex: J40/1234/2020\\'","text","Nr. Reg. Comerțului (ex: J40/1234/2020).")+'</div></div>'
    + '<div class="field"><label>Adresă sediu</label><textarea id="cl_addr" rows="2">'+esc(c.address||"")+'</textarea>'+fhint("Adresa sediului social al firmei.")+'</div>'
    + '<div class="row"><div style="flex:1">'+field("Email","cl_email",c.email||"","","email","Emailul oficial de contact al firmei.")+'</div>'
    + '<div style="flex:1">'+field("Telefon","cl_phone",c.phone||"","","text","Telefonul de contact al firmei.")+'</div></div>',
    function(){
      var body={ name:el("cl_name").value, email:el("cl_email").value, phone:el("cl_phone").value,
        cui:el("cl_cui").value, reg_com:el("cl_reg").value, address:el("cl_addr").value };
      var pr = id ? api("PUT","/api/clients/"+id,body) : api("POST","/api/clients",body);
      pr.then(function(){ closeModal(); toast("Salvat"); go("clients"); }).catch(function(e){ toast(e.message,"bad"); });
    });
};
window.deleteClient = function(id){
  var c=(cache.clients||[]).find(function(x){return x.id===id;});
  var name=c?c.name:("#"+id);
  modal("Confirmă ștergerea clientului",
    '<p>Sigur vrei să ștergi <b>definitiv</b> clientul <b>'+esc(name)+'</b>?</p>'
    +'<p class="pill bad" style="font-size:12.5px;display:block;padding:8px 10px">⚠️ Se șterg și conturile de portal și comenzile acestui client. Dacă mai are produse sau paleți în depozit, ștergerea e blocată — mută/șterge întâi marfa.</p>',
    function(){
      api("DELETE","/api/clients/"+id).then(function(){ closeModal(); toast("Client șters"); go("clients"); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, șterge clientul"; sv.className="danger"; }
};
window.clientUsers = function(id){
  var c = cache.clients.find(function(x){return x.id===id;});
  modal("Conturi portal — "+esc(c?c.name:""),
    '<div id="cu_list" class="muted">Se încarcă…</div>'
    + '<h2 style="margin:16px 0 8px;font-size:14px">Adaugă cont nou</h2>'
    + field("Nume persoană","cu_name","","","text","Numele persoanei care va folosi contul.") + field("Email (login)","cu_email","","","email","Emailul cu care clientul se conectează în portal.") + field("Parolă","cu_pass","","","password","Parola pe care i-o dai clientului la acces."),
    function(){
      var body={ name:el("cu_name").value, email:el("cu_email").value, password:el("cu_pass").value };
      api("POST","/api/clients/"+id+"/users",body).then(function(){ toast("Cont creat"); clientUsers(id); }).catch(function(e){ toast(e.message,"bad"); });
    });
  el("modalSave").textContent="Creează cont";
  api("GET","/api/clients/"+id+"/users").then(function(d){
    el("cu_list").innerHTML = d.users.length
      ? '<table><tbody>'+d.users.map(function(u){return '<tr><td>'+esc(u.name)+'</td><td class="muted">'+esc(u.email)+'</td><td>'+(u.active?'<span class="pill good">activ</span>':'<span class="pill bad">inactiv</span>')+'</td><td class="right"><button class="danger sm" onclick="deleteClientUser('+id+','+u.id+')">Șterge</button></td></tr>';}).join("")+'</tbody></table>'
      : '<div class="muted">Niciun cont încă. Creează unul mai jos ca clientul să se poată loga.</div>';
  }).catch(function(e){
    el("cu_list").innerHTML = '<div class="pill bad" style="display:block;padding:8px 12px">Nu am putut încărca conturile: '+esc(e.message)+'</div>';
  });
};
window.deleteClientUser = function(clientId, userId){
  if(!window.confirm("Sigur ștergi acest cont de portal? Persoana nu se va mai putea conecta.")) return;
  api("DELETE","/api/clients/"+clientId+"/users/"+userId).then(function(){ toast("Cont șters"); clientUsers(clientId); }).catch(function(e){ toast(e.message,"bad"); });
};

/* ---------------- Parteneri ---------------- */
var partnerFilter = "";
VIEWS.partners = function(){
  var addBtn = can("operator") ? '<button onclick="partnerForm()">+ Partener</button>' : '';
  var tabs = '<div class="toolbar">'+filterTab("partnerFilter","","Toți","loadPartners")
    + filterTab("partnerFilter","supplier","Furnizori","loadPartners")
    + filterTab("partnerFilter","customer","Clienți","loadPartners")+'</div>';
  setMain(topbar("Parteneri", addBtn) + tabs + '<div class="card" id="ptn">…</div>');
  loadPartners();
};
window.loadPartners = function(){
  api("GET","/api/partners"+(partnerFilter?("?type="+partnerFilter):"")).then(function(d){
    cache.partners=d.partners;
    var rows=d.partners.map(function(p){
      return '<tr><td><b>'+esc(p.name)+'</b></td><td><span class="pill mut">'+(p.type==="supplier"?"furnizor":"client")+'</span></td>'
        +'<td>'+esc(p.email||"—")+'</td><td>'+esc(p.phone||"—")+'</td>'
        +'<td class="right">'+(can("operator")?'<button class="ghost sm" onclick="partnerForm('+p.id+')">Edit</button>':'')+'</td></tr>';
    }).join("");
    el("ptn").innerHTML='<table><thead><tr><th>Nume</th><th>Tip</th><th>Email</th><th>Telefon</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan=5 class="muted center">Niciun partener</td></tr>')+'</tbody></table>';
  });
};
window.partnerForm = function(id){
  var p = id ? cache.partners.find(function(x){return x.id===id;}) : {type:"supplier"};
  var typeSel='<div class="field"><label>Tip</label><select id="pt_type">'
    +'<option value="supplier"'+(p.type==="supplier"?' selected':'')+'>Furnizor</option>'
    +'<option value="customer"'+(p.type==="customer"?' selected':'')+'>Client</option></select></div>';
  modal((id?"Editează":"Adaugă")+" partener",
    typeSel + fhint("Alege dacă e furnizor (de la care primești) sau client (către care livrezi).")
    + field("Nume","pt_name",p.name||"","","text","Numele partenerului sau al firmei.") + field("Email","pt_email",p.email||"","","email","Emailul de contact al partenerului.")
    + field("Telefon","pt_phone",p.phone||"","","text","Numărul de telefon de contact.") + field("Adresă","pt_addr",p.address||"","","text","Adresa partenerului."),
    function(){
      var body={ type:el("pt_type").value, name:el("pt_name").value, email:el("pt_email").value, phone:el("pt_phone").value, address:el("pt_addr").value };
      var pr = id ? api("PUT","/api/partners/"+id,body) : api("POST","/api/partners",body);
      pr.then(function(){ closeModal(); toast("Salvat"); loadPartners(); }).catch(function(e){ toast(e.message,"bad"); });
    });
};

/* ---------------- Comenzi ---------------- */
var orderFilter = "";
/* ---------------- Cutii fizice (cutie mare → cutii mici → produse) ---------------- */
var _boxProducts=[], _boxLocations=[];
VIEWS.boxes = function(){
  var addBtn = can("operator") ? '<button onclick="boxReceiveForm()">+ Recepție pe cutii</button>' : '';
  setMain(topbar("Cutii fizice", addBtn)
    + '<div class="card" style="padding:10px 14px;margin-bottom:12px"><div class="muted" style="font-size:12.5px">Cutii mari (📦) care conțin cutii mici (🔲) cu produse. Stocul pe bucăți rămâne sincronizat cu Stocul normal. Definește ambalarea la produs (Bucăți/cutie mică, Cutii mici/cutie mare).</div></div>'
    + '<div class="toolbar"><label style="margin:0">Client:</label><select id="bx_client" onchange="loadBoxTree()" style="max-width:220px"><option value="">Toți</option></select>'
    + ' <label style="margin:0">Locație:</label><select id="bx_loc" onchange="loadBoxTree()" style="max-width:200px"><option value="">Toate</option></select></div>'
    + '<div class="card" id="bx_tree">…</div>');
  Promise.all([api("GET","/api/products"), api("GET","/api/locations"), api("GET","/api/clients")]).then(function(r){
    _boxProducts=r[0].products||[]; _boxLocations=(r[1].locations||[]).filter(function(l){return l.active;});
    var lc=el("bx_loc"); if(lc) lc.innerHTML='<option value="">Toate</option>'+_boxLocations.map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join("");
    var cc=el("bx_client"); if(cc) cc.innerHTML='<option value="">Toți</option>'+((r[2].clients||[]).filter(function(c){return c.active;}).map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>';}).join(""));
    loadBoxTree();
  }).catch(function(e){ el("bx_tree").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
};
window.loadBoxTree = function(){
  var cid=el("bx_client")?el("bx_client").value:"", lid=el("bx_loc")?el("bx_loc").value:"";
  var qp=[]; if(cid) qp.push("client_id="+cid); if(lid) qp.push("location_id="+lid);
  api("GET","/api/boxes/tree"+(qp.length?("?"+qp.join("&")):"")).then(function(d){
    el("bx_tree").innerHTML=renderBoxTree(d.boxes||[]);
  }).catch(function(e){ el("bx_tree").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
};
function renderBoxTree(boxes){
  var masters=boxes.filter(function(b){return b.kind==="master";});
  var inners=boxes.filter(function(b){return b.kind==="inner";});
  var byParent={}; inners.forEach(function(x){ var p=x.parent_id||0; (byParent[p]=byParent[p]||[]).push(x); });
  var loose=byParent[0]||[];
  var totPieces=inners.reduce(function(s,k){return s+(Number(k.quantity)||0);},0);
  var sum='<div class="row" style="gap:16px;margin-bottom:10px;font-size:13px"><span>📦 <b>'+masters.length+'</b> cutii mari</span><span>🔲 <b>'+inners.length+'</b> cutii mici</span><span>Σ <b>'+totPieces+'</b> buc</span></div>';
  if(!masters.length && !loose.length) return sum+'<div class="muted center" style="padding:16px">Nicio cutie în stoc. Apasă „+ Recepție pe cutii".</div>';
  var mHtml=masters.map(function(m){
    var kids=byParent[m.id]||[];
    var pieces=kids.reduce(function(s,k){return s+(Number(k.quantity)||0);},0);
    var kidList=kids.map(function(k){ return '<span class="pill mut" style="font-size:10.5px;margin:2px">'+esc(k.code)+' ('+esc(k.quantity)+')</span>'; }).join("");
    var act=can("operator")?('<button class="sm" onclick="boxShip('+m.id+',\\'master\\',\\''+esc(m.code)+'\\')">🚚 Expediază</button> <button class="ghost sm" onclick="boxPrintLabel('+m.id+',\\''+esc(m.code)+'\\',\\''+esc(String(m.product_name||"").replace(/\\'/g,""))+'\\')">🖨️</button>'):'';
    return '<div class="card" style="margin-bottom:8px;padding:10px 12px;border-left:4px solid var(--brand)">'
      +'<div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'
      +'<div><b>📦 '+esc(m.code)+'</b> · '+esc(m.product_name)+(m.client_name?(' <span class="muted">· '+esc(m.client_name)+'</span>'):'')+'<div class="muted" style="font-size:12px">'+esc(kids.length)+' cutii mici · '+pieces+' buc'+(m.location_code?(' · 📍 '+esc(m.location_code)):'')+(m.lot?(' · lot '+esc(m.lot)):'')+'</div></div>'
      +'<div class="row" style="gap:6px">'+act+'</div></div>'
      +(kidList?'<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;color:var(--muted)">Vezi cutiile mici</summary><div style="margin-top:4px">'+kidList+'</div></details>':'')
      +'</div>';
  }).join("");
  var looseHtml='';
  if(loose.length){
    var lrows=loose.map(function(k){
      var act=can("operator")?('<button class="sm" onclick="boxShip('+k.id+',\\'inner\\',\\''+esc(k.code)+'\\')">🚚 Expediază</button> <button class="ghost sm" onclick="boxPrintLabel('+k.id+',\\''+esc(k.code)+'\\',\\''+esc(String(k.product_name||"").replace(/\\'/g,""))+'\\')">🖨️</button>'):'';
      return '<tr><td><b>🔲 '+esc(k.code)+'</b></td><td>'+esc(k.product_name)+'</td><td class="right">'+esc(k.quantity)+' buc</td><td>'+esc(k.location_code||"—")+'</td><td class="right">'+act+'</td></tr>';
    }).join("");
    looseHtml='<h2 style="font-size:14px;margin:14px 0 6px">Cutii mici libere (fără cutie mare)</h2><table><thead><tr><th>Cod</th><th>Produs</th><th class="right">Conținut</th><th>Locație</th><th></th></tr></thead><tbody>'+lrows+'</tbody></table>';
  }
  return sum+mHtml+looseHtml;
}
window.boxShip = function(id, kind, code){
  modal("Expediază "+(kind==="master"?"cutia mare":"cutia")+" "+esc(code),
    '<p>Confirmi expedierea '+(kind==="master"?'cutiei mari <b>'+esc(code)+'</b> (cu toate cutiile mici din ea)':'cutiei <b>'+esc(code)+'</b>')+'?</p>'
    +'<p class="muted" style="font-size:13px">Bucățile se scad din stoc, iar cutia se marchează ca expediată.</p>',
    function(){
      api("POST","/api/boxes/"+id+"/ship",{}).then(function(r){ closeModal(); toast("Expediat ✓ ("+(r.pieces||0)+" buc)"); loadBoxTree(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, expediază"; sv.className=""; }
};
window.boxPrintLabel = function(id, code, name){
  api("POST","/api/print/jobs",{type:"box", ref_id:id, code:code, title:name}).then(function(){ toast("Etichetă trimisă: "+code); }).catch(function(e){ toast(e.message,"bad"); });
};
window.boxReceiveForm = function(){
  var prodOpts=_boxProducts.map(function(p){ return '<option value="'+p.id+'">'+esc((p.barcode||p.sku))+' · '+esc(p.name)+'</option>'; }).join("");
  var locOpts=_boxLocations.map(function(l){ return '<option value="'+l.id+'">'+esc(l.code)+'</option>'; }).join("");
  modal("Recepție pe cutii",
    '<div class="field"><label>Produs</label><select id="bxr_prod" onchange="boxPackLoad()">'+prodOpts+'</select></div>'
    + '<div class="field"><label>Locație</label><select id="bxr_loc">'+locOpts+'</select></div>'
    + '<div class="field"><label>Configurație ambalare (lot)</label><select id="bxr_cfg" onchange="boxCfgApply()"></select><div id="bxr_pack" class="muted" style="font-size:12px;margin-top:4px"></div></div>'
    + '<div class="row" style="align-items:center;gap:16px;margin:4px 0;font-size:13px">'
      + '<label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer"><input type="checkbox" id="bxr_hasbax" checked onchange="boxCalc()"> 📦 Am bax</label>'
      + '<label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer"><input type="checkbox" id="bxr_hasinner" checked onchange="boxCalc()"> 🔲 Am cutie</label>'
      + '<span class="muted" style="font-size:11.5px">bifează nivelurile pe care le ai — se printează etichetele potrivite</span>'
    + '</div>'
    + '<div class="fhint" style="margin:2px 0 4px;font-weight:600">Ambalarea (1 bax = câte cutii × câte produse):</div>'
    + '<div class="row"><div style="flex:1">'+field("Cutii în bax","bxr_im","","","number","Câte cutii sunt într-un bax (cutie mare).")+'</div><div style="flex:1">'+field("Produse în cutie","bxr_pi","","","number","Câte produse (bucăți) sunt într-o cutie.")+'</div></div>'
    + '<div class="row"><div style="flex:1">'+field("Nr. baxuri recepționate","bxr_masters","","","number","Câte baxuri (cutii mari) pline primești.")+'</div></div>'
    + '<div class="field"><label>Cod bax propriu (opțional)</label><div class="row"><input id="bxr_code" style="flex:1" placeholder="Scanează codul de pe bax, sau lasă gol"><button type="button" class="ghost" onclick="scanCamera(function(t){el(\\'bxr_code\\').value=t;})">📷</button></div>'+fhint("Dacă baxul are cod de bare propriu, scanează-l — devine codul baxului (pentru UN bax). Gol = sistemul generează automat un cod CM-…")+'</div>'
    + '<details style="margin:2px 0 8px"><summary style="cursor:pointer;font-size:12.5px;color:var(--muted)">+ Cutii / bucăți în plus (în afara baxurilor)</summary><div class="row" style="margin-top:6px"><div style="flex:1">'+field("Cutii în plus","bxr_inners","","","number","Cutii separate, care nu sunt într-un bax.")+'</div><div style="flex:1">'+field("Bucăți în plus","bxr_pieces","","","number","Bucăți răzlețe, în afara cutiilor.")+'</div></div></details>'
    + field("Lot (opțional)","bxr_lot","","","text","Nr. lot, dacă există.")
    + '<div id="bxr_total" class="card" style="padding:8px 10px;background:var(--panel-2);font-size:13px"></div>',
    function(){
      var body={ product_id:Number(el("bxr_prod").value), location_id:Number(el("bxr_loc").value),
        pcs_per_inner:Number(el("bxr_pi").value)||0, inner_per_master:Number(el("bxr_im").value)||0,
        masters:Number(el("bxr_masters").value)||0, inners:Number(el("bxr_inners").value)||0, pieces:Number(el("bxr_pieces").value)||0,
        master_code:(el("bxr_code")&&el("bxr_code").value.trim())||null, lot:el("bxr_lot").value||null };
      var wantBax=!el("bxr_hasbax")||el("bxr_hasbax").checked, wantInner=!el("bxr_hasinner")||el("bxr_hasinner").checked;
      api("POST","/api/boxes/receive",body).then(function(r){
        closeModal(); toast("Recepționat ✓ ("+(r.total_pieces||0)+" buc)");
        if(can("operator") && r.boxes && r.boxes.length) boxOfferPrint(r.boxes,{master:wantBax,inner:wantInner});
        if(view==="boxes") loadBoxTree();
      }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv) sv.textContent="Recepționează";
  ["bxr_masters","bxr_inners","bxr_pieces","bxr_pi","bxr_im","bxr_code"].forEach(function(idf){ var e=el(idf); if(e) e.oninput=boxCalc; });
  boxPackLoad();
};
window.boxPackLoad = function(){
  var sel=el("bxr_prod"); if(!sel) return;
  var pid=Number(sel.value); var p=(_boxProducts||[]).find(function(x){return x.id===pid;})||{};
  var defOpt='<option value="def" data-pi="'+(p.pcs_per_inner||0)+'" data-im="'+(p.inner_per_master||0)+'">Implicit produs ('+(p.pcs_per_inner||0)+(p.inner_per_master?("×"+p.inner_per_master):"")+')</option>';
  if(el("bxr_cfg")) el("bxr_cfg").innerHTML=defOpt+'<option value="custom">Personalizat…</option>';
  if(el("bxr_pi")) el("bxr_pi").value=p.pcs_per_inner||"";
  if(el("bxr_im")) el("bxr_im").value=p.inner_per_master||"";
  // bifele „Am bax/Am cutie": din flagurile produsului, cu fallback pe ambalarea setată
  if(el("bxr_hasbax")) el("bxr_hasbax").checked = !!(p.has_bax || Number(p.inner_per_master)>0);
  if(el("bxr_hasinner")) el("bxr_hasinner").checked = (p.has_inner!=null && !p.has_inner && !(Number(p.pcs_per_inner)>0)) ? false : true;
  api("GET","/api/products/"+pid+"/packs").then(function(d){
    var cfgOpts=(d.packs||[]).map(function(c){ return '<option value="cfg:'+c.id+'" data-pi="'+c.pcs_per_inner+'" data-im="'+(c.inner_per_master||0)+'">'+esc(c.name)+' ('+c.pcs_per_inner+(c.inner_per_master?("×"+c.inner_per_master):"")+')</option>'; }).join("");
    if(el("bxr_cfg")) el("bxr_cfg").innerHTML=defOpt+cfgOpts+'<option value="custom">Personalizat…</option>';
  }).catch(function(){});
  boxCalc();
};
window.boxCfgApply = function(){
  var sel=el("bxr_cfg"); if(!sel) return;
  var o=sel.options[sel.selectedIndex];
  if(sel.value==="custom"){ if(el("bxr_pi")) el("bxr_pi").focus(); }
  else { if(el("bxr_pi")) el("bxr_pi").value=Number(o.getAttribute("data-pi"))||""; if(el("bxr_im")) el("bxr_im").value=Number(o.getAttribute("data-im"))||""; }
  boxCalc();
};
window.boxCalc = function(){
  var pi=Number((el("bxr_pi")||{}).value)||0, im=Number((el("bxr_im")||{}).value)||0;
  var packEl=el("bxr_pack"); if(packEl) packEl.textContent = pi>0 ? ("1 bax = "+(im>0?(im+" cutii × "+pi+" produse = "+(pi*im)+" buc"):(pi+" buc/cutie, fără bax"))) : "⚠ Setează produse în cutie.";
  var m=Number((el("bxr_masters")||{}).value)||0, inn=Number((el("bxr_inners")||{}).value)||0, pcs=Number((el("bxr_pieces")||{}).value)||0;
  var hasCode=!!(el("bxr_code")&&el("bxr_code").value.trim());
  if(hasCode && m<1) m=1; // cod propriu scanat = un bax
  var tot=m*pi*im+inn*pi+pcs;
  var calc=(m>0&&im>0&&pi>0)?(m+' baxuri × '+im+' cutii × '+pi+' produse'):'';
  var t=el("bxr_total"); if(t) t.innerHTML=(calc?(calc+' = '):'Total: ')+'<b>'+tot+'</b> buc'+(inn>0?(' · '+inn+' cutii în plus'):'')+(pcs>0?(' · '+pcs+' buc în plus'):'');
};
function boxOfferPrint(boxes, opts){
  opts=opts||{master:true,inner:true};
  // Baxurile (master) au cod generat propriu; cutiile (inner) poartă codul produsului.
  var sel=boxes.filter(function(b){ return (b.kind==="master"&&opts.master!==false) || (b.kind==="inner"&&opts.inner!==false); });
  var nm=sel.filter(function(b){return b.kind==="master";}).length, ni=sel.filter(function(b){return b.kind==="inner";}).length;
  if(!sel.length){ return; }
  modal("Etichete",
    '<p>Trimit etichetele la imprimantă?</p>'
    +'<p class="muted" style="font-size:12.5px">'+nm+' etichete bax (cod propriu) + '+ni+' etichete cutie (cod produs).</p>',
    function(){
      var n=0; sel.forEach(function(b){ api("POST","/api/print/jobs",{type:"box", ref_id:b.id, code:b.code, title:b.code}).catch(function(){}); n++; });
      closeModal(); toast(n+" etichete trimise la imprimantă");
    });
  var sv=el("modalSave"); if(sv) sv.textContent="Printează etichetele";
}
/* ---------------- CMR (scrisoare de transport) ---------------- */
var _cmrDefaults=null;
function cmrNo(n){ n=String(n||""); while(n.length<6) n="0"+n; return n; }
function cmrToday(){ var d=new Date(); function p(n){return (n<10?"0":"")+n;} return p(d.getDate())+"."+p(d.getMonth()+1)+"."+d.getFullYear(); }
function cf(label,id,val,ph){ return '<div class="field"><label>'+esc(label)+'</label><input id="'+id+'" value="'+esc(val||"")+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'></div>'; }
function cfa(label,id,val,rows){ return '<div class="field"><label>'+esc(label)+'</label><textarea id="'+id+'" rows="'+(rows||2)+'">'+esc(val||"")+'</textarea></div>'; }
VIEWS.cmr = function(){
  var btns = can("operator")?'<button onclick="cmrForm()">+ CMR nou</button>':'';
  if(can("admin")) btns += ' <button class="ghost" onclick="cmrConfig()">⚙️ Număr de pornire</button>';
  setMain(topbar("CMR — scrisori de transport", btns) + '<div class="card" id="cmr_list">…</div>');
  loadCmr();
};
window.cmrConfig = function(){
  api("GET","/api/cmr/defaults").then(function(d){
    _cmrDefaults=d;
    modal("Număr CMR",
      '<p class="muted" style="font-size:13px">Numărul se atribuie automat la salvare. Aici setezi de la ce număr să pornească (ex: 183, ca să continue seria ta).</p>'
      + field("Următorul număr CMR","cmr_cfg_next",d.next||"","","number","Primul CMR nou va primi acest număr; apoi crește automat.")
      + field("Serie","cmr_cfg_series",d.series||"WSD","","text","Ex: WSD"),
      function(){
        var body={ next:Number(el("cmr_cfg_next").value)||0, series:el("cmr_cfg_series").value||"WSD" };
        api("POST","/api/cmr/config",body).then(function(){ _cmrDefaults=null; closeModal(); toast("Salvat"); }).catch(function(e){ toast(e.message,"bad"); });
      });
  }).catch(function(e){ toast(e.message,"bad"); });
};
window.loadCmr = function(){
  api("GET","/api/cmr").then(function(d){
    var rows=(d.cmrs||[]).map(function(c){
      return '<tr><td><b>'+esc(c.series)+' '+cmrNo(c.number)+'</b></td><td>'+esc(c.consignee_name||"—")+'</td>'
        +'<td class="muted">'+esc(String(c.created_at).slice(0,16))+'</td>'
        +'<td class="right"><button class="ghost sm" onclick="cmrPreview('+c.id+')">👁️ Previzualizare</button> '
        +'<button class="sm" onclick="cmrPrint('+c.id+')">🖨️ Printează</button> '
        +'<button class="ghost sm" onclick="cmrForm('+c.id+')">Editează</button>'
        +(can("admin")?' <button class="danger sm" onclick="cmrDelete('+c.id+')">Șterge</button>':'')+'</td></tr>';
    }).join("");
    el("cmr_list").innerHTML='<table><thead><tr><th>CMR</th><th>Destinatar</th><th>Creat</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan=4 class="muted center">Niciun CMR încă</td></tr>')+'</tbody></table>';
  }).catch(function(e){ el("cmr_list").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
};
window.cmrForm = function(id, pre){
  var load = id ? api("GET","/api/cmr/"+id) : Promise.resolve({cmr: pre||{}});
  var defsP = _cmrDefaults ? Promise.resolve(_cmrDefaults) : api("GET","/api/cmr/defaults").then(function(d){ _cmrDefaults=d; return d; });
  Promise.all([load, defsP]).then(function(r){
    var c=r[0].cmr||{}, def=r[1]||{};
    var series=c.series||def.series||"WSD", number=c.number||def.number||"", carrier=c.carrier||def.carrier||"";
    var back='<button class="ghost sm" onclick="go(\\'cmr\\')">← CMR</button>';
    var body=''
      + '<div class="card" style="padding:14px;margin-bottom:12px"><div class="row" style="gap:10px;flex-wrap:wrap">'
      + '<div style="width:120px">'+cf("Serie","cmr_series",series)+'</div>'
      + '<div style="width:170px">'+(id
          ? cf("Număr","cmr_number",number)
          : '<div class="field"><label>Număr</label><input id="cmr_number" value="'+esc(cmrNo(number))+'" readonly style="background:var(--panel-2)">'+fhint("Se atribuie automat la salvare.")+'</div>')
        +'</div></div></div>'
      + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;align-items:start">'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">1 · Expeditor</h2>'+cf("Nume","cmr_sender_name",c.sender_name)+cfa("Adresă / țară","cmr_sender_addr",c.sender_addr)+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">2 · Destinatar</h2>'+cf("Nume","cmr_consignee_name",c.consignee_name)+cfa("Adresă / țară","cmr_consignee_addr",c.consignee_addr)+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">3 · Loc de descărcare</h2>'+cfa("Loc livrare (loc, țară)","cmr_delivery",c.delivery)+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">4 · Loc + data încărcării</h2>'+cf("Loc încărcare","cmr_loading_place",c.loading_place)+cf("Data încărcării","cmr_loading_date",c.loading_date,"ex: "+cmrToday())+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">5 · Documente anexate</h2>'+cfa("Documente","cmr_docs",c.docs)+'</div>'
      + '</div>'
      + '<div class="card" style="padding:14px;margin-top:12px"><h2 style="font-size:15px">6–12 · Marfa</h2>'
      + '<div class="row" style="gap:10px;flex-wrap:wrap">'
      + '<div style="flex:2;min-width:180px">'+cf("9 · Natura mărfii","cmr_goods",c.goods)+'</div>'
      + '<div style="flex:1;min-width:110px">'+cf("7 · Nr. colete","cmr_packages",c.packages)+'</div>'
      + '<div style="flex:1;min-width:110px">'+cf("8 · Mod ambalare","cmr_packing",c.packing)+'</div></div>'
      + '<div class="row" style="gap:10px;flex-wrap:wrap">'
      + '<div style="flex:1;min-width:110px">'+cf("6 · Mărci și nr.","cmr_marks",c.marks)+'</div>'
      + '<div style="flex:1;min-width:110px">'+cf("10 · Nr. statistic","cmr_stat",c.stat)+'</div>'
      + '<div style="flex:1;min-width:110px">'+cf("11 · Greutate brută (kg)","cmr_weight",c.weight)+'</div>'
      + '<div style="flex:1;min-width:110px">'+cf("12 · Cubaj (m³)","cmr_volume",c.volume)+'</div></div></div>'
      + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;align-items:start;margin-top:12px">'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">16 · Transportator</h2>'+cfa("Date transportator","cmr_carrier",carrier,5)+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">18 · Date transport</h2>'+cf("Auto nr.","cmr_auto",c.auto)+cf("Semiremorcă nr.","cmr_trailer",c.trailer)+cf("Conducător auto 1","cmr_driver1",c.driver1)+cf("Conducător auto 2","cmr_driver2",c.driver2)+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">13 · Instrucțiuni expeditor</h2>'+cfa("Instrucțiuni","cmr_instr",c.instr)+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">19 · Convenții speciale</h2>'+cfa("Convenții","cmr_special",c.special)+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">14–15 · Plată</h2>'
      + '<div class="field"><label>14 · Plata transportului</label><select id="cmr_pay"><option value="Franco"'+(c.pay==="Franco"?" selected":"")+'>Franco (la expediere)</option><option value="Non franco"'+(c.pay==="Non franco"?" selected":"")+'>Non franco (la destinație)</option></select></div>'
      + cf("15 · Rambursare (sumă)","cmr_cod",c.cod)+'</div>'
      + '<div class="card" style="padding:14px"><h2 style="font-size:15px">21 · Întocmit</h2>'+cf("Loc","cmr_est_place",c.est_place)+cf("Data","cmr_est_date",c.est_date,"ex: "+cmrToday())+'</div>'
      + '</div>'
      + '<div class="row" style="margin-top:14px;gap:10px"><button onclick="cmrSave('+(id||0)+')">💾 Salvează</button>'
      + '<button class="ghost" onclick="cmrPreviewForm()">👁️ Previzualizare</button>'
      + (id?'<button class="ghost" onclick="cmrPrint('+id+')">🖨️ Printează</button>':'')+'</div>';
    setMain(topbar(id?("Editează CMR "+esc(series)+" "+cmrNo(number)):"CMR nou", back) + body);
  }).catch(function(e){ toast(e.message,"bad"); });
};
function cmrCollect(){
  function v(id){ var e=el(id); return e?e.value:""; }
  return { series:v("cmr_series")||"WSD", number:Number(v("cmr_number"))||0,
    sender_name:v("cmr_sender_name"), sender_addr:v("cmr_sender_addr"),
    consignee_name:v("cmr_consignee_name"), consignee_addr:v("cmr_consignee_addr"),
    delivery:v("cmr_delivery"), loading_place:v("cmr_loading_place"), loading_date:v("cmr_loading_date"),
    docs:v("cmr_docs"), goods:v("cmr_goods"), packages:v("cmr_packages"), packing:v("cmr_packing"),
    marks:v("cmr_marks"), stat:v("cmr_stat"), weight:v("cmr_weight"), volume:v("cmr_volume"),
    carrier:v("cmr_carrier"), auto:v("cmr_auto"), trailer:v("cmr_trailer"), driver1:v("cmr_driver1"), driver2:v("cmr_driver2"),
    instr:v("cmr_instr"), special:v("cmr_special"), pay:v("cmr_pay"), cod:v("cmr_cod"),
    est_place:v("cmr_est_place"), est_date:v("cmr_est_date") };
}
window.cmrSave = function(id){
  var b=cmrCollect();
  var pr = id ? api("PUT","/api/cmr/"+id,b) : api("POST","/api/cmr",b);
  pr.then(function(r){ _cmrDefaults=null; toast("CMR salvat"); if(!id && r&&r.id) cmrPrint(r.id); go("cmr"); }).catch(function(e){ toast(e.message,"bad"); });
};
window.cmrDelete = function(id){
  modal("Șterge CMR","<p>Sigur ștergi acest CMR?</p>",function(){ api("DELETE","/api/cmr/"+id).then(function(){ closeModal(); toast("CMR șters"); loadCmr(); }).catch(function(e){ toast(e.message,"bad"); }); });
  var sv=el("modalSave"); if(sv){ sv.textContent="Șterge"; sv.className="danger"; }
};
// Etichete de expediție: o etichetă termică per colet, numerotată (01/N … N/N).
window.shipLabels = function(id, code){
  var prev = '<div class="card" style="padding:0;margin-top:10px;overflow:hidden"><div style="display:grid;grid-template-columns:1fr 1.2fr;font-size:11px">'
    + '<div style="padding:6px 8px;border-right:1px solid var(--border);border-bottom:1px solid var(--border)"><b>Expeditor</b><div class="muted">WSD Logistics S.R.L.</div></div>'
    + '<div style="padding:6px 8px;border-bottom:1px solid var(--border)"><b>Destinatar</b><div class="muted">din comandă</div></div>'
    + '<div style="padding:6px 8px;border-right:1px solid var(--border);border-bottom:1px solid var(--border)"><b>Informații de livrare</b></div>'
    + '<div style="padding:6px 8px;border-bottom:1px solid var(--border)" class="muted">județ</div>'
    + '<div style="padding:6px 8px;border-right:1px solid var(--border)"><div style="font-weight:700">'+esc(code||"")+'</div><div class="muted">Data …  ·  SH</div></div>'
    + '<div style="padding:6px 8px;text-align:right;font-size:22px;font-weight:800">01/NN</div>'
    + '</div></div>';
  modal("Etichete expediție — "+esc(code||("#"+id)),
    '<div class="muted" style="font-size:13px;margin-bottom:8px">Generează o etichetă termică <b>per colet</b>, numerotată (ex. 01/10 … 10/10). Expeditor: <b>WSD Logistics</b>. Destinatar: din comandă. Se trimit la stația de imprimare.</div>'
    + '<div class="field"><label>Număr de colete</label><input id="shl_n" type="number" min="1" max="200" value="1">'+fhint("Câte colete are expediția — o etichetă pentru fiecare.")+'</div>'
    + prev,
    function(){
      var n=Math.max(1,Math.min(200,Number(el("shl_n").value)||1));
      var pad=function(x){ x=String(x); return x.length<2?("0"+x):x; };
      var arr=[]; for(var i=1;i<=n;i++) arr.push(i);
      var done=0,fail=0;
      Promise.all(arr.map(function(i){
        return api("POST","/api/print/jobs",{type:"ship",ref_id:id,code:code,title:pad(i)+"/"+pad(n)}).then(function(){done++;}).catch(function(){fail++;});
      })).then(function(){ closeModal(); toast(done+" etichete trimise la imprimantă"+(fail?(" · "+fail+" eșuate"):"")); });
    });
  var sv=el("modalSave"); if(sv) sv.textContent="Trimite la imprimantă";
};
window.cmrFromOrder = function(orderId){
  api("GET","/api/orders/"+orderId).then(function(d){
    var o=d.order||{}, pk=0; (d.lines||[]).forEach(function(l){ pk+=Number(l.quantity)||0; });
    var pre={ order_id:orderId,
      consignee_name:o.recipient_name||o.client_name||o.partner_name||"",
      consignee_addr:[o.recipient_address,o.recipient_city,o.recipient_county,o.recipient_postal].filter(Boolean).join(", "),
      sender_name:o.client_name||"",
      goods:(d.lines||[]).map(function(l){return l.product_name;}).slice(0,6).join(", "),
      packages:String(pk||""), loading_date:cmrToday(), est_date:cmrToday() };
    cmrForm(null, pre);
  }).catch(function(e){ toast(e.message,"bad"); });
};
// Construiește HTML-ul CMR. preview=true → bară cu „Printează/Închide" (nu la tipar) și fundal gri; altfel se printează automat.
function cmrBuildHtml(c, preview){
  function x(s){ return String(s==null?"":s).replace(/[&<>]/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[ch];}).replace(/\\n/g,"<br>"); }
  var no=cmrNo(c.number);
  function box(n,title,content){ return '<div class="box"><div class="bn">'+(n?('<b>'+n+'</b> '):'')+title+'</div><div class="bc">'+(content||"")+'</div></div>'; }
  function gcol(w,n,title,content){ return '<div class="col" style="flex:'+w+'">'+box(n,title,content)+'</div>'; }
  var bar = preview ? ('<div class="no-print" style="position:sticky;top:0;z-index:5;background:#1f2937;padding:10px;text-align:center">'
      +'<button onclick="window.print()" style="padding:9px 18px;font-size:14px;cursor:pointer;margin:0 4px">🖨️ Printează</button>'
      +'<button onclick="window.close()" style="padding:9px 18px;font-size:14px;cursor:pointer;margin:0 4px">✕ Închide</button></div>') : '';
  var autoprint = preview ? '' : '<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print()},300)}</scr'+'ipt>';
  return '<html><head><meta charset="utf-8"><title>CMR '+x(c.series)+' '+no+'</title><style>'
    +'@page{size:A4;margin:10mm} *{box-sizing:border-box} body{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:11px;margin:0;background:'+(preview?'#e9ebf0':'#fff')+'}'
    +'.cmr{width:190mm;height:277mm;display:flex;flex-direction:column;overflow:hidden;background:#fff;margin:'+(preview?'16px auto':'0 auto')+(preview?';box-shadow:0 2px 14px rgba(0,0,0,.25)':'')+'}'
    +'.hd{flex:none;display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px} .hd h1{font-size:15px;margin:0} .ser{text-align:right;font-size:13px}'
    +'.r{display:flex;min-height:0} .col{flex:1;display:flex;min-width:0}'
    +'.box{flex:1;display:flex;flex-direction:column;border:1px solid #000;border-top:none;border-left:none;padding:3px 5px;overflow:hidden}'
    +'.r0 .box{border-top:1px solid #000} .col:first-child .box{border-left:1px solid #000}'
    +'.bn{flex:none;font-size:9px;color:#333;line-height:1.1} .bc{flex:1;font-size:11px;white-space:pre-wrap;font-weight:700;padding-top:2px;overflow:hidden}'
    +'@media print{.no-print{display:none!important} body{background:#fff} .cmr{box-shadow:none;margin:0 auto}}'
    +'</style></head><body>'+bar+'<div class="cmr">'
    +'<div class="hd"><div><h1>SCRISOARE DE TRANSPORT</h1><div style="font-size:9px">CONSIGNMENT NOTE / LETTRE DE VOITURE — <b>CMR</b></div></div><div class="ser">Seria: <b>'+x(c.series)+'</b> &nbsp; Nr: <b>'+no+'</b></div></div>'
    +'<div class="r r0" style="flex:1.5"><div class="col">'+box("1","Expeditor (nume, adresă, țară)", x(c.sender_name)+(c.sender_addr?('<br>'+x(c.sender_addr)):''))+'</div>'
    +'<div class="col">'+box("16","Transportator (nume, adresă, țară)", x(c.carrier))+'</div></div>'
    +'<div class="r" style="flex:1.5"><div class="col">'+box("2","Destinatar (nume, adresă, țară)", x(c.consignee_name)+(c.consignee_addr?('<br>'+x(c.consignee_addr)):''))+'</div>'
    +'<div class="col">'+box("17","Transportatori succesivi", "")+'</div></div>'
    +'<div class="r" style="flex:1.3"><div class="col">'+box("3","Locul descărcării", x(c.delivery))+'</div>'
    +'<div class="col">'+box("18","Rezerve / date transport", "Auto nr.: "+x(c.auto)+"<br>Semiremorcă nr.: "+x(c.trailer)+"<br>Conducător 1: "+x(c.driver1)+(c.driver2?("<br>Conducător 2: "+x(c.driver2)):""))+'</div></div>'
    +'<div class="r" style="flex:1"><div class="col">'+box("4","Locul și data încărcării", x(c.loading_place)+(c.loading_date?('<br>'+x(c.loading_date)):''))+'</div>'
    +'<div class="col">'+box("5","Documente anexate", x(c.docs))+'</div></div>'
    +'<div class="r" style="flex:2.4">'+gcol("1.4","6","Mărci și numere",x(c.marks))+gcol(".8","7","Nr. colete",x(c.packages))+gcol(".9","8","Mod ambalare",x(c.packing))+gcol("1.8","9","Natura mărfii",x(c.goods))+gcol("1","10","Nr. statistic",x(c.stat))+gcol("1","11","Greutate brută (kg)",x(c.weight))+gcol(".9","12","Cubaj (m³)",x(c.volume))+'</div>'
    +'<div class="r" style="flex:1.3"><div class="col">'+box("13","Instrucțiunile expeditorului", x(c.instr))+'</div>'
    +'<div class="col">'+box("19","Convenții speciale", x(c.special))+'</div></div>'
    +'<div class="r" style="flex:.7"><div class="col">'+box("14","Plata transportului", x(c.pay))+'</div>'
    +'<div class="col">'+box("15","Rambursare", x(c.cod))+'</div></div>'
    +'<div class="r" style="flex:.6"><div class="col">'+box("21","Întocmit în / la data", x(c.est_place)+(c.est_date?(' · '+x(c.est_date)):''))+'</div>'
    +'<div class="col">'+box("","", "")+'</div></div>'
    +'<div class="r" style="flex:1.2"><div class="col">'+box("22","Semnătura și ștampila expeditorului","")+'</div>'
    +'<div class="col">'+box("23","Semnătura și ștampila transportatorului","")+'</div>'
    +'<div class="col">'+box("24","Recepția mărfii (destinatar)","")+'</div></div>'
    +'</div>'+autoprint+'</body></html>';
}
function cmrOpenWin(c, preview){
  var w=window.open("","_blank"); if(!w){ toast("Permite ferestrele pop-up","bad"); return; }
  w.document.write(cmrBuildHtml(c, preview)); w.document.close();
}
window.cmrPrint = function(id){ api("GET","/api/cmr/"+id).then(function(r){ cmrOpenWin(r.cmr||{}, false); }).catch(function(e){ toast(e.message,"bad"); }); };
window.cmrPreview = function(id){ api("GET","/api/cmr/"+id).then(function(r){ cmrOpenWin(r.cmr||{}, true); }).catch(function(e){ toast(e.message,"bad"); }); };
// Previzualizare din formular, cu datele completate acum (chiar nesalvat)
window.cmrPreviewForm = function(){ cmrOpenWin(cmrCollect(), true); };
// Vedere generică de comenzi, parametrizată (tip/status/kind) — reutilizată de toate
// sub-meniurile: comenzi furnizor/client, ciorne, retururi, toate comenzile.
function ordersView(opts){
  window._ordQuery = opts.filter || {};
  var addBtn='';
  if(can("gestionar_sef")){
    if(opts.add==='ret_supplier') addBtn='<button onclick="returnForm(\\'supplier_return\\')">+ Retur furnizor</button>';
    else if(opts.add==='ret_client') addBtn='<button onclick="returnForm(\\'client_return\\')">+ Retur client</button>';
    else if(opts.add!==false) addBtn='<button onclick="orderForm()">+ Comandă</button>';
  }
  var tabs='';
  if(opts.showTabs){
    tabs='<div class="toolbar">'+filterTab("orderFilter","","Toate","loadOrders")
      + filterTab("orderFilter","inbound","Intrări","loadOrders")
      + filterTab("orderFilter","outbound","Ieșiri","loadOrders")+'</div>';
  }
  setMain(topbar(opts.title, addBtn) + tabs + (opts.hint?('<div class="card" style="padding:10px 14px;margin-bottom:12px"><div class="muted" style="font-size:12.5px">'+opts.hint+'</div></div>'):'') + '<div class="card" id="ord">…</div>');
  loadOrders();
}
VIEWS.orders = function(){ window._ordQuery={type:orderFilter||""}; ordersView({title:"Toate comenzile", filter:{type:orderFilter||""}, showTabs:true}); };
VIEWS.orders_supplier = function(){ ordersView({title:"Comenzi furnizor (intrare)", filter:{type:"inbound",kind:"normal"}, hint:"Comenzi de marfă de la furnizori — la finalizare, stocul crește."}); };
VIEWS.orders_client = function(){ ordersView({title:"Comenzi client (ieșire)", filter:{type:"outbound",kind:"normal"}, hint:"Comenzi către clienți — se pregătesc (picking), apoi «Marfa a plecat» scade stocul."}); };
VIEWS.orders_drafts = function(){ ordersView({title:"Ciorne", filter:{status:"draft"}, hint:"Comenzi în ciornă, neconfirmate încă."}); };
VIEWS.returns_supplier = function(){ ordersView({title:"Retur furnizor", filter:{kind:"supplier_return"}, add:"ret_supplier", hint:"Marfă returnată către furnizor — iese din stoc (ca o ieșire)."}); };
VIEWS.returns_client = function(){ ordersView({title:"Retur client", filter:{kind:"client_return"}, add:"ret_client", hint:"Marfă returnată de client — intră înapoi în stoc (ca o intrare)."}); };
window.loadOrders = function(){
  var q=window._ordQuery||{}; var parts=[];
  if(q.type) parts.push("type="+encodeURIComponent(q.type));
  if(q.status) parts.push("status="+encodeURIComponent(q.status));
  if(q.kind) parts.push("kind="+encodeURIComponent(q.kind));
  api("GET","/api/orders"+(parts.length?("?"+parts.join("&")):"")).then(function(d){
    var rows=d.orders.map(function(o){
      var who = o.source==="portal"
        ? esc(o.client_name||"client")+(o.recipient_name?(' <span class="muted">→ '+esc(o.recipient_name)+'</span>'):'')+' <span class="pill warn" style="font-size:10px">portal</span>'
        : esc(o.partner_name||"—");
      var typeLabel = o.kind==="supplier_return" ? "retur furnizor" : o.kind==="client_return" ? "retur client" : (o.type==="inbound"?"intrare":"ieșire");
      var canProc = can("operator") && o.status!=="completed" && o.status!=="cancelled";
      var procBtn = canProc ? ('<button class="sm" onclick="orderProcess('+o.id+')">'+(o.status==="prepared"?"🚚 Procesează":"▶ Procesează")+'</button> ') : '';
      var unlockBtn = (o.lock_active && can("operator")) ? ('<button class="danger sm" onclick="orderUnlock('+o.id+')">🔓 Eliberează</button> ') : '';
      var proc = o.lock_active
        ? ('<span class="pill warn" style="font-size:10.5px">🔒 '+esc(o.locked_name||"în lucru")+'</span>')
        : (o.processed_by_name ? ('<span class="muted">✓ '+esc(o.processed_by_name)+'</span>') : '<span class="muted">—</span>');
      return '<tr><td><b>'+esc(o.code)+'</b></td><td><span class="pill mut">'+typeLabel+'</span></td>'
        +'<td>'+who+'</td><td class="right">'+esc(o.total_qty)+'</td><td>'+orderStatusPill(o.status)+'</td>'
        +'<td>'+proc+'</td>'
        +'<td class="muted">'+esc(String(o.created_at).slice(0,10))+'</td>'
        +'<td class="right">'+unlockBtn+procBtn+'<button class="ghost sm" onclick="orderDetail('+o.id+')">Vezi</button></td></tr>';
    }).join("");
    el("ord").innerHTML='<table><thead><tr><th>Cod</th><th>Tip</th><th>Partener</th><th class="right">Cant.</th><th>Status</th><th>Procesează</th><th>Data</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan=8 class="muted center">Nicio comandă</td></tr>')+'</tbody></table>';
  });
};
window.orderPickPalletUI = function(orderId, lineId, productId, name){
  api("GET","/api/pallets?product_id="+productId).then(function(d){
    var pals=d.pallets||[];
    if(!pals.length){ toast("Niciun palet cu acest produs","bad"); return; }
    var rows=pals.map(function(p){
      return '<div class="row" style="justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding:7px 0"><div><b>'+esc(p.code)+'</b> <span class="muted">📍 '+esc(p.location_code||"—")+(p.lot?(" · lot "+esc(p.lot)):"")+'</span><div class="muted" style="font-size:12px">disponibil: '+esc(p.product_qty)+' buc</div></div>'
        +'<div class="row" style="gap:6px"><input id="pk_q_'+p.id+'" type="number" min="1" value="'+esc(p.product_qty)+'" style="width:84px"><button class="sm" onclick="orderPickPallet('+orderId+','+lineId+','+p.id+')">Pick</button></div></div>';
    }).join("");
    modal("Pick din palet — "+esc(name||""),
      '<div class="muted" style="font-size:13px;margin-bottom:4px">Alege paletul și cantitatea. Scade din paletul ales și din stoc, și o trece la comandă.</div>'+rows, null);
    var sv=el("modalSave"); if(sv) sv.style.display="none";
  }).catch(function(e){ toast(e.message,"bad"); });
};
window.orderPickPallet = function(orderId, lineId, palletId){
  var q=Number((el("pk_q_"+palletId)||{}).value)||0; if(!(q>0)){ toast("Cantitate invalidă","bad"); return; }
  api("POST","/api/orders/"+orderId+"/pick-pallet",{line_id:lineId, pallet_id:palletId, quantity:q}).then(function(r){
    closeModal(); toast("Pick ✓ "+(r.picked||0)+" buc"+(r.order_completed?" · comandă finalizată":"")); orderDetail(orderId);
  }).catch(function(e){ toast(e.message,"bad"); });
};
window.orderDetail = function(id){
  api("GET","/api/orders/"+id).then(function(d){
    var o=d.order;
    var canPick = can("operator") && o.type==="outbound" && o.status!=="completed" && o.status!=="cancelled";
    var lines='<table><thead><tr><th>SKU</th><th>Produs</th><th class="right">Cant.</th><th class="right">Făcut</th>'+(canPick?'<th></th>':'')+'</tr></thead><tbody>'
      + d.lines.map(function(l){
          var pickBtn = canPick ? ('<td class="right"><button class="ghost sm" onclick="orderPickPalletUI('+o.id+','+l.id+','+l.product_id+',\\''+esc(String(l.product_name||"").replace(/\\'/g,""))+'\\')">📦 Din palet</button></td>') : '';
          return '<tr><td><b>'+esc(l.sku)+'</b></td><td>'+esc(l.product_name)+uomNote(l)+'</td><td class="right">'+esc(l.quantity)+'</td><td class="right">'+esc(l.qty_done)+'</td>'+pickBtn+'</tr>'; }).join("")
      + '</tbody></table>';
    // produse noi anunțate (de definit la recepție)
    var newItems='';
    if((d.new_items||[]).length && can("operator")){
      newItems='<div class="card" style="margin-top:12px;padding:12px;background:var(--panel-2)"><div style="font-weight:700;margin-bottom:6px">🆕 Produse noi anunțate (de definit la recepție)</div>'
        +'<div class="muted" style="font-size:12px;margin-bottom:8px">Creează produsul (cu cod EAN) și se adaugă automat ca linie pe comandă. Lasă codul gol ca să generezi un EAN intern.</div>'
        +'<table><thead><tr><th>Produs</th><th class="right">Cant.</th><th>Cod EAN (opțional)</th><th></th></tr></thead><tbody>'
        + d.new_items.map(function(it){ return '<tr><td>'+esc(it.name)+'</td><td class="right">'+esc(it.quantity)+'</td>'
            +'<td><input id="ni_'+it.id+'" placeholder="gol = EAN intern" value="'+esc(it.barcode||"")+'" style="width:150px"></td>'
            +'<td class="right"><button class="sm" onclick="orderCreateNewItem('+o.id+','+it.id+')">Creează produs</button></td></tr>'; }).join("")
        +'</tbody></table></div>';
    }
    var actions='';
    if(can("operator") && o.status!=="completed" && o.status!=="cancelled"){
      actions += '<div class="row" style="margin-top:12px"><button onclick="closeModal();orderProcess('+o.id+')" style="flex:1">'+(o.status==="prepared"?"🚚 Procesează (ecran)":"▶ Procesează comanda (picking)")+'</button></div>';
    }
    if(can("operator")){
      actions += '<div class="row" style="margin-top:8px"><button class="ghost" onclick="closeModal();cmrFromOrder('+o.id+')" style="flex:1">📄 Fă CMR din comandă</button></div>';
    }
    if(can("operator") && o.type==="outbound"){
      actions += '<div class="row" style="margin-top:8px"><button class="ghost" onclick="shipLabels('+o.id+',\\''+o.code+'\\')" style="flex:1">🏷️ Etichete expediție (colete)</button></div>';
    }
    if(can("operator") && o.status==="prepared"){
      // Comandă de ieșire pregătită (stoc rezervat) — stocul scade doar la plecare.
      actions='<div class="card" style="margin-top:14px;padding:12px;background:var(--panel-2)"><div class="muted" style="font-size:12.5px;margin-bottom:8px">📦 Marfa e <b>pregătită</b> și rezervată. Stocul <b>nu a scăzut</b> încă — scade doar când marfa pleacă din depozit.</div>'
        + '<button onclick="departOrder('+o.id+')">🚚 Marfa a plecat (scade stocul)</button></div>'
        + '<div class="row" style="margin-top:8px">'
        + '<button class="ghost sm" onclick="orderCancel('+o.id+',\\''+o.code+'\\')">Anulează</button>'
        + '<button class="danger sm" onclick="deleteOrder('+o.id+',\\''+o.code+'\\',0)">Șterge</button></div>';
    } else if(can("operator") && o.status!=="completed" && o.status!=="cancelled"){
      actions='<div class="field" style="margin-top:14px"><label>'+(o.type==="inbound"?"Recepționează în locația":"Pregătește (picking) din locația")+'</label>'
        + '<div class="row"><select id="od_loc" style="flex:1"></select>'
        + '<button onclick="completeOrder('+o.id+')">'+(o.type==="inbound"?"Recepționează":"Pregătește")+'</button></div>'
        + (o.type!=="inbound"?'<div class="fhint">La pregătire, stocul se rezervă dar NU scade. Va scădea când apeși «Marfa a plecat».</div>':'')+'</div>'
        + '<div class="row" style="margin-top:8px">'
        + (o.status==="draft"?'<button class="ghost sm" onclick="orderStatus('+o.id+',\\'confirmed\\')">Confirmă</button>':'')
        + '<button class="ghost sm" onclick="orderCancel('+o.id+',\\''+o.code+'\\')">Anulează</button>'
        + '<button class="danger sm" onclick="deleteOrder('+o.id+',\\''+o.code+'\\','+(o.status==="completed"?1:0)+')">Șterge</button></div>';
    }
    // Transformă intrare <-> ieșire (cât timp nu e finalizată)
    if(can("operator") && o.status!=="completed" && o.status!=="cancelled"){
      var toType = o.type==="inbound" ? "outbound" : "inbound";
      var toLbl = o.type==="inbound" ? "🔄 Transformă în IEȘIRE" : "🔄 Transformă în INTRARE";
      actions += '<div class="row" style="margin-top:8px"><button class="ghost sm" onclick="convertOrder('+o.id+',\\''+toType+'\\',\\''+o.code+'\\')">'+toLbl+'</button></div>';
    }
    // Admin: poate șterge ORICE comandă, inclusiv finalizată sau anulată.
    if(can("admin") && (o.status==="completed" || o.status==="cancelled")){
      actions += '<div class="row" style="margin-top:12px"><button class="danger sm" onclick="deleteOrder('+o.id+',\\''+o.code+'\\','+(o.status==="completed"?1:0)+')">Șterge comanda</button></div>';
    }
    var recip='';
    if(o.source==="portal" && o.type==="inbound"){
      // aprovizionare anunțată de client
      recip='<div class="card" style="padding:12px;margin-bottom:10px;background:var(--panel-2)"><div class="muted" style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Aprovizionare din portal · '+esc(o.client_name||"client")+'</div>'
        +'<b>De recepționat de la: '+esc(o.client_name||"client")+'</b>'
        +(o.origin?'<div class="muted" style="font-size:13px">🚚 De unde vine: '+esc(o.origin)+'</div>':'')
        +(o.sender_contact?'<div class="muted" style="font-size:13px">👤 Contact: '+esc(o.sender_contact)+'</div>':'')
        +(o.awb?'<div class="muted" style="font-size:13px">📄 Aviz/AWB: '+esc(o.awb)+'</div>':'')
        +(o.expected_date?'<div class="muted" style="font-size:13px">📅 Sosire estimată: '+esc(o.expected_date)+'</div>':'')
        +(o.note?'<div style="font-size:13px;margin-top:6px">📝 '+esc(o.note)+'</div>':'')+'</div>';
    } else if(o.source==="portal"){
      var addr=[o.recipient_address,o.recipient_city,o.recipient_county,o.recipient_postal].filter(Boolean).map(esc).join(", ");
      recip='<div class="card" style="padding:12px;margin-bottom:10px;background:var(--panel-2)"><div class="muted" style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Comandă din portal · '+esc(o.client_name||"client")+'</div>'
        +'<b>Livrare către: '+esc(o.recipient_name||"—")+'</b>'
        +(o.recipient_phone?'<div class="muted" style="font-size:13px">📞 '+esc(o.recipient_phone)+'</div>':'')
        +(addr?'<div class="muted" style="font-size:13px">📍 '+addr+'</div>':'')
        +(o.note?'<div style="font-size:13px;margin-top:6px">📝 '+esc(o.note)+'</div>':'')+'</div>';
    }
    var isRet = o.kind==="supplier_return" || o.kind==="client_return";
    var headLbl = o.kind==="supplier_return" ? "Retur către furnizor" : o.kind==="client_return" ? "Retur de la client" : (o.type==="inbound"?"Intrare de la furnizor":"Ieșire către client");
    var reasonBanner = (isRet && o.reason) ? ('<div class="card" style="padding:10px 12px;margin-bottom:10px;background:var(--panel-2)"><b>↩️ Motiv retur:</b> '+esc(o.reason)+'</div>') : '';
    modal((isRet?"Retur ":"Comanda ")+o.code,
      '<div style="margin-bottom:10px">'+orderStatusPill(o.status)+' <span class="muted">'+headLbl+(o.partner_name?(" · "+esc(o.partner_name)):"")+'</span></div>'
      + reasonBanner
      + (o.lock_active?('<div class="card" style="background:rgba(240,198,81,.14);color:var(--warn);padding:10px;margin-bottom:10px">🔒 În procesare de <b>'+esc(o.locked_name||"utilizator")+'</b>.'+(can("operator")?' <button class="danger sm" onclick="orderUnlock('+o.id+')">🔓 Eliberează (scoate utilizatorul)</button>':'')+'</div>'):'')
      + (!o.lock_active && o.processed_by_name?('<div class="muted" style="font-size:12.5px;margin-bottom:10px">✓ Procesată de <b>'+esc(o.processed_by_name)+'</b>'+(o.processed_at?(' · '+esc(String(o.processed_at).slice(0,16))):'')+'</div>'):'')
      + recip + lines + newItems
      + '<div id="od_services" style="margin-top:14px"></div>'
      + actions, null);
    // ascunde butonul default de salvare al modalului
    var sv=el("modalSave"); if(sv){ sv.style.display="none"; sv.previousElementSibling.textContent="Închide"; }
    if(el("od_loc")){
      api("GET","/api/locations").then(function(r){
        el("od_loc").innerHTML=r.locations.filter(function(l){return l.active;}).map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join("");
      });
    }
    odLoadServices(o.id, o.status);
  });
};
/* ---- Procesare comandă în admin: ecran de picking (ca pe Zebra) ---- */
var _opk=null;
/* Scoate utilizatorul blocat pe o comandă (eliberează procesarea). */
window.orderUnlock = function(id){
  modal("Eliberează comanda",
    '<p>Scoți utilizatorul care procesează această comandă și o eliberezi pentru altcineva?</p>'
    +'<p class="muted" style="font-size:13px">Folosește asta când cineva a rămas blocat pe comandă (a închis aplicația / s-a oprit terminalul). Nu se pierde nimic — comanda rămâne în același status.</p>',
    function(){
      api("POST","/api/orders/"+id+"/unlock",{}).then(function(r){
        closeModal(); toast(r&&r.freed?("Eliberată (era la "+r.freed+")"):"Comandă eliberată");
        if(_opk && _opk.id===id) orderProcess(id); else loadOrders();
      }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, eliberează"; sv.className="danger"; sv.style.display=""; }
};
window.orderProcess = function(id){
  api("GET","/api/orders/"+id).then(function(d){
    var o=d.order;
    if(o.status==="completed"||o.status==="cancelled"){ orderDetail(id); return; }
    _opk={ id:id, order:o, inbound:(o.type==="inbound"), newItems:(d.new_items||[]).length,
      lines:(d.lines||[]).map(function(l){ return {product_id:l.product_id, sku:l.sku, name:l.product_name, unit:l.unit, need:Number(l.quantity), done:0, packed:false, uom:l.uom, uom_qty:l.uom_qty}; }) };
    opkRender();
  }).catch(function(e){ toast(e.message,"bad"); });
};
function opkRender(){
  var o=_opk.order, inbound=_opk.inbound;
  var back='<button class="ghost sm" onclick="go(\\'orders\\')">← Comenzi</button>';
  // Etichete de expediție per colet — la ieșire, disponibil oricând în picking.
  var shipBtn=(!inbound && can("operator")) ? (' <button class="ghost sm" onclick="shipLabels('+o.id+',\\''+esc(o.code)+'\\')">🏷️ Etichete colet</button>') : '';
  var info='<div class="muted" style="margin-bottom:10px">'+(inbound?"Intrare / recepție":"Ieșire / picking")+(o.partner_name?(" · "+esc(o.partner_name)):"")+(o.client_name?(" · "+esc(o.client_name)):"")+'</div>';
  var lockWarn = o.lock_active ? ('<div class="card" style="background:rgba(240,198,81,.14);color:var(--warn);padding:10px;margin-bottom:10px">🔒 În procesare de <b>'+esc(o.locked_name||"utilizator")+'</b>. <button class="danger sm" onclick="orderUnlock('+o.id+')">🔓 Eliberează (scoate utilizatorul)</button></div>') : '';
  if(o.status==="prepared"){
    setMain(topbar("Procesează "+esc(o.code), back+shipBtn) + lockWarn
      + '<div class="card" style="padding:14px"><div class="card" style="background:rgba(34,197,94,.12);padding:10px;margin-bottom:10px"><b>Comandă pregătită — stoc rezervat</b><div class="muted" style="font-size:12.5px;margin-top:4px">Stocul NU a scăzut încă. Apasă „Marfa a plecat" doar când marfa iese fizic din depozit.</div></div>'
      + '<button onclick="departOrder('+o.id+')">🚚 Marfa a plecat (scade stocul)</button>'
      + (shipBtn?'<div class="row" style="margin-top:8px"><button class="ghost" onclick="shipLabels('+o.id+',\\''+esc(o.code)+'\\')" style="flex:1">🏷️ Etichete expediție (colete)</button></div>':'')+'</div>');
    return;
  }
  var blocked = inbound && _opk.newItems>0;
  var warn = blocked ? ('<div class="card" style="background:rgba(240,198,81,.14);color:var(--warn);padding:10px;margin-bottom:10px">🆕 Comanda are '+_opk.newItems+' produs(e) nou anunțat(e). Definește-le întâi din „Vezi" (le dai cod EAN) ca să intre în stoc, apoi procesează. <button class="ghost sm" onclick="orderDetail('+o.id+')">Deschide „Vezi"</button></div>') : '';
  var rows=_opk.lines.map(function(l,idx){
    var ok=l.done>=l.need, rest=l.need-l.done;
    var bar=l.packed?"var(--good)":(ok?"var(--brand)":"var(--warn)");
    var qtyCtl=(!ok && l.need>1) ? ('<div class="row" style="gap:6px;margin-top:10px;align-items:center">'
      +'<button class="ghost sm" onclick="opkDec('+idx+')" style="width:44px">−</button>'
      +'<input id="opkq_'+idx+'" type="number" min="1" max="'+rest+'" value="'+rest+'" style="width:80px;text-align:center">'
      +'<button class="sm" onclick="opkAddQty('+idx+')">Adaugă</button>'
      +'<button class="sm" onclick="opkAll('+idx+')" style="background:var(--brand)">Toate ('+rest+')</button></div>') : '';
    var one=(!ok && l.need===1) ? ('<div class="row" style="margin-top:8px"><button class="sm" onclick="opkAll('+idx+')">Marchează '+(inbound?"recepționat":"cules")+'</button></div>') : '';
    var packed=(!inbound && ok) ? ('<label class="row" style="gap:8px;align-items:center;margin-top:10px"><input type="checkbox" '+(l.packed?"checked":"")+' onchange="opkTogglePacked('+idx+')"> Pus în colet</label>') : '';
    return '<div class="card" style="margin-bottom:8px;padding:12px 16px;border-left:4px solid '+bar+'">'
      +'<div class="row" style="justify-content:space-between;align-items:center">'
      +'<div><b>'+esc(l.name)+'</b><div class="muted" style="font-size:12px">'+esc(l.sku||"")+(l.uom&&l.uom!=="buc"&&l.uom_qty?(' · comandat '+esc(l.uom_qty)+' '+uomLabel(l.uom,l.uom_qty)):'')+'</div></div>'
      +'<div style="text-align:right"><b style="font-size:20px;color:'+(ok?"var(--good)":"var(--text)")+'">'+l.done+'</b><span class="muted"> / '+l.need+' '+esc(l.unit||"")+'</span></div>'
      +'</div>'+qtyCtl+one+packed+'</div>';
  }).join("");
  var allDone=_opk.lines.length>0 && _opk.lines.every(function(l){return l.done>=l.need;});
  var allPacked=inbound || _opk.lines.every(function(l){return l.done>=l.need && l.packed;});
  var footer='';
  if(!blocked && allDone && allPacked){
    footer='<div class="card" style="background:rgba(34,197,94,.12);padding:10px;margin:12px 0"><b>'+(inbound?"Tot recepționat ✓":"Tot cules și pus în colet ✓")+'</b></div>'
      +'<div class="field"><label>'+(inbound?"Recepționează în locația":"Pregătește din locația")+'</label>'
      +'<div class="row"><select id="opk_loc" style="flex:1"></select>'
      +'<button onclick="opkComplete()">'+(inbound?"Recepționează":"Pregătește (rezervă stocul)")+'</button></div>'
      +(inbound?'':'<div class="fhint">Stocul se rezervă acum. Va scădea la «Marfa a plecat».</div>')+'</div>';
  } else if(!blocked && allDone && !allPacked){
    footer='<div class="card" style="background:rgba(240,198,81,.14);color:var(--warn);padding:10px;margin-top:12px">Bifează „Pus în colet" la toate produsele ca să poți pregăti.</div>';
  }
  var fillBtn=(!blocked && _opk.lines.length) ? ('<div class="row" style="margin-bottom:10px"><button class="ghost sm" onclick="opkFillAll()">✓ Marchează tot '+(inbound?"recepționat":"cules și pus în colet")+'</button></div>') : '';
  setMain(topbar("Procesează "+esc(o.code), back+shipBtn) + info + lockWarn + warn + fillBtn + rows
    + (_opk.lines.length?'':'<div class="muted center" style="padding:14px">Comanda nu are linii de produs.</div>')
    + '<div id="opk_footer">'+footer+'</div>');
  if(el("opk_loc")){
    api("GET","/api/locations").then(function(r){
      el("opk_loc").innerHTML=r.locations.filter(function(l){return l.active;}).map(function(l){return '<option value="'+l.id+'">'+esc(l.code)+'</option>';}).join("");
    });
  }
}
window.opkAddQty=function(idx){ var l=_opk&&_opk.lines[idx]; if(!l) return; var inp=el("opkq_"+idx); var q=inp?Math.floor(Number(inp.value)):0; if(!(q>0)){ toast("Cantitate invalidă","bad"); return; } var room=l.need-l.done; if(q>room) q=room; l.done+=q; opkRender(); };
window.opkAll=function(idx){ var l=_opk&&_opk.lines[idx]; if(!l) return; l.done=l.need; opkRender(); };
window.opkDec=function(idx){ var l=_opk&&_opk.lines[idx]; if(!l) return; if(l.done>0){ l.done--; opkRender(); } };
window.opkTogglePacked=function(idx){ var l=_opk&&_opk.lines[idx]; if(!l) return; l.packed=!l.packed; opkRender(); };
window.opkFillAll=function(){ if(!_opk) return; _opk.lines.forEach(function(l){ l.done=l.need; l.packed=true; }); opkRender(); };
window.opkComplete=function(){
  if(!_opk) return;
  var loc=el("opk_loc"); if(!loc||!loc.value){ toast("Alege locația","bad"); return; }
  api("POST","/api/orders/"+_opk.id+"/complete",{location_id:Number(loc.value)})
    .then(function(r){ toast(r&&r.status==="prepared"?"Pregătită ✓ (stoc rezervat)":"Comandă finalizată ✓"); _opk=null; go("orders"); })
    .catch(function(e){ toast(e.message,"bad"); });
};
window.odLoadServices = function(orderId, status){
  if(!el("od_services")) return;
  Promise.all([ api("GET","/api/orders/"+orderId+"/services"), (can("operator")&&status!=="completed"&&status!=="cancelled")?api("GET","/api/services"):Promise.resolve({services:[]}) ])
    .then(function(r){
      var list=r[0].services||[], total=r[0].total||0, cat=r[1].services||[];
      var rows=list.map(function(s){
        return '<tr><td>'+esc(s.name)+'</td><td class="right">'+(Number(s.price)||0).toFixed(2)+'</td><td class="right">'+(Number(s.quantity)||0)+'</td><td class="right">'+((Number(s.price)||0)*(Number(s.quantity)||0)).toFixed(2)+'</td>'
          +'<td class="right">'+((can("operator")&&status!=="completed"&&status!=="cancelled")?'<button class="danger sm" onclick="odRemoveService('+orderId+','+s.id+',\\''+status+'\\')">✕</button>':'')+'</td></tr>';
      }).join("");
      var adder='';
      if(can("operator") && status!=="completed" && status!=="cancelled" && cat.length){
        adder='<div class="row" style="gap:6px;margin-top:8px;align-items:flex-end"><div style="flex:1"><label>Adaugă serviciu</label><select id="od_sv">'+cat.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+' ('+(Number(c.price)||0).toFixed(2)+' lei)</option>';}).join("")+'</select></div>'
          +'<div style="width:80px"><label>Cant.</label><input id="od_svqty" type="number" min="1" value="1"></div>'
          +'<button class="sm" onclick="odAddService('+orderId+',\\''+status+'\\')">Adaugă</button></div>';
      }
      el("od_services").innerHTML='<h2 style="font-size:14px;margin:0 0 6px">Servicii'+(total?(' · <span class="muted" style="font-weight:400">total '+total.toFixed(2)+' lei</span>'):'')+'</h2>'
        +(list.length?'<table><thead><tr><th>Serviciu</th><th class="right">Preț</th><th class="right">Cant.</th><th class="right">Valoare</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>':'<div class="muted" style="font-size:12.5px">Niciun serviciu adăugat.</div>')
        +adder;
    }).catch(function(){});
};
window.odAddService = function(orderId, status){
  var sid=el("od_sv")?Number(el("od_sv").value):0, qty=el("od_svqty")?Number(el("od_svqty").value):1;
  if(!sid){ toast("Alege un serviciu","bad"); return; }
  api("POST","/api/orders/"+orderId+"/services",{service_id:sid, quantity:qty}).then(function(){ toast("Serviciu adăugat"); odLoadServices(orderId,status); }).catch(function(e){ toast(e.message,"bad"); });
};
window.odRemoveService = function(orderId, lineId, status){
  api("DELETE","/api/orders/"+orderId+"/services/"+lineId).then(function(){ toast("Serviciu scos"); odLoadServices(orderId,status); }).catch(function(e){ toast(e.message,"bad"); });
};
window.completeOrder = function(id){
  var loc=el("od_loc"); if(!loc) return;
  api("POST","/api/orders/"+id+"/complete",{ location_id:Number(loc.value) })
    .then(function(r){ closeModal(); toast(r&&r.status==="prepared"?"Comandă pregătită — stoc rezervat (nu a scăzut)":"Comandă finalizată — stoc actualizat"); loadOrders(); })
    .catch(function(e){ toast(e.message,"bad"); });
};
window.departOrder = function(id){
  api("POST","/api/orders/"+id+"/depart",{})
    .then(function(){ closeModal(); toast("Marfa a plecat — stoc actualizat"); loadOrders(); })
    .catch(function(e){ toast(e.message,"bad"); });
};
window.convertOrder = function(id, toType, code){
  var lbl = toType==="inbound" ? "INTRARE (recepție)" : "IEȘIRE (livrare)";
  modal("Transformă comanda "+esc(code||("#"+id)),
    '<p>Transformi comanda <b>'+esc(code||("#"+id))+'</b> în <b>'+lbl+'</b>?</p>'
    +'<p class="muted" style="font-size:13px">Se schimbă tipul și codul (IN-/OUT-). Merge doar cât timp nu e finalizată.</p>',
    function(){
      api("POST","/api/orders/"+id+"/convert",{type:toType}).then(function(r){ closeModal(); toast("Transformată în "+(r.code||"")); loadOrders(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, transformă"; sv.className=""; sv.style.display=""; }
};
window.orderCreateNewItem = function(orderId, itemId){
  var inp=el("ni_"+itemId); var bc=inp?inp.value.trim():"";
  api("POST","/api/orders/"+orderId+"/new-items/"+itemId,{ barcode:bc||null })
    .then(function(r){ toast("Produs creat: "+((r.product&&r.product.barcode)||"")); if(_opk&&_opk.id===orderId&&el("opk_footer")) orderProcess(orderId); orderDetail(orderId); })
    .catch(function(e){ toast(e.message,"bad"); });
};
window.orderStatus = function(id,status){
  api("PUT","/api/orders/"+id+"/status",{status:status}).then(function(){ closeModal(); toast("Actualizat"); loadOrders(); }).catch(function(e){ toast(e.message,"bad"); });
};
window.orderCancel = function(id, code){
  modal("Anulează comanda "+esc(code||("#"+id)),
    '<p>Sigur anulezi comanda <b>'+esc(code||("#"+id))+'</b>?</p>'
    +'<p class="muted" style="font-size:13px">Comanda rămâne în listă cu statusul «Anulată», iar stocul rezervat se eliberează. Nu se scade stoc fizic.</p>',
    function(){
      api("PUT","/api/orders/"+id+"/status",{status:"cancelled"}).then(function(){ closeModal(); toast("Comandă anulată"); loadOrders(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, anulează"; sv.className="danger"; sv.style.display=""; }
};
window.deleteOrder = function(id, code, wasCompleted){
  var warn = wasCompleted
    ? '<p class="muted" style="font-size:13px">Atenție: comanda e <b>finalizată</b>. Ștergerea o scoate din liste, dar <b>stocul deja mișcat NU se reversează automat</b> (mișcările de stoc rămân în istoric). Dacă vrei să corectezi stocul, fă-o separat din «Actualizare stoc».</p>'
    : '<p class="muted" style="font-size:13px">Comanda și liniile ei se șterg definitiv.</p>';
  modal("Șterge comanda "+esc(code||("#"+id)),
    '<p>Sigur ștergi comanda <b>'+esc(code||("#"+id))+'</b>? Acțiunea nu poate fi anulată.</p>'+warn,
    function(){
      api("DELETE","/api/orders/"+id).then(function(){ closeModal(); toast("Comandă ștearsă"); loadOrders(); }).catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv){ sv.textContent="Da, șterge"; sv.className="danger"; sv.style.display=""; }
};
var orderLines=[];
window.returnForm = function(kind){ orderForm({kind:kind}); };
window.orderForm = function(preset){
  preset = preset||{};
  var kind = preset.kind||"normal";
  window._ofKind = kind;
  var isRet = kind!=="normal";
  orderLines=[{product_id:"",uom:"buc",count:1,quantity:1}];
  var title = kind==="supplier_return"?"Retur furnizor nou":kind==="client_return"?"Retur client nou":"Comandă nouă";
  var partnerLbl = kind==="supplier_return"?"Furnizor (retur către)":kind==="client_return"?"Client (retur de la)":"Partener";
  var partnerHint = kind==="supplier_return"?"Furnizorul la care trimiți marfa înapoi.":kind==="client_return"?"Clientul care a returnat marfa.":"Furnizorul (la intrare) sau clientul (la ieșire).";
  var typeRow = isRet
    ? '<div style="flex:1"><label>Partener</label><select id="of_partner"></select>'+fhint(partnerHint)+'</div>'
    : '<div style="flex:1"><label>Tip</label><select id="of_type" onchange="ofLoadPartners()"><option value="inbound">Intrare (de la furnizor)</option><option value="outbound">Ieșire (către client)</option></select>'+fhint("Intrare = primești marfă. Ieșire = trimiți marfă.")+'</div>'
      + '<div style="flex:1"><label>'+esc(partnerLbl)+'</label><select id="of_partner"></select>'+fhint(partnerHint)+'</div>';
  var retBanner = isRet ? '<div class="card" style="padding:10px 12px;margin-bottom:12px;background:var(--panel-2)"><div class="muted" style="font-size:12.5px">'+(kind==="client_return"?"Retur de la client — la finalizare marfa <b>intră înapoi în stoc</b>.":"Retur către furnizor — se pregătește apoi «Marfa a plecat» <b>scade stocul</b>.")+'</div></div>' : '';
  var reasonField = isRet ? '<div class="field" style="margin-top:12px"><label>Motiv retur</label><input id="of_reason" placeholder="ex: produs deteriorat, livrare greșită, expirat">'+fhint("De ce se face returul (opțional, dar util pentru evidență).")+'</div>' : '';
  setMain(topbar(title)
    + '<div class="card" style="padding:20px;max-width:640px"><div id="ofmsg"></div>'
    + retBanner
    + '<div class="row">'+typeRow+'</div>'
    + reasonField
    + '<div class="field" style="margin-top:12px"><label>Notă</label><input id="of_note">'+fhint("Observație internă (opțional).")+'</div>'
    + '<h2 style="margin-top:8px">Linii</h2>'+fhint("Adaugă produsele și cantitățile.")+'<div id="of_lines"></div>'
    + '<button class="ghost sm" onclick="ofAddLine()" style="margin-top:8px">+ Adaugă linie</button>'
    + '<div style="margin-top:16px"><button onclick="ofSubmit()">'+(isRet?"Creează returul":"Creează comanda")+'</button></div></div>');
  Promise.all([api("GET","/api/products"),ofLoadPartners()]).then(function(r){ cache.ofProducts=r[0].products.filter(function(p){return p.active;}); ofRenderLines(); });
};
window.ofLoadPartners = function(){
  var kind=window._ofKind||"normal";
  var want;
  if(kind==="supplier_return") want="supplier";
  else if(kind==="client_return") want="customer";
  else { var type=el("of_type")?el("of_type").value:"inbound"; want = type==="inbound"?"supplier":"customer"; }
  return api("GET","/api/partners?type="+want).then(function(d){
    if(el("of_partner")) el("of_partner").innerHTML='<option value="">— fără —</option>'+d.partners.map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+'</option>';}).join("");
  });
};
window.ofAddLine = function(){ orderLines.push({product_id:"",uom:"buc",count:1,quantity:1}); ofRenderLines(); };
window.ofRemoveLine = function(i){ orderLines.splice(i,1); if(!orderLines.length) orderLines.push({product_id:"",uom:"buc",count:1,quantity:1}); ofRenderLines(); };
// Unitățile disponibile pentru un produs (din ambalare): bucată, cutie mică, cutie mare, bax.
function ofUoms(p){
  var u=[{key:"buc",label:"bucăți",factor:1}];
  var pi=Number(p&&p.pcs_per_inner)||0, im=Number(p&&p.inner_per_master)||0, bx=Number(p&&p.bax_qty)||0;
  if(pi>0) u.push({key:"cutie",label:"cutii mici ("+pi+" buc)",factor:pi});
  if(pi>0&&im>0) u.push({key:"cutie_mare",label:"cutii mari ("+(pi*im)+" buc)",factor:pi*im});
  if(bx>0) u.push({key:"bax",label:"baxuri ("+bx+" buc)",factor:bx});
  return u;
}
function ofFactor(p,key){ var u=ofUoms(p).find(function(x){return x.key===key;}); return u?u.factor:1; }
window.ofSetProd = function(i,v){ orderLines[i].product_id=v; orderLines[i].uom="buc"; ofCalcLine(i); ofRenderLines(); };
window.ofSetUom = function(i,v){ orderLines[i].uom=v; ofCalcLine(i); ofRenderLines(); };
window.ofSetCount = function(i,v){ orderLines[i].count=Number(v)||0; ofCalcLine(i); ofRenderLines(); };
function ofCalcLine(i){
  var l=orderLines[i]; var p=(cache.ofProducts||[]).find(function(x){return String(x.id)===String(l.product_id);})||{};
  var f=ofFactor(p,l.uom||"buc"); l.quantity=(Number(l.count)||0)*f; l.uom_qty=Number(l.count)||0;
}
function ofRenderLines(){
  var prods=cache.ofProducts||[];
  el("of_lines").innerHTML=orderLines.map(function(l,i){
    var p=prods.find(function(x){return String(x.id)===String(l.product_id);})||{};
    var opts=prods.map(function(pr){return '<option value="'+pr.id+'"'+(String(l.product_id)===String(pr.id)?' selected':'')+'>'+esc(pr.sku+" — "+pr.name)+'</option>';}).join("");
    var uoms=ofUoms(p);
    var uomOpts=uoms.map(function(u){return '<option value="'+u.key+'"'+((l.uom||"buc")===u.key?' selected':'')+'>'+esc(u.label)+'</option>';}).join("");
    var pieces=(Number(l.count)||0)*ofFactor(p,l.uom||"buc");
    var pcsNote=(l.uom&&l.uom!=="buc")?('<div class="muted" style="font-size:11px">= '+pieces+' buc</div>'):'';
    return '<div class="row" style="margin-bottom:8px;align-items:flex-end">'
      +'<div style="flex:3"><select onchange="ofSetProd('+i+',this.value)"><option value="">— produs —</option>'+opts+'</select></div>'
      +'<div style="flex:1"><input type="number" min="1" value="'+esc(l.count!=null?l.count:1)+'" onchange="ofSetCount('+i+',this.value)"></div>'
      +'<div style="flex:1.6"><select onchange="ofSetUom('+i+',this.value)">'+uomOpts+'</select>'+pcsNote+'</div>'
      +'<button class="ghost sm" onclick="ofRemoveLine('+i+')">✕</button></div>';
  }).join("");
}
window.ofSubmit = function(){
  var kind=window._ofKind||"normal";
  var type = kind==="client_return" ? "inbound" : kind==="supplier_return" ? "outbound" : (el("of_type")?el("of_type").value:"inbound");
  var lines=orderLines.filter(function(l){return l.product_id && Number(l.quantity)>0;}).map(function(l){return {product_id:Number(l.product_id),quantity:Number(l.quantity),uom:(l.uom&&l.uom!=="buc")?l.uom:null,uom_qty:(l.uom&&l.uom!=="buc")?(Number(l.count)||null):null};});
  if(!lines.length){ el("ofmsg").innerHTML='<div class="pill bad" style="margin-bottom:12px">Adaugă cel puțin o linie validă</div>'; return; }
  var body={ type:type, kind:kind, reason:(el("of_reason")&&el("of_reason").value)||null, partner_id:el("of_partner").value?Number(el("of_partner").value):null, note:el("of_note").value, lines:lines };
  var dest = kind==="supplier_return"?"returns_supplier":kind==="client_return"?"returns_client":"orders";
  api("POST","/api/orders",body).then(function(){ toast(kind==="normal"?"Comandă creată":"Retur creat"); go(dest); }).catch(function(e){ el("ofmsg").innerHTML='<div class="pill bad" style="margin-bottom:12px">'+esc(e.message)+'</div>'; });
};

/* ---------------- Necesar de aprovizionare (replenishment) ---------------- */
var _replData=null, _replFilter={urg:"",abc:"",only:false,q:""};
VIEWS.replenishment = function(){
  setMain(topbar("Necesar de aprovizionare", can("operator")?'<button onclick="replLoad(true)">🔄 Recalculează</button>':'')
    + '<div class="card" style="padding:10px 14px;margin-bottom:12px"><div class="muted" style="font-size:12.5px">Analiză automată a istoricului de ieșiri (ultimele 90 de zile) + stocul curent → ce și cât de comandat, pe urgență și clasă ABC. Setează <b>Furnizor</b> și <b>Cost</b> la produse ca să vezi necesarul pe furnizor și valoarea.</div></div>'
    + '<div id="repl">Se calculează…</div>');
  replLoad();
};
window.replLoad = function(recompute){
  var host=el("repl"); if(host) host.innerHTML='Se calculează…';
  api("GET","/api/replenishment").then(function(d){ _replData=d; replRender(); if(recompute) toast("Recalculat ✓"); })
    .catch(function(e){ if(el("repl")) el("repl").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
};
function replMoney(v){ v=Number(v)||0; return v.toLocaleString("ro-RO",{minimumFractionDigits:0,maximumFractionDigits:2})+" lei"; }
function replUrgPill(u){ var m={urgent:["bad","Urgent"],soon:["warn","Soon"],ok:["good","OK"]}; var x=m[u]||["mut",u]; return '<span class="pill '+x[0]+'">'+x[1]+'</span>'; }
window.replSetUrg=function(v){ _replFilter.urg=(_replFilter.urg===v?"":v); replRender(); };
window.replSetAbc=function(v){ _replFilter.abc=(_replFilter.abc===v?"":v); replRender(); };
window.replToggleOnly=function(){ _replFilter.only=!_replFilter.only; replRender(); };
window.replSearch=function(v){ _replFilter.q=(v||"").toLowerCase(); replRenderTable(); };
function replFiltered(){
  var f=_replFilter; return (_replData.items||[]).filter(function(it){
    if(f.urg && it.urgency!==f.urg) return false;
    if(f.abc && it.abc!==f.abc) return false;
    if(f.only && !(it.to_order>0)) return false;
    if(f.q){ var s=((it.sku||"")+" "+(it.name||"")).toLowerCase(); if(s.indexOf(f.q)<0) return false; }
    return true;
  });
}
function replRender(){
  var d=_replData; if(!d) return;
  var k=d.kpis||{};
  var kpis='<div class="kpis">'
    + kpi(k.to_order_now||0,"De comandat acum")
    + kpi(k.urgent||0,"Urgent", (k.urgent>0?"bad":null))
    + kpi(k.value_to_order!=null?replMoney(k.value_to_order):"—","Valoare de comandat")
    + kpi(k.median_coverage!=null?(k.median_coverage+" zile"):"—","Acoperire mediană")
    + kpi(k.products_analysed||0,"Produse analizate")
    + kpi(d.computed_at?String(d.computed_at).slice(11,16):"—","Calculat la")
    + '</div>';
  // chips
  function chip(active,onclick,label){ return '<button class="sm'+(active?'':' ghost')+'" onclick="'+onclick+'">'+label+'</button>'; }
  var chips='<div class="toolbar">'
    + '<input id="repl_q" placeholder="Caută produs…" oninput="replSearch(this.value)" style="max-width:240px">'
    + '<span style="width:8px"></span>'
    + chip(_replFilter.urg==="urgent","replSetUrg(\\'urgent\\')","Urgent")
    + chip(_replFilter.urg==="soon","replSetUrg(\\'soon\\')","Soon")
    + chip(_replFilter.urg==="ok","replSetUrg(\\'ok\\')","OK")
    + '<span style="width:8px"></span>'
    + chip(_replFilter.abc==="A","replSetAbc(\\'A\\')","A")
    + chip(_replFilter.abc==="B","replSetAbc(\\'B\\')","B")
    + chip(_replFilter.abc==="C","replSetAbc(\\'C\\')","C")
    + '<span style="width:8px"></span>'
    + chip(_replFilter.only,"replToggleOnly()","Doar de comandat")
    + '</div>';
  // necesar pe furnizor
  var supItems=(d.by_supplier||[]).map(function(s){ return {label:esc(s.supplier_name)+' <span class="muted">('+s.qty+' buc'+(s.value?(' · '+replMoney(s.value)):"")+')</span>', value:s.products}; });
  var supCard='<div class="card" style="padding:18px"><h2>Necesar pe furnizor · produse</h2>'
    + (supItems.length?miniBars(supItems):'<div class="muted center" style="padding:16px">Nimic de comandat acum</div>')
    + (can("operator")&&(d.by_supplier||[]).some(function(s){return s.supplier_id;})?('<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:10px">'+(d.by_supplier||[]).filter(function(s){return s.supplier_id;}).map(function(s){return '<button class="ghost sm" onclick="replOrderSupplier('+s.supplier_id+')">📋 Comandă '+esc(s.supplier_name)+' ('+s.qty+' buc)</button>';}).join("")+'</div>'):'')
    + '</div>';
  // urgență pe clasă de valoare
  var uc=d.urgency_by_class||{urgent:{A:0,BC:0},soon:{A:0,BC:0},ok:{A:0,BC:0}};
  var ucItems=[
    {label:'Urgent · A', value:uc.urgent.A, color:'#d64545'},
    {label:'Urgent · B/C', value:uc.urgent.BC, color:'#e78b8b'},
    {label:'Soon · A', value:uc.soon.A, color:'#d99a2b'},
    {label:'Soon · B/C', value:uc.soon.BC, color:'#e6c37a'},
    {label:'OK · A', value:uc.ok.A, color:'#12a150'},
    {label:'OK · B/C', value:uc.ok.BC, color:'#8fcfa6'},
  ];
  var ucCard='<div class="card" style="padding:18px"><h2>Urgență pe clasă de valoare</h2>'+miniBars(ucItems)+'</div>';
  el("repl").innerHTML = kpis + chips + '<div class="g2">'+supCard+ucCard+'</div>' + '<div class="card" style="margin-top:16px;padding:18px"><h2>Necesar de aprovizionare</h2><div id="repl_tbl"></div></div>';
  replRenderTable();
}
function replRenderTable(){
  var host=el("repl_tbl"); if(!host) return;
  var rows=replFiltered();
  if(!rows.length){ host.innerHTML='<div class="muted center" style="padding:16px">Nimic de afișat cu filtrele curente.</div>'; return; }
  // de comandat primele, apoi după urgență
  var ord={urgent:0,soon:1,ok:2};
  rows.sort(function(a,b){ if((b.to_order>0)-(a.to_order>0)) return (b.to_order>0)-(a.to_order>0); return (ord[a.urgency]||9)-(ord[b.urgency]||9); });
  host.innerHTML='<table><thead><tr><th>Produs</th><th>Furnizor</th><th class="right">Stoc</th><th class="right">Acoperire</th><th>Urgență</th><th>ABC</th><th class="right">De comandat</th><th class="right">Valoare</th></tr></thead><tbody>'
    + rows.map(function(it){
        return '<tr><td><b>'+esc(it.sku)+'</b> '+esc(it.name)+'</td>'
          +'<td class="muted">'+esc(it.supplier_name||"—")+'</td>'
          +'<td class="right">'+esc(it.stock)+'</td>'
          +'<td class="right">'+(it.coverage_days!=null?(it.coverage_days+" z"):"—")+'</td>'
          +'<td>'+replUrgPill(it.urgency)+'</td>'
          +'<td><span class="pill '+(it.abc==="A"?"warn":"mut")+'">'+esc(it.abc)+'</span></td>'
          +'<td class="right">'+(it.to_order>0?('<b>'+it.to_order+'</b> '+esc(it.unit)):"—")+'</td>'
          +'<td class="right">'+(it.value?replMoney(it.value):"—")+'</td></tr>';
      }).join("")
    + '</tbody></table>';
}
// Creează o comandă de intrare (către furnizor) cu produsele de comandat ale acelui furnizor.
window.replOrderSupplier = function(supplierId){
  if(!_replData) return;
  var lines=(_replData.items||[]).filter(function(it){ return it.supplier_id===supplierId && it.to_order>0; })
    .map(function(it){ return {product_id:it.id, quantity:it.to_order}; });
  if(!lines.length){ toast("Nimic de comandat pentru acest furnizor","bad"); return; }
  var sup=(_replData.by_supplier||[]).find(function(s){return s.supplier_id===supplierId;});
  modal("Comandă furnizor",
    '<p>Creez o comandă de intrare către <b>'+esc(sup?sup.supplier_name:"furnizor")+'</b> cu <b>'+lines.length+'</b> produse ('+(sup?sup.qty:0)+' buc)?</p>'
    +'<p class="muted" style="font-size:12.5px">Comanda se creează în ciornă; o confirmi și o recepționezi normal.</p>',
    function(){
      api("POST","/api/orders",{type:"inbound",kind:"normal",partner_id:supplierId,note:"Aprovizionare din necesar",lines:lines})
        .then(function(){ closeModal(); toast("Comandă furnizor creată ✓"); go("orders_supplier"); })
        .catch(function(e){ toast(e.message,"bad"); });
    });
  var sv=el("modalSave"); if(sv) sv.textContent="Creează comanda";
};
/* ---------------- Rapoarte ---------------- */
VIEWS.reports = function(){
  setMain(topbar("Rapoarte")
    + '<div class="g2">'
    + '<div class="card" style="padding:18px"><h2>Stoc pe categorie</h2><div id="r_cat">…</div></div>'
    + '<div class="card" style="padding:18px"><h2>Top produse (rulaj 30 zile)</h2><div id="r_top">…</div></div>'
    + '</div>'
    + '<div class="card" style="padding:18px;margin-top:16px"><div class="toolbar"><h2 style="margin:0;flex:1">Produse sub prag</h2><button class="ghost sm" onclick="downloadCsv(\\'/api/reports/low-stock/export\\',\\'sub-prag.csv\\')">Export CSV</button></div><div id="r_low">…</div></div>'
    + '<div class="card" style="padding:18px;margin-top:16px"><h2>Mișcări pe zi (30 zile)</h2><div id="r_mov">…</div></div>');
  api("GET","/api/reports/stock-by-category").then(function(d){ el("r_cat").innerHTML=catBars(d.rows.map(function(r){return {category:r.category,units:r.units};})); });
  api("GET","/api/reports/top-products").then(function(d){
    el("r_top").innerHTML = d.rows.length ? '<table><tbody>'+d.rows.map(function(r){return '<tr><td><b>'+esc(r.sku)+'</b> '+esc(r.name)+'</td><td class="right">'+esc(r.volume)+'</td></tr>';}).join("")+'</tbody></table>' : '<div class="muted">Nicio mișcare</div>';
  });
  api("GET","/api/reports/low-stock").then(function(d){
    el("r_low").innerHTML = d.rows.length ? '<table><thead><tr><th>SKU</th><th>Produs</th><th class="right">Stoc</th><th class="right">Prag</th></tr></thead><tbody>'+d.rows.map(function(r){return '<tr><td><b>'+esc(r.sku)+'</b></td><td>'+esc(r.name)+'</td><td class="right"><span class="pill bad">'+esc(r.total)+'</span></td><td class="right">'+esc(r.reorder_point)+'</td></tr>';}).join("")+'</tbody></table>' : '<div class="muted">Totul peste prag ✔</div>';
  });
  api("GET","/api/reports/movements-by-period?days=30").then(function(d){
    el("r_mov").innerHTML = d.rows.length ? '<table><thead><tr><th>Zi</th><th>Tip</th><th class="right">Intrări</th><th class="right">Ieșiri</th><th class="right">Mișcări</th></tr></thead><tbody>'+d.rows.map(function(r){return '<tr><td>'+esc(r.day)+'</td><td><span class="pill mut">'+esc(r.type)+'</span></td><td class="right">'+esc(r.qty_in)+'</td><td class="right">'+esc(r.qty_out)+'</td><td class="right">'+esc(r.moves)+'</td></tr>';}).join("")+'</tbody></table>' : '<div class="muted">Nicio mișcare</div>';
  });
};

/* ---------------- Coduri de bare (Code128B) ---------------- */
var C128 = ["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"];
function drawBarcode(canvas,text){
  var codes=[104], sum=104;
  for(var i=0;i<text.length;i++){ var v=text.charCodeAt(i)-32; if(v<0||v>94) v=0; codes.push(v); sum+=v*(i+1); }
  codes.push(sum%103); codes.push(106);
  var pat=""; codes.forEach(function(c){ pat+=C128[c]; });
  var mod=2, quiet=10, H=70;
  var W=quiet*2; for(var j=0;j<pat.length;j++) W+=parseInt(pat[j],10)*mod;
  canvas.width=W; canvas.height=H+18;
  var ctx=canvas.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,W,H+18);
  var x=quiet, bar=true;
  for(var k=0;k<pat.length;k++){ var w=parseInt(pat[k],10)*mod; if(bar){ ctx.fillStyle="#000"; ctx.fillRect(x,0,w,H); } x+=w; bar=!bar; }
  ctx.fillStyle="#000"; ctx.font="12px monospace"; ctx.textAlign="center"; ctx.fillText(text, W/2, H+14);
}
window.showBarcode = function(code,label){
  modal("Cod de bare — "+esc(label||code),
    '<div class="center" style="background:#fff;padding:12px;border-radius:8px"><canvas id="bc_canvas"></canvas></div>'
    +'<div class="row" style="justify-content:center;margin-top:10px"><button class="ghost sm" onclick="printBarcode()">Printează</button></div>', null);
  var sv=el("modalSave"); if(sv) sv.style.display="none";
  setTimeout(function(){ var c=el("bc_canvas"); if(c) drawBarcode(c, String(code)); }, 30);
};
window.printBarcode = function(){
  var c=el("bc_canvas"); if(!c) return;
  var w=window.open("","_blank"); w.document.write('<img src="'+c.toDataURL()+'" onload="window.print();window.close()">'); w.document.close();
};

/* ---------------- Coduri QR + scanare cameră (Etapa 3) ---------------- */
function appOrigin(){ return location.origin + location.pathname.replace(/\\/$/,""); }

window.showQR = function(data, label){
  modal("Cod QR — "+esc(label||""),
    '<div class="center" id="qr_box" style="background:#fff;padding:14px;border-radius:8px;min-height:140px;display:flex;align-items:center;justify-content:center">Se generează…</div>'
    + '<div class="muted center" style="margin-top:8px;font-size:11.5px;word-break:break-all">'+esc(data)+'</div>'
    + '<div class="row" style="justify-content:center;margin-top:10px"><button class="ghost sm" onclick="printEl(\\'qr_box\\')">Printează</button></div>', null);
  var sv=el("modalSave"); if(sv) sv.style.display="none";
  fetch(API+"/api/qr?data="+encodeURIComponent(data), { headers: token?{Authorization:"Bearer "+token}:{} })
    .then(function(r){ if(!r.ok) throw new Error("qr"); return r.text(); })
    .then(function(svg){ var b=el("qr_box"); if(b){ b.innerHTML=svg; var s=b.querySelector("svg"); if(s){ s.style.width="220px"; s.style.height="220px"; s.removeAttribute("width"); s.removeAttribute("height"); } } })
    .catch(function(){ var b=el("qr_box"); if(b) b.textContent="Eroare la generarea codului QR"; });
};
window.printEl = function(id){
  var e=el(id); if(!e) return;
  var w=window.open("","_blank"); if(!w) return;
  w.document.write('<div style="text-align:center;margin-top:40px">'+e.innerHTML+'</div>');
  w.document.write('<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print();window.close();},150)}</scr'+'ipt>');
  w.document.close();
};

// Încarcă biblioteca ZXing (o singură dată, lazy)
function ensureZXing(){
  return new Promise(function(resolve,reject){
    if(window.ZXing) return resolve();
    var s=document.createElement("script"); s.src=API+"/vendor/zxing.js";
    s.onload=function(){ window.ZXing ? resolve() : reject(new Error("zxing")); };
    s.onerror=function(){ reject(new Error("zxing")); };
    document.head.appendChild(s);
  });
}
// Scanare cu camera — universal (ZXing), overlay propriu (poate sta și peste alt modal)
window.scanCamera = function(onResult){
  var ov=document.createElement("div"); ov.className="modal-bg"; ov.id="scanOverlay"; ov.style.zIndex="60";
  ov.innerHTML='<div class="card modal"><h2>📷 Scanează cod</h2>'
    + '<video id="scanvid" style="width:100%;border-radius:8px;background:#000;max-height:60vh" muted autoplay playsinline></video>'
    + '<div class="muted center" id="scanmsg" style="margin-top:8px">Se încarcă scannerul…</div>'
    + '<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="ghost" onclick="closeScan()">Închide</button></div></div>';
  document.body.appendChild(ov);
  ov.onclick=function(e){ if(e.target===ov) closeScan(); };
  ensureZXing().then(function(){
    var v=el("scanvid"); if(!v) return;
    var msg=el("scanmsg"); if(msg) msg.textContent="Îndreaptă camera spre codul de bare sau QR";
    var reader=new ZXing.BrowserMultiFormatReader(); window._zxingReader=reader;
    var done=false;
    var cb=function(result){ if(done||!result) return; done=true; var val=result.getText(); closeScan(); if(onResult) onResult(val); };
    var p = reader.decodeFromConstraints({ video:{ facingMode:"environment" } }, v, cb);
    if(p && p.catch) p.catch(function(){ closeScan(); toast("Nu am acces la cameră","bad"); });
  }).catch(function(){ closeScan(); toast("Nu s-a putut încărca scannerul","bad"); });
};
window.closeScan = function(){
  if(window._zxingReader){ try{ window._zxingReader.reset(); }catch(e){} window._zxingReader=null; }
  if(window._scanStream){ try{ window._scanStream.getTracks().forEach(function(t){t.stop();}); }catch(e){} window._scanStream=null; }
  var o=el("scanOverlay"); if(o) o.remove();
};

// Decodare prefix GS1 -> țara unde e înregistrat codul (offline, primele 3 cifre)
var GS1 = [
  [0,19,"SUA / Canada"],[30,39,"SUA"],[50,59,"SUA (cupoane)"],[60,139,"SUA / Canada"],
  [300,379,"Franța"],[380,380,"Bulgaria"],[383,383,"Slovenia"],[385,385,"Croația"],[387,387,"Bosnia și Herțegovina"],[389,389,"Muntenegru"],[390,390,"Kosovo"],
  [400,440,"Germania"],[450,459,"Japonia"],[460,469,"Rusia"],[470,470,"Kârgâzstan"],[471,471,"Taiwan"],[474,474,"Estonia"],[475,475,"Letonia"],[476,476,"Azerbaidjan"],[477,477,"Lituania"],[478,478,"Uzbekistan"],[479,479,"Sri Lanka"],[480,480,"Filipine"],[481,481,"Belarus"],[482,482,"Ucraina"],[484,484,"Moldova"],[485,485,"Armenia"],[486,486,"Georgia"],[487,487,"Kazahstan"],[489,489,"Hong Kong"],[490,499,"Japonia"],
  [500,509,"Regatul Unit"],[520,521,"Grecia"],[528,528,"Liban"],[529,529,"Cipru"],[530,530,"Albania"],[531,531,"Macedonia de Nord"],[535,535,"Malta"],[539,539,"Irlanda"],[540,549,"Belgia / Luxemburg"],[560,560,"Portugalia"],[569,569,"Islanda"],[570,579,"Danemarca"],[590,590,"Polonia"],[594,594,"România"],[599,599,"Ungaria"],
  [600,601,"Africa de Sud"],[608,608,"Bahrain"],[609,609,"Mauritius"],[611,611,"Maroc"],[613,613,"Algeria"],[615,615,"Nigeria"],[616,616,"Kenya"],[619,619,"Tunisia"],[621,621,"Siria"],[622,622,"Egipt"],[625,625,"Iordania"],[626,626,"Iran"],[627,627,"Kuwait"],[628,628,"Arabia Saudită"],[629,629,"Emiratele Arabe Unite"],[640,649,"Finlanda"],[690,699,"China"],
  [700,709,"Norvegia"],[729,729,"Israel"],[730,739,"Suedia"],[740,745,"America Centrală"],[746,746,"Rep. Dominicană"],[750,750,"Mexic"],[754,755,"Canada"],[759,759,"Venezuela"],[760,769,"Elveția"],[770,771,"Columbia"],[773,773,"Uruguay"],[775,775,"Peru"],[777,777,"Bolivia"],[778,779,"Argentina"],[780,780,"Chile"],[784,784,"Paraguay"],[786,786,"Ecuador"],[789,790,"Brazilia"],
  [800,839,"Italia"],[840,849,"Spania"],[850,850,"Cuba"],[858,858,"Slovacia"],[859,859,"Cehia"],[860,860,"Serbia"],[865,865,"Mongolia"],[867,867,"Coreea de Nord"],[868,869,"Turcia"],[870,879,"Țările de Jos"],[880,880,"Coreea de Sud"],[884,884,"Cambodgia"],[885,885,"Thailanda"],[888,888,"Singapore"],[890,890,"India"],[893,893,"Vietnam"],[896,896,"Pakistan"],[899,899,"Indonezia"],
  [900,919,"Austria"],[930,939,"Australia"],[940,949,"Noua Zeelandă"],[955,955,"Malaysia"],[958,958,"Macau"],[977,977,"presă (ISSN)"],[978,979,"carte (ISBN)"]
];
function gs1Country(code){
  var digits=String(code||"").replace(/\\D/g,""); if(digits.length<8) return null;
  var p=parseInt(digits.slice(0,3),10); if(isNaN(p)) return null;
  for(var i=0;i<GS1.length;i++){ if(p>=GS1[i][0] && p<=GS1[i][1]) return GS1[i][2]; }
  if(p>=200 && p<=299) return "cod intern (magazin)";
  return null;
}
window.bcInfo = function(){
  var box=el("p_bc_info"); if(!box) return;
  var code=(el("p_barcode")&&el("p_barcode").value||"").trim();
  var c=gs1Country(code);
  box.innerHTML = c ? ('🌍 Cod înregistrat în: <b>'+esc(c)+'</b>') : '';
};

// Scanează un cod și îl pune într-un câmp (ex: cod de bare la adăugare produs)
window.scanInto = function(fieldId, thenLookup){
  scanCamera(function(t){
    var m=String(t).match(/[#&?]sku=([^&]+)/);
    var val=m?decodeURIComponent(m[1]):String(t);
    var e=el(fieldId); if(e){ e.value=val; }
    toast("Scanat: "+val);
    if(fieldId==="p_barcode") bcInfo();
    if(thenLookup && fieldId==="p_barcode") barcodeLookup();
  });
};

// Identifică produsul după codul de bare, din baze de date online
window.barcodeLookup = function(){
  var inp=el("p_barcode"); if(!inp) return;
  var code=(inp.value||"").trim();
  if(!code){ toast("Scanează sau tastează un cod de bare întâi","bad"); return; }
  bcInfo();
  toast("Caut produsul online…");
  api("GET","/api/barcode-lookup?code="+encodeURIComponent(code)).then(function(d){
    if(d.found){
      if(el("p_name")) el("p_name").value=d.name;
      if(d.category && el("p_category") && !el("p_category").value) el("p_category").value=d.category;
      toast("Identificat: "+d.name+(d.source?(" ("+d.source+")"):""));
    } else {
      toast("Produsul nu a fost găsit în bazele online","bad");
    }
  }).catch(function(e){ toast(e.message||"Eroare la căutare","bad"); });
};

// Interpretează un cod scanat: URL cu loc=/sku=, altfel caută produs
function handleScanResult(text){
  var t=String(text||"");
  var m=t.match(/[#&?]loc=([^&]+)/); if(m){ locationView(decodeURIComponent(m[1])); return; }
  m=t.match(/[#&?]sku=([^&]+)/); if(m){ productView(decodeURIComponent(m[1])); return; }
  productView(t); // caută după SKU / cod de bare
}

// Deep-link din hash (#loc=... / #sku=...)
function handleHash(){
  var h=(location.hash||"").replace(/^#/,"");
  var m=h.match(/(?:^|&)loc=([^&]+)/); if(m){ locationView(decodeURIComponent(m[1])); return true; }
  m=h.match(/(?:^|&)sku=([^&]+)/); if(m){ productView(decodeURIComponent(m[1])); return true; }
  // vedere simplă (#products, #orders, ...) — refresh/deep-link direct pe pagină
  if(h && VIEWS[h] && navAllowed(h)){ go(h); return true; }
  return false;
}

/* ---------------- Vederi deep-link: locație & produs ---------------- */
window.locationView = function(code){
  view=""; renderApp();
  var actions = can("operator")
    ? '<button class="ghost" onclick="opFrom(\\'receive\\',\\''+esc(code)+'\\')">Recepție aici</button> <button class="ghost" onclick="opFrom(\\'ship\\',\\''+esc(code)+'\\')">Expediere aici</button>'
    : '';
  setMain(topbar("📍 Locație "+esc(code), actions + ' <button class="ghost" onclick="go(\\'stock\\')">Tot stocul</button>')
    + '<div class="card" id="lv">…</div>');
  api("GET","/api/inventory/stock").then(function(d){
    var rows=d.stock.filter(function(s){ return s.location_code===code; });
    var body=rows.map(function(s){
      return '<tr><td><b>'+esc(s.sku)+'</b></td><td>'+esc(s.product_name)+'</td><td class="right">'+esc(s.quantity)+' '+esc(s.unit||"")+'</td>'
        +'<td class="right"><button class="ghost sm" onclick="productView(\\''+esc(s.sku)+'\\')">Vezi</button></td></tr>';
    }).join("");
    el("lv").innerHTML='<table><thead><tr><th>SKU</th><th>Produs</th><th class="right">Stoc</th><th></th></tr></thead><tbody>'+(body||'<tr><td colspan=4 class="muted center">Nicio marfă în această locație</td></tr>')+'</tbody></table>';
  });
};
window.productView = function(query){
  view=""; renderApp();
  setMain(topbar("🔎 Produs "+esc(query)) + '<div id="pv">…</div>');
  api("GET","/api/products?q="+encodeURIComponent(query)).then(function(d){
    var q=String(query).toLowerCase();
    var p=(d.products||[]).find(function(x){ return String(x.sku).toLowerCase()===q || String(x.barcode||"").toLowerCase()===q; }) || d.products[0];
    if(!p){ el("pv").innerHTML='<div class="card" style="padding:18px"><div class="pill bad">Produs negăsit: '+esc(query)+'</div></div>'; return; }
    var head='<div class="card" style="padding:18px;margin-bottom:16px"><div class="row" style="justify-content:space-between;align-items:center">'
      +'<div><div style="font-size:18px;font-weight:700">'+esc(p.name)+'</div><div class="muted">SKU '+esc(p.sku)+(p.category?(" · "+esc(p.category)):"")+'</div></div>'
      +'<div class="row"><button class="ghost sm" onclick="showBarcode(\\''+esc(p.barcode||p.sku)+'\\',\\''+esc(p.sku)+'\\')">⌗ Bare</button>'
      +'<button class="ghost sm" onclick="showQR(appOrigin()+\\'/#sku=\\'+encodeURIComponent(\\''+esc(p.sku)+'\\'),\\''+esc(p.sku)+'\\')">▦ QR</button></div></div></div>';
    el("pv").innerHTML=head+'<div class="g2"><div class="card" style="padding:18px"><h2>Stoc pe locație</h2><div id="pv_stock">…</div></div><div class="card" style="padding:18px"><h2>Ultimele mișcări</h2><div id="pv_mov">…</div></div></div>';
    api("GET","/api/inventory/stock?product_id="+p.id).then(function(s){
      el("pv_stock").innerHTML = s.stock.length ? '<table><tbody>'+s.stock.map(function(x){return '<tr><td><b>'+esc(x.location_code)+'</b></td><td class="right">'+esc(x.quantity)+'</td></tr>';}).join("")+'</tbody></table>' : '<div class="muted">Fără stoc</div>';
    });
    api("GET","/api/inventory/movements?limit=200").then(function(mv){
      var rows=mv.movements.filter(function(m){return m.sku===p.sku;}).slice(0,10);
      el("pv_mov").innerHTML = rows.length ? '<table><tbody>'+rows.map(function(m){return '<tr><td class="muted">'+esc(String(m.created_at).slice(0,16))+'</td><td>'+esc(m.location_code)+'</td><td class="right">'+(m.quantity>0?'<span class="pill good">+'+m.quantity+'</span>':'<span class="pill bad">'+m.quantity+'</span>')+'</td></tr>';}).join("")+'</tbody></table>' : '<div class="muted">Nicio mișcare</div>';
    });
  });
};

/* ---------------- Etichete (produse / locații / paleți) ---------------- */
var _lblType="products", _lblItems=[], _lblSel={};
var _lblExpanded=[], _lblQR=null, _lblBC={};
VIEWS.labels = function(){
  _lblSel={};
  setMain(topbar("Etichete")
    + '<div class="card" style="padding:18px">'
    + '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">'
    +   '<button class="sm" id="lb_tp" onclick="lblType(\\'products\\')">Produse</button>'
    +   '<button class="sm ghost" id="lb_tl" onclick="lblType(\\'locations\\')">Locații</button>'
    +   '<button class="sm ghost" id="lb_tpa" onclick="lblType(\\'pallets\\')">Paleți</button>'
    + '</div>'
    + '<div class="row" style="gap:12px;flex-wrap:wrap;align-items:flex-end">'
    +   '<div><label>Format cod</label><select id="lb_fmt"><option value="barcode">Cod de bare (Code128)</option><option value="qr">Cod QR</option></select>'+fhint("Code128 = pentru scanner laser Zebra. QR = pentru cameră.")+'</div>'
    +   '<div><label>Dimensiune etichetă</label><select id="lb_size" onchange="lblSizeChanged()">'
    +     '<option value="55x25">55 × 25 mm</option>'
    +     '<option value="100x150">100 × 150 mm (AWB)</option>'
    +     '<option value="100x90">100 × 90 mm</option>'
    +     '<option value="14x10">14 × 10 mm</option>'
    +     '<option value="a4">A4 (grilă)</option>'
    +     '<option value="custom">Personalizat…</option>'
    +   '</select></div>'
    +   '<div id="lb_customwrap" style="display:none"><label>Personalizat (mm)</label><div class="row" style="gap:4px;align-items:center"><input id="lb_cw" type="number" min="5" value="50" style="width:66px" onchange="lblMaybeRerender()"> × <input id="lb_ch" type="number" min="5" value="30" style="width:66px" onchange="lblMaybeRerender()"></div></div>'
    +   '<div style="width:120px"><label>Copii/etichetă</label><input id="lb_copies" type="number" min="1" value="1"></div>'
    +   '<div id="lb_colswrap" style="width:110px;display:none"><label>Coloane (A4)</label><input id="lb_cols" type="number" min="1" max="6" value="3" oninput="lblMaybeRerender()"></div>'
    +   '<div style="flex:1;min-width:160px"><label>Caută</label><input id="lb_q" placeholder="nume / cod" oninput="lblRenderList()"></div>'
    + '</div>'
    + '<div class="row" style="gap:8px;margin:12px 0;align-items:center"><button class="sm ghost" onclick="lblAll()">Bifează tot</button><button class="sm ghost" onclick="lblNone()">Golește</button><span id="lb_count" class="muted"></span></div>'
    + '<div id="lb_list" style="max-height:320px;overflow:auto">Se încarcă…</div>'
    + '<button class="big" style="margin-top:12px" onclick="lblGenerate()">Generează etichete</button>'
    + '</div>'
    + '<div id="lb_out"></div>');
  lblLoad();
};
window.lblType=function(t){
  _lblType=t; _lblSel={};
  el("lb_tp").className="sm"+(t==="products"?"":" ghost");
  el("lb_tl").className="sm"+(t==="locations"?"":" ghost");
  el("lb_tpa").className="sm"+(t==="pallets"?"":" ghost");
  if(el("lb_fmt")) el("lb_fmt").value = (t==="products") ? "barcode" : "qr";
  lblLoad();
};
function lblLoad(){
  var url = _lblType==="products" ? "/api/products" : (_lblType==="locations" ? "/api/locations" : "/api/pallets");
  if(el("lb_list")) el("lb_list").innerHTML='<div class="muted">Se încarcă…</div>';
  api("GET",url).then(function(d){
    var raw = d.products||d.locations||d.pallets||[];
    _lblItems = raw.map(function(x){
      if(_lblType==="products") return {id:x.id, code:String(x.barcode||x.sku||""), title:x.name||"", sub:String(x.sku||x.barcode||"")};
      if(_lblType==="locations") return {id:x.id, code:String(x.code||""), title:String(x.code||""), sub:String(x.name||x.zone||"")};
      return {id:x.id, code:String(x.code||""), title:String(x.code||""), sub:String(x.client_name||x.status||"")};
    }).filter(function(x){ return x.code; });
    lblRenderList();
  }).catch(function(e){ if(el("lb_list")) el("lb_list").innerHTML='<div class="pill bad">'+esc(e.message)+'</div>'; });
}
function lblFiltered(){
  var q=((el("lb_q")&&el("lb_q").value)||"").toLowerCase().trim();
  return _lblItems.filter(function(x){ return !q || (x.title+" "+x.code+" "+x.sub).toLowerCase().indexOf(q)>=0; });
}
window.lblRenderList=function(){
  var list=lblFiltered();
  if(!el("lb_list")) return;
  el("lb_list").innerHTML = list.length ? '<table><tbody>'+list.map(function(x){
    return '<tr><td style="width:30px"><input type="checkbox" '+(_lblSel[x.id]?"checked":"")+' onchange="lblToggle('+x.id+')"></td>'
      +'<td><b>'+esc(x.code)+'</b></td><td>'+esc(x.title)+'</td><td class="muted">'+esc(x.sub)+'</td></tr>';
  }).join("")+'</tbody></table>' : '<div class="muted">Nimic găsit.</div>';
  lblCount();
};
window.lblToggle=function(id){ if(_lblSel[id]) delete _lblSel[id]; else _lblSel[id]=true; lblCount(); };
window.lblAll=function(){ lblFiltered().forEach(function(x){ _lblSel[x.id]=true; }); lblRenderList(); };
window.lblNone=function(){ _lblSel={}; lblRenderList(); };
function lblCount(){ var c=el("lb_count"); if(c) c.textContent=Object.keys(_lblSel).length+" selectate"; }
function lblSelectedItems(){ return _lblItems.filter(function(x){ return _lblSel[x.id]; }); }
function lblBarcodeURL(code){ var c=document.createElement("canvas"); drawBarcode(c,String(code)); return c.toDataURL(); }
window.lblSizeChanged=function(){
  var v=el("lb_size")?el("lb_size").value:"55x25";
  if(el("lb_customwrap")) el("lb_customwrap").style.display=(v==="custom")?"block":"none";
  if(el("lb_colswrap")) el("lb_colswrap").style.display=(v==="a4")?"block":"none";
  lblMaybeRerender();
};
window.lblMaybeRerender=function(){ if(_lblExpanded && _lblExpanded.length) lblRenderPreview(); };
function lblCurrentSize(){
  var v=el("lb_size")?el("lb_size").value:"55x25";
  if(v==="a4") return {mode:"grid"};
  if(v==="custom"){ return {mode:"label", w:Math.max(5,Number(el("lb_cw").value)||50), h:Math.max(5,Number(el("lb_ch").value)||30)}; }
  var p=v.split("x"); return {mode:"label", w:Number(p[0]), h:Number(p[1])};
}
function lblMedia(x){
  if(_lblQR) return _lblQR[x.code]||"";
  return '<img src="'+(_lblBC[x.code]||"")+'" style="max-width:100%;max-height:100%">';
}
function lblCellSized(x,sz,forPrint){
  var media=lblMedia(x);
  if(sz.mode==="grid"){
    return '<div class="lblcell" style="border:1px solid #ddd;border-radius:6px;padding:8px;text-align:center;background:#fff;color:#000;break-inside:avoid;page-break-inside:avoid">'
      + '<div style="height:60px;display:flex;align-items:center;justify-content:center">'+media+'</div>'
      + '<div style="font-weight:700;font-size:12px;margin-top:4px">'+esc(x.title)+'</div>'
      + (x.sub?'<div style="font-size:10px;color:#555">'+esc(x.sub)+'</div>':'')
      + '</div>';
  }
  var w=sz.w, h=sz.h;
  var showTitle = h>12;               // pe 14×10 mm nu încape text
  var tPt = Math.max(5, Math.min(11, Math.round(h/3)));
  var textHtml = showTitle
    ? ('<div style="font-weight:700;font-size:'+tPt+'pt;line-height:1.05;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">'+esc(x.title)+'</div>'
       + ((h>=25 && x.sub) ? '<div style="font-size:'+Math.max(5,tPt-2)+'pt;color:#333;line-height:1">'+esc(x.sub)+'</div>' : ''))
    : '';
  return '<div class="lblcell" style="width:'+w+'mm;height:'+h+'mm;box-sizing:border-box;border:'+(forPrint?"0":"1px dashed #99f")+';padding:1mm;background:#fff;color:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;break-inside:avoid;page-break-after:always">'
    + '<div style="flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center">'+media+'</div>'
    + textHtml + '</div>';
}
function lblRenderPreview(){
  var sz=lblCurrentSize();
  var cells=_lblExpanded.map(function(x){ return lblCellSized(x,sz,false); });
  var inner;
  if(sz.mode==="grid"){
    var cols=Math.min(6,Math.max(1,Number(el("lb_cols").value)||3));
    inner='<div id="lbl_sheet" style="display:grid;grid-template-columns:repeat('+cols+',1fr);gap:8px">'+cells.join("")+'</div>';
  } else {
    inner='<div id="lbl_sheet" style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start">'+cells.join("")+'</div>';
  }
  el("lb_out").innerHTML='<div class="card" style="padding:16px;margin-top:14px">'
    + '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><b>'+_lblExpanded.length+' etichete</b>'
    + '<button class="sm" onclick="lblPrint()">🖨 Printează</button></div>'
    + '<div class="muted" style="font-size:12px;margin-bottom:8px">Previzualizare la scară reală'+(sz.mode==="label"?(" ("+sz.w+"×"+sz.h+" mm)"):"")+'. Chenarul punctat nu se printează.</div>'
    + '<div style="background:#eef;padding:10px;border-radius:8px;overflow:auto">'+inner+'</div></div>';
}
window.lblGenerate=function(){
  var items=lblSelectedItems();
  if(!items.length){ toast("Selectează cel puțin un element","bad"); return; }
  var copies=Math.max(1,Number(el("lb_copies").value)||1);
  var fmt=el("lb_fmt").value;
  _lblExpanded=[]; items.forEach(function(x){ for(var i=0;i<copies;i++) _lblExpanded.push(x); });
  el("lb_out").innerHTML='<div class="card" style="padding:16px;margin-top:14px"><div class="muted">Se generează '+_lblExpanded.length+' etichete…</div></div>';
  if(fmt==="qr"){
    var uniq={}; _lblExpanded.forEach(function(x){ uniq[x.code]=1; });
    var codes=Object.keys(uniq); _lblQR={};
    Promise.all(codes.map(function(code){
      return fetch(API+"/api/qr?data="+encodeURIComponent(code),{headers:token?{Authorization:"Bearer "+token}:{}})
        .then(function(r){ return r.text(); })
        .then(function(s){ _lblQR[code]=s.replace("<svg",'<svg preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;max-width:100%;max-height:100%" '); })
        .catch(function(){ _lblQR[code]=""; });
    })).then(function(){ lblRenderPreview(); });
  } else {
    _lblQR=null; _lblBC={};
    _lblExpanded.forEach(function(x){ if(!_lblBC[x.code]) _lblBC[x.code]=lblBarcodeURL(x.code); });
    lblRenderPreview();
  }
};
window.lblPrint=function(){
  if(!_lblExpanded || !_lblExpanded.length){ toast("Generează întâi etichetele","bad"); return; }
  var sz=lblCurrentSize();
  var w=window.open("","_blank"); if(!w){ toast("Permite ferestrele pop-up ca să printezi","bad"); return; }
  var css, body;
  if(sz.mode==="grid"){
    var cols=Math.min(6,Math.max(1,Number(el("lb_cols").value)||3));
    css='@page{margin:8mm} *{box-sizing:border-box} body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000} .grid{display:grid;grid-template-columns:repeat('+cols+',1fr);gap:6px} img,svg{max-width:100%;height:auto}';
    body='<div class="grid">'+_lblExpanded.map(function(x){ return lblCellSized(x,sz,true); }).join("")+'</div>';
  } else {
    css='@page{size:'+sz.w+'mm '+sz.h+'mm;margin:0} *{box-sizing:border-box} body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000} .lblcell:last-child{page-break-after:auto}';
    body=_lblExpanded.map(function(x){ return lblCellSized(x,sz,true); }).join("");
  }
  w.document.write('<html><head><title>Etichete</title><style>'+css+'</style></head><body>'+body
    + '<scr'+'ipt>window.onload=function(){setTimeout(function(){window.print()},250)}</scr'+'ipt></body></html>');
  w.document.close();
};

/* ---------------- UI helpers ---------------- */
function field(label,id,val,attr,type,hint){ return '<div class="field"><label>'+esc(label)+'</label><input id="'+id+'" type="'+(type||"text")+'" value="'+esc(val)+'" '+(attr||"")+'>'+(hint?'<div class="fhint">'+esc(hint)+'</div>':'')+'</div>'; }
function fhint(t){ return '<div class="fhint">'+esc(t)+'</div>'; }
function filterTab(varName,value,label){
  var active=(window[varName]||"")===value;
  var viewName=varName.replace("Filter","")+"s";
  return '<button class="sm'+(active?'':' ghost')+'" onclick="window.'+varName+'=\\''+value+'\\';go(\\''+viewName+'\\')">'+esc(label)+'</button>';
}
window.downloadBackup = function(){
  var d=new Date().toISOString().slice(0,10);
  toast("Se generează backup-ul…");
  downloadCsv("/api/admin/backup.sql","wms-backup-"+d+".sql");
};
window.downloadSnapshot = function(){
  var d=new Date().toISOString().slice(0,10);
  toast("Se generează snapshot-ul…");
  downloadCsv("/api/admin/backup.json","wms-snapshot-"+d+".json");
};
window.restoreConfirm = function(){
  var f=el("rs_file") && el("rs_file").files[0];
  if(!f){ toast("Alege un fișier snapshot (.json)","bad"); return; }
  var reader=new FileReader();
  reader.onload=function(e){
    var data;
    try{ data=JSON.parse(e.target.result); }catch(err){ toast("Fișier invalid (nu e JSON)","bad"); return; }
    if(!data || !data.tables){ toast("Snapshot invalid (lipsă «tables»)","bad"); return; }
    var counts=Object.keys(data.tables).map(function(t){ return {t:t, n:(data.tables[t]||[]).length}; }).filter(function(x){return x.n>0;});
    var total=counts.reduce(function(a,x){return a+x.n;},0);
    var when=data.generated?fmtLocal(data.generated):"necunoscut";
    var listHtml=counts.map(function(x){ return '<tr><td>'+esc(x.t)+'</td><td class="right">'+x.n+'</td></tr>'; }).join("") || '<tr><td colspan=2 class="muted center">Snapshot gol</td></tr>';
    modal("Confirmă restaurarea",
      '<p class="pill bad" style="display:block;padding:8px 10px;font-size:12.5px">⚠️ Se ȘTERG datele curente din WMS și se înlocuiesc cu cele din snapshot. Ireversibil.</p>'
      +'<p style="font-size:13px">Snapshot generat: <b>'+esc(when)+'</b> · total <b>'+total+'</b> rânduri.</p>'
      +'<div style="max-height:200px;overflow:auto"><table><thead><tr><th>Tabel</th><th class="right">Rânduri</th></tr></thead><tbody>'+listHtml+'</tbody></table></div>',
      function(){ doRestore(data); });
    var sv=el("modalSave"); if(sv){ sv.textContent="Da, restaurează"; sv.className="danger"; }
  };
  reader.readAsText(f);
};
window.doRestore = function(data){
  var sv=el("modalSave"); if(sv) sv.disabled=true;
  toast("Se restaurează…");
  api("POST","/api/admin/restore",data).then(function(d){
    closeModal();
    var tot=0; if(d.restored){ Object.keys(d.restored).forEach(function(t){ tot+=d.restored[t]; }); }
    if(el("rs_res")) el("rs_res").innerHTML='<span class="pill good">Restaurat ✓ · '+tot+' rânduri</span>';
    toast("Restaurare completă ✓");
  }).catch(function(e){ var s=el("modalSave"); if(s) s.disabled=false; toast("Restaurare eșuată: "+e.message,"bad"); });
};
function fmtLocal(s){
  if(!s) return "";
  s=String(s);
  var iso = /Z|[+]\\d\\d:?\\d\\d$/.test(s) ? s : (s.replace(" ","T")+"Z"); // marcăm ca UTC dacă n-are fus
  var d=new Date(iso);
  if(isNaN(d.getTime())) return s.slice(0,16).replace("T"," ");
  function p(n){ return (n<10?"0":"")+n; }
  return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+" "+p(d.getHours())+":"+p(d.getMinutes());
}
function bkFmtStatus(d){
  var parts=[];
  if(d.last_run){
    var when=fmtLocal(d.last_run);
    if(d.last_status==="ok") parts.push('<span class="pill good">ultimul: OK · '+esc(when)+'</span>');
    else if(d.last_status==="fail") parts.push('<span class="pill bad">ultimul: eșuat · '+esc(when)+'</span>');
    else parts.push('<span class="muted">ultimul: '+esc(when)+'</span>');
  } else { parts.push('<span class="muted">încă nerulat</span>'); }
  if(d.last_status==="fail" && d.last_error) parts.push('<div style="font-size:11px;margin-top:3px" class="muted">'+esc(d.last_error)+'</div>');
  return parts.join(" ");
}
window.loadBackupSettings = function(){
  api("GET","/api/admin/backup-settings").then(function(d){
    if(el("bk_interval")) el("bk_interval").value=String(d.interval_hours||0);
    if(el("bk_status")) el("bk_status").innerHTML=bkFmtStatus(d);
  }).catch(function(){});
};
window.loadBackupLog = function(){
  if(!el("bk_log")) return;
  api("GET","/api/admin/backup-log").then(function(d){
    var log=d.log||[];
    if(!log.length){ el("bk_log").innerHTML='<div class="muted" style="font-size:12px">Niciun backup încă.</div>'; return; }
    var rows=log.map(function(x){
      var when=fmtLocal(x.created_at);
      var kind=x.kind==="auto"?'<span class="pill mut">automat</span>':'<span class="pill mut">manual</span>';
      var st=x.status==="ok"?'<span class="pill good">OK</span>':'<span class="pill bad">eșuat</span>';
      var sz=x.bytes?(Math.round(x.bytes/1024)+" KB"):"—";
      var note=(x.status!=="ok"&&x.note)?('<div class="muted" style="font-size:11px">'+esc(x.note)+'</div>'):"";
      return '<tr><td class="muted">'+esc(when)+'</td><td>'+kind+'</td><td>'+st+note+'</td><td class="right">'+sz+'</td></tr>';
    }).join("");
    el("bk_log").innerHTML='<div style="max-height:260px;overflow:auto"><table><thead><tr><th>Data</th><th>Tip</th><th>Status</th><th class="right">Mărime</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  }).catch(function(){ if(el("bk_log")) el("bk_log").innerHTML='<div class="muted" style="font-size:12px">Nu am putut încărca istoricul.</div>'; });
};
window.saveBackupSettings = function(){
  var h=el("bk_interval")?Number(el("bk_interval").value):0;
  api("PUT","/api/admin/backup-settings",{interval_hours:h}).then(function(){
    toast(h>0?("Backup automat setat: "+(h===1?"la fiecare oră":h===24?"zilnic":h===168?"săptămânal":("la "+h+" ore"))):"Backup automat oprit");
  }).catch(function(e){ toast(e.message,"bad"); });
};
window.pushBackup = function(){
  var r=el("bk_res"); if(r) r.innerHTML='<span class="muted">Se trimite backup pe server…</span>';
  toast("Se trimite backup pe server…");
  api("POST","/api/admin/backup-push",{}).then(function(d){
    var st=(d.server&&d.server.statements)?(" · "+d.server.statements+" instrucțiuni"):"";
    var kb=d.bytes?(" · "+Math.round(d.bytes/1024)+" KB"):"";
    if(r) r.innerHTML='<span class="pill good">Backup trimis pe server ✓'+st+kb+'</span>';
    toast("Backup trimis pe server ✓"); loadBackupSettings(); loadBackupLog();
  }).catch(function(e){
    if(r) r.innerHTML='<span class="pill bad">Eșuat: '+esc(e.message)+'</span>';
    toast("Backup eșuat","bad"); loadBackupSettings(); loadBackupLog();
  });
};
window.downloadCsv = function(path, filename){
  fetch(API+path,{ headers: token?{Authorization:"Bearer "+token}:{} }).then(function(r){
    if(!r.ok) throw new Error("Export eșuat"); return r.blob();
  }).then(function(blob){
    var url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }).catch(function(e){ toast(e.message,"bad"); });
};
function modal(title, inner, onSave){
  if(window.closeModal) window.closeModal(); // un singur modal odată — evită id-uri duplicate (modal peste modal) care blocau închiderea
  var bg=document.createElement("div"); bg.className="modal-bg"; bg.id="modalBg";
  bg.innerHTML='<div class="card modal"><h2>'+esc(title)+'</h2><div id="modalBody">'+inner+'</div>'
    +'<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="ghost" onclick="closeModal()">Anulează</button><button id="modalSave">Salvează</button></div></div>';
  document.body.appendChild(bg);
  bg.querySelector("#modalSave").onclick=onSave; // leagă butonul din modalul NOU, nu din altul rămas în DOM
  // Nu închidem la clic în afara ferestrei (evită pierderea accidentală a datelor).
  // Închiderea se face doar din butonul „Anulează".
}
window.closeModal=function(){
  if(window._scanStream){ try{ window._scanStream.getTracks().forEach(function(t){t.stop();}); }catch(e){} window._scanStream=null; }
  if(window._zxingReader){ try{ window._zxingReader.reset(); }catch(e){} window._zxingReader=null; }
  var m=el("modalBg"); if(m) m.remove();
};

/* ---------------- Scanner hardware Zebra (DataWedge / keyboard-wedge) ---------------- */
// Scanner-ul laser Zebra (mod Keystroke) "tastează" codul rapid + Enter.
// Dacă un câmp e focusat, codul intră direct în el (recepție/expediere/produs).
// Dacă NU e focusat niciun câmp, prindem scanarea global și căutăm produsul/locația.
(function(){
  var buf="", lastKey=0;
  document.addEventListener("keydown", function(e){
    if(!me || me.kind==="client") return; // doar staff (portalul e doar de vizualizare)
    var a=document.activeElement;
    if(a && (a.tagName==="INPUT"||a.tagName==="TEXTAREA"||a.tagName==="SELECT"||a.isContentEditable)) return; // câmpul primește scanul direct
    var now=Date.now();
    if(now-lastKey>120) buf=""; // pauză mare = tastare umană, resetăm
    lastKey=now;
    if(e.key==="Enter"){ var code=buf.trim(); buf=""; if(code.length>=3) handleScanResult(code); return; }
    if(e.key && e.key.length===1) buf+=e.key;
  }, true);
})();

/* ---------------- Boot ---------------- */
window.onhashchange=function(){ if(suppressHash){ suppressHash=false; return; } if(me && me.kind!=="client") handleHash(); };
if(token){
  api("GET","/api/auth/me").then(function(d){ me=d.user; enterApp(); })
    .catch(function(){ token=null; me=null; localStorage.removeItem("wms_token"); loadSiteContent().then(renderLanding); });
} else { loadSiteContent().then(renderLanding); }
</script>
</body>
</html>`;
}
