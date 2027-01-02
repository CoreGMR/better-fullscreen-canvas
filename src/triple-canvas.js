// NAME: Triple Canvas
// DESCRIPTION: Fullscreen Canvas with Spotify-style controls and track typography.
// VERSION: 1.2.0
(function tripleCanvas() {
  if (!window.Spicetify?.Player || !Spicetify.Topbar) {
    setTimeout(tripleCanvas, 300);
    return;
  }

  const style = document.createElement('style');
  style.textContent = `
    #triple-canvas-view {
      position:fixed; inset:0; z-index:2147483646; overflow:hidden;
      background:#101010; color:#fff; font-family:SpotifyMixUI, "Circular Sp", system-ui, sans-serif;
      isolation:isolate; user-select:none;
    }
    #triple-canvas-view[hidden], #triple-canvas-view [hidden] { display:none !important; }
    #triple-canvas-view .tc-picture { position:absolute; inset:0; display:grid; place-items:center;
      background:linear-gradient(145deg,#28352d,#111 55%,#202720); overflow:hidden; }
    #triple-canvas-view .tc-artist-bg { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:.72; }
    #triple-canvas-view .tc-shade { position:absolute; inset:0;
      background:linear-gradient(180deg,#10101065,#10101055 36%,#101010a8 75%,#101010e8),
        linear-gradient(90deg,#10101085,transparent 35%,transparent 65%,#10101085); }
    #triple-canvas-view .tc-album-stage { position:relative; display:flex; flex-direction:column; align-items:center;
      gap:14px; margin-bottom:5vh; }
    #triple-canvas-view .tc-album-art { width:min(46vh,432px,66vw); aspect-ratio:1; object-fit:cover;
      border-radius:12px; box-shadow:0 18px 50px #0009; border:1px solid #ffffff24; background:#282828;
      animation:tc-cover 18s ease-in-out infinite alternate; animation-play-state:paused; }
    #triple-canvas-view.tc-playing .tc-album-art { animation-play-state:running; }
    #triple-canvas-view .tc-artist-bg { animation:tc-background 42s ease-in-out infinite alternate;
      image-rendering:auto; opacity:1; }
    @keyframes tc-background { from { transform:scale(1); } to { transform:scale(1.045) translate(0.5%, -0.5%); } }
    @keyframes tc-cover { from { transform:scale(1); } to { transform:scale(1.025); } }
    #triple-canvas-view .tc-equalizer { display:flex; align-items:center; justify-content:center; gap:3px;
      height:40px; width:100%; }
    #triple-canvas-view .tc-equalizer::before, #triple-canvas-view .tc-equalizer::after {
      content:""; flex:1; height:1px; min-width:8px; }
    #triple-canvas-view .tc-equalizer::before { background:linear-gradient(90deg,transparent,#1ed76099); }
    #triple-canvas-view .tc-equalizer::after { background:linear-gradient(90deg,#1ed76099,transparent); }
    #triple-canvas-view .tc-equalizer i { display:block; width:3px; height:var(--bar-height); border-radius:4px;
      background:linear-gradient(180deg,#b5ffd0,#1ed760 48%,#168b46); opacity:.92; transform:scaleY(.35);
      animation:tc-eq var(--speed) ease-in-out infinite alternate; animation-delay:var(--delay); }
    #triple-canvas-view:not(.tc-playing) .tc-equalizer i { animation-play-state:paused; }
    @keyframes tc-eq { 0% { transform:scaleY(.18); } 45% { transform:scaleY(.9); } 100% { transform:scaleY(.4); } }
    #triple-canvas-view .tc-picture:not([hidden]) + .tc-screen[hidden] ~ .tc-seams { opacity:0; }
    #triple-canvas-view .tc-screen { position:absolute; inset:0; width:100%; height:100%; }
    #triple-canvas-view.tc-canvas-entering .tc-screen { animation:tc-canvas-in .9s ease-out both; }
    @keyframes tc-canvas-in { from { opacity:0; } to { opacity:1; } }
    #triple-canvas-view .tc-charge-wave { position:absolute; inset:0; overflow:hidden; pointer-events:none; }
    #triple-canvas-view.tc-charge-active .tc-charge-wave::before { content:""; position:absolute; inset:0;
      background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.78' numOctaves='2' seed='7'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.48'/%3E%3C/svg%3E");
      background-size:160px 160px; opacity:.045; mix-blend-mode:soft-light;
      animation:tc-charge-noise .72s steps(3) infinite; }
    #triple-canvas-view .tc-charge-blob { position:absolute; bottom:var(--wave-bottom,-50vh); height:var(--wave-height,70vh);
      border-radius:50%; opacity:0;
      filter:blur(42px); pointer-events:none;
      background:radial-gradient(ellipse at 50% 50%,color-mix(in srgb,var(--tc-accent,#1ed760) 68%,transparent) 0%,
        color-mix(in srgb,var(--tc-accent,#1ed760) 39%,transparent) 42%,
        color-mix(in srgb,var(--tc-accent,#1ed760) 13%,transparent) 69%,transparent 86%); }
    #triple-canvas-view.tc-charge-active .tc-charge-blob {
      animation:tc-charge-rise var(--wave-duration,11s) cubic-bezier(.18,.48,.28,1) var(--wave-delay) both; }
    @keyframes tc-charge-rise { 0% { opacity:0; transform:translateY(0) scale(.88); }
      18% { opacity:var(--wave-opacity,.28); } 76% { opacity:var(--wave-dim-opacity,.18); }
      100% { opacity:0; transform:translate(var(--wave-drift,0vw),var(--wave-rise,-180vh)) scale(1.08); } }
    @keyframes tc-charge-noise { from { background-position:0 0; } to { background-position:73px -41px; } }
    #triple-canvas-view video { position:absolute; width:2px; height:2px; opacity:.001; pointer-events:none; }
    #triple-canvas-view .tc-seams { position:absolute; inset:0; z-index:1; pointer-events:none;
      background:linear-gradient(to right,transparent calc(33.333% - 1px),#0005 33.333%,transparent calc(33.333% + 1px),
        transparent calc(66.666% - 1px),#0005 66.666%,transparent calc(66.666% + 1px)); }
    #triple-canvas-view .tc-rail { isolation:isolate; position:absolute; top:0; bottom:0; width:48px; display:flex;
      align-items:center; justify-content:center; pointer-events:none; text-shadow:0 1px 5px #000b;
      transition:opacity .3s ease; }
    #triple-canvas-view .tc-left { left:0; background:linear-gradient(90deg,#101010b8,transparent); }
    #triple-canvas-view .tc-right { right:0; background:linear-gradient(270deg,#101010b8,transparent); }
    #triple-canvas-view .tc-rail-content { display:flex; align-items:center; gap:7px; max-height:88vh;
      writing-mode:vertical-rl; white-space:nowrap; }
    #triple-canvas-view .tc-left .tc-rail-content { transform:rotate(180deg); }
    #triple-canvas-view .tc-rail-main { font-size:clamp(21px,2.8vh,38px); font-weight:800;
      letter-spacing:-.045em; overflow:hidden; text-overflow:ellipsis;
      color:#f1fff5; }
    #triple-canvas-view .tc-rail-sub { font-size:clamp(12px,1.6vh,19px); font-weight:650;
      letter-spacing:.14em; text-transform:uppercase; color:#ffffffd9; overflow:hidden; text-overflow:ellipsis; }
    #triple-canvas-view .tc-rule { width:2px; height:22px; background:#1ed760; border-radius:3px; flex:none; }
    #triple-canvas-view .tc-rail-content.tc-enter { animation:tc-type-in .42s ease-out both; }
    @keyframes tc-type-in { from { opacity:0; letter-spacing:.08em; } to { opacity:1; letter-spacing:0; } }
    #triple-canvas-view .tc-ui { position:absolute; z-index:5; inset:0; pointer-events:none; opacity:1; transition:opacity .25s ease; }
    #triple-canvas-view.tc-idle .tc-ui, #triple-canvas-view.tc-idle .tc-rail { opacity:0; }
    #triple-canvas-view.tc-idle .tc-ui .tc-dock, #triple-canvas-view.tc-idle .tc-ui .tc-close { pointer-events:none; }
    #triple-canvas-view .tc-ticker { display:none; position:absolute; inset:0; overflow:hidden; }
    #triple-canvas-view.tc-ticker-on .tc-rail-content { display:none; }
    #triple-canvas-view.tc-ticker-on .tc-ticker { display:block; }
    #triple-canvas-view .tc-ticker-track { position:absolute; top:0; left:0; width:100%;
      animation:tc-ticker-up 65s linear infinite; }
    #triple-canvas-view .tc-right .tc-ticker-track { animation-direction:reverse; }
    #triple-canvas-view.tc-ticker-on .tc-rail { background:none; }
    #triple-canvas-view.tc-ticker-on.tc-idle .tc-rail { opacity:1; }
    #triple-canvas-view .tc-ticker-group { min-height:100vh; box-sizing:border-box; display:flex;
      flex-direction:column; justify-content:space-around; align-items:center; gap:28px; padding:16px 0; }
    #triple-canvas-view .tc-ticker-text { writing-mode:vertical-rl; white-space:nowrap; font-size:clamp(14px,1.8vh,24px);
      font-weight:750; letter-spacing:-.03em; color:#f1fff5; }
    #triple-canvas-view .tc-left .tc-ticker-text { transform:rotate(180deg); }
    #triple-canvas-view .tc-ticker-separator { width:3px; height:18px; border-radius:3px; background:#1ed760; }
    #triple-canvas-view:not(.tc-playing) .tc-ticker-track { animation-play-state:paused; }
    @keyframes tc-ticker-up { from { transform:translateY(0); } to { transform:translateY(-50%); } }
    #triple-canvas-view .tc-lyrics { position:absolute; z-index:1; left:50%; bottom:175px; transform:translateX(-50%);
      width:min(860px,calc(100% - 150px)); max-height:24vh; overflow:auto; text-align:center;
      padding:14px 28px; box-sizing:border-box; border-radius:20px; border:1px solid #ffffff30;
      background:linear-gradient(135deg,#ffffff22,#ffffff0c); backdrop-filter:blur(24px) saturate(135%);
      -webkit-backdrop-filter:blur(24px) saturate(135%); box-shadow:0 6px 24px #0003;
      text-shadow:0 1px 5px #0008; scrollbar-width:thin; }
    #triple-canvas-view .tc-lyrics::-webkit-scrollbar { display:none !important; width:0 !important; height:0 !important; }
    #triple-canvas-view.tc-lyrics-layout .tc-lyrics { left:auto; right:8%; top:50%; bottom:auto;
      transform:translateY(-50%); width:43%; max-height:62vh; text-align:left; padding:24px;
      mask-image:linear-gradient(to bottom,transparent,#000 13%,#000 87%,transparent);
      -webkit-mask-image:linear-gradient(to bottom,transparent,#000 13%,#000 87%,transparent); }
    #triple-canvas-view.tc-lyrics-layout.tc-cover-mode .tc-album-stage { position:absolute; left:27%; top:50%;
      transform:translate(-50%,-50%); margin:0; }
    #triple-canvas-view.tc-lyrics-pending.tc-cover-mode .tc-album-stage { position:absolute; left:27%; top:50%;
      transform:translate(-50%,-50%); margin:0; }
    #triple-canvas-view.tc-has-canvas.tc-overlay-on.tc-lyrics-layout:not(.tc-cover-mode) .tc-overlay-cover { display:block !important;
      left:27%; top:50%; width:min(35vh,32vw); }
    #triple-canvas-view.tc-lyrics-layout.tc-cover-mode .tc-overlay-cover { display:none !important; }
    #triple-canvas-view.tc-lyrics-layout .tc-rail-content { gap:4px; }
    #triple-canvas-view .tc-rail { width:42px; }
    #triple-canvas-view .tc-rail-content { gap:5px; }
    #triple-canvas-view .tc-rail-main { letter-spacing:-.055em; text-shadow:0 2px 8px #000b; }
    #triple-canvas-view .tc-rail-sub { letter-spacing:.08em; color:#ffffffb8; }
    #triple-canvas-view .tc-overlay-cover:not([src]) { display:none !important; }
    #triple-canvas-view .tc-overlay-glow { z-index:2; }
    #triple-canvas-view .tc-overlay-cover:not(.tc-overlay-glow) { z-index:3; }
    #triple-canvas-view .tc-lyrics::-webkit-scrollbar-button { display:none; }
    #triple-canvas-view .tc-lyrics::-webkit-scrollbar-thumb { background:#ffffff55; border-radius:8px; }
    #triple-canvas-view .tc-lyrics { border:0; border-radius:32px; box-shadow:0 12px 32px #0005;
      scrollbar-width:none !important; -ms-overflow-style:none; }
    #triple-canvas-view .tc-lyric-line { line-height:1.08; padding:0; margin:0; }
    #triple-canvas-view .tc-badge { pointer-events:auto; cursor:default; gap:7px; padding:4px 8px; }
    #triple-canvas-view .tc-badge .tc-settings { position:static; transform:none; min-width:0; padding:0;
      flex-direction:row; align-items:center; gap:2px; background:none; box-shadow:none; backdrop-filter:none; }
    #triple-canvas-view .tc-badge .tc-settings button { width:27px; height:27px; padding:0; border-radius:50%; }
    #triple-canvas-view .tc-badge .tc-settings button svg { width:15px; height:15px; }
    #triple-canvas-view .tc-badge .tc-settings select { max-width:76px; font-size:10px; padding:3px; }
    #triple-canvas-view .tc-settings { position:absolute; top:65px; left:50%; transform:translateX(-50%);
      pointer-events:auto; display:flex; flex-direction:column; gap:10px; padding:18px; min-width:240px;
      border-radius:22px; background:#282828ed; backdrop-filter:blur(20px); box-shadow:0 10px 28px #0006; }
    #triple-canvas-view .tc-settings button { width:auto; height:auto; border-radius:12px; padding:8px 12px; }
    #triple-canvas-view .tc-settings select { color:white; background:#333; border:0; border-radius:9px; padding:8px; }
    #triple-canvas-view .tc-overlay-cover { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%);
      width:min(24vh,240px,45vw); aspect-ratio:1; object-fit:cover; border-radius:14px; box-shadow:0 12px 40px #0008;
      pointer-events:none; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rail { top:15%; bottom:auto; width:auto; max-width:22vw;
      padding:8px 12px; box-sizing:border-box; border-radius:14px; background:#151515a8;
      backdrop-filter:blur(12px); box-shadow:0 4px 16px #0004; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-left { left:24px; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-right { right:24px; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rail-content { writing-mode:horizontal-tb; transform:none;
      flex-direction:column; align-items:flex-start; gap:3px; max-width:100%; overflow:hidden; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-right .tc-rail-content { align-items:flex-end; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rail-main { font-size:clamp(15px,1.8vh,24px); max-width:100%; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rail-sub { font-size:clamp(10px,1.2vh,15px); max-width:100%; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rule { width:22px; height:2px; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rail { top:0; bottom:0; width:42px; max-width:none;
      padding:0; border-radius:0; background:none; backdrop-filter:none; box-shadow:none; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-left { left:0; background:linear-gradient(90deg,#10101090,transparent); }
    #triple-canvas-view:not(.tc-ticker-on) .tc-right { right:0; background:linear-gradient(270deg,#10101090,transparent); }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rail-content { writing-mode:vertical-rl; flex-direction:row;
      align-items:center; gap:5px; max-width:none; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-left .tc-rail-content { transform:rotate(180deg); }
    #triple-canvas-view:not(.tc-ticker-on) .tc-right .tc-rail-content { transform:none; }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rail-main { font-size:clamp(20px,2.6vh,36px); }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rail-sub { font-size:clamp(11px,1.5vh,18px); }
    #triple-canvas-view:not(.tc-ticker-on) .tc-rule { width:2px; height:18px; }
    #triple-canvas-view .tc-ticker-group { min-height:100vh; justify-content:space-evenly; gap:12px; padding:6px 0; }
    #triple-canvas-view.tc-lyrics-layout .tc-lyrics { width:38%; max-height:46vh; }
    #triple-canvas-view .tc-lyric-line { font-size:clamp(21px,2.7vh,34px); }
    #triple-canvas-view.tc-idle .tc-rail { opacity:1; }
    #triple-canvas-view .tc-ticker-text { font-size:clamp(20px,2.7vh,36px);
      text-shadow:0 2px 6px #000b; }
    #triple-canvas-view .tc-ticker-track { filter:drop-shadow(0 2px 5px #0009); }
    #triple-canvas-view.tc-lyrics-layout .tc-lyrics::before, #triple-canvas-view.tc-lyrics-layout .tc-lyrics::after {
      content:""; display:block; height:21vh; pointer-events:none; }
    #triple-canvas-view.tc-overlay-on.tc-has-canvas.tc-lyrics-layout:not(.tc-big-lyrics) .tc-lyrics { left:auto; top:50%;
      right:8%; bottom:auto; transform:translateY(-50%); width:43%; max-height:62vh; }
    #triple-canvas-view.tc-overlay-on.tc-has-canvas.tc-lyrics-layout .tc-overlay-cover { left:19%; width:min(24vh,23vw); }
    #triple-canvas-view.tc-scene-artist .tc-album-stage { display:none !important; }
    #triple-canvas-view.tc-scene-artist .tc-artist-bg { opacity:1; }
    #triple-canvas-view.tc-overlay-on.tc-has-canvas.tc-lyrics-layout:not(.tc-big-lyrics) .tc-lyrics { left:auto; top:50%;
      right:8%; bottom:auto; transform:translateY(-50%); width:43%; max-height:62vh; }
    #triple-canvas-view.tc-overlay-on.tc-has-canvas.tc-lyrics-layout .tc-overlay-cover { left:19%; width:min(24vh,23vw); }
    #triple-canvas-view.tc-idle .tc-rail { opacity:1; }
    #triple-canvas-view .tc-ticker-text { font-size:clamp(23px,3.2vh,44px); text-shadow:0 2px 8px #000b; }
    #triple-canvas-view .tc-ticker-track { filter:drop-shadow(0 3px 6px #000a); }
    #triple-canvas-view.tc-big-lyrics.tc-lyrics-layout .tc-lyrics { left:5%; right:auto; top:auto; bottom:10%;
      transform:none; width:32%; max-height:27vh; text-align:left; }
    #triple-canvas-view.tc-big-lyrics .tc-lyrics { display:none !important; }
    #triple-canvas-view .tc-artist-bg { filter:brightness(.72); }
    #triple-canvas-view.tc-intro-artist .tc-artist-bg { filter:none; opacity:1; }
    #triple-canvas-view.tc-intro-artist .tc-shade { background:linear-gradient(180deg,#00000008 16%,#00000028 72%,#00000055); }
    #triple-canvas-view .tc-artist-intro { position:absolute; z-index:4; inset:0; display:grid; place-items:center;
      padding:8vw; box-sizing:border-box; text-align:center; font-size:clamp(38px,8vh,112px); font-weight:850;
      line-height:1; letter-spacing:-.055em; text-shadow:0 6px 36px #000b; opacity:0; transform:scale(.94);
      pointer-events:none; }
    #triple-canvas-view.tc-intro-artist .tc-artist-intro { opacity:1; transform:none;
      animation:tc-artist-arrive 1.2s cubic-bezier(.16,1,.3,1) both; }
    #triple-canvas-view.tc-intro-cover .tc-artist-intro { opacity:0; transform:scale(1.05); transition:opacity .8s,transform .9s; }
    @keyframes tc-artist-arrive { from { opacity:0; transform:scale(.88); filter:blur(16px); }
      to { opacity:1; transform:scale(1); filter:blur(0); } }
    #triple-canvas-view.tc-intro-artist .tc-album-stage { opacity:0; }
    #triple-canvas-view.tc-intro-cover .tc-album-stage { opacity:1;
      animation:tc-cover-arrive 1.2s cubic-bezier(.16,1,.3,1) both; }
    @keyframes tc-cover-arrive { from { opacity:0; filter:blur(12px); }
      to { opacity:1; filter:blur(0); } }
    #triple-canvas-view.tc-intro-artist .tc-lyrics, #triple-canvas-view.tc-intro-artist .tc-big-stage,
    #triple-canvas-view.tc-intro-artist .tc-overlay-cover { opacity:0 !important; }
    #triple-canvas-view.tc-intro-cover .tc-lyrics:not([hidden]), #triple-canvas-view.tc-intro-cover .tc-big-stage:not([hidden]) {
      animation:tc-lyrics-arrive .95s ease-out both; }
    @keyframes tc-lyrics-arrive { from { opacity:0; filter:blur(6px); }
      to { opacity:1; filter:blur(0); } }
    #triple-canvas-view .tc-rail::before { content:""; position:absolute; inset:-12px -26px; z-index:-1; opacity:0;
      background:radial-gradient(ellipse at center,var(--tc-accent,#1ed760) 0%,transparent 70%);
      filter:blur(26px); transition:opacity .3s ease; pointer-events:none; }
    #triple-canvas-view.tc-rail-glow .tc-rail::before { opacity:.28; animation:tc-rail-pulse 2.4s ease-out both; }
    @keyframes tc-rail-pulse { 0% { opacity:0; transform:scale(.65); } 35% { opacity:.38; }
      100% { opacity:0; transform:scale(1.35); } }
    #triple-canvas-view.tc-ticker-surge .tc-ticker-track { animation:tc-ticker-settle 4s cubic-bezier(.14,.78,.26,1) both; }
    #triple-canvas-view.tc-ticker-surge .tc-right .tc-ticker-track { animation-name:tc-ticker-settle-reverse; }
    @keyframes tc-ticker-settle { from { transform:translateY(-28vh); } to { transform:translateY(0); } }
    @keyframes tc-ticker-settle-reverse { from { transform:translateY(calc(-50% + 28vh)); } to { transform:translateY(-50%); } }
    #triple-canvas-view .tc-ticker-text { text-shadow:none !important; }
    #triple-canvas-view .tc-ticker-text.tc-ticker-artist { font-size:clamp(15px,2.05vh,27px); font-weight:650;
      letter-spacing:0; color:color-mix(in srgb,var(--tc-accent,#1ed760) 36%,#858585); opacity:.82; }
    #triple-canvas-view .tc-ticker-track { filter:none !important; }
    #triple-canvas-view.tc-ticker-on .tc-left { background:linear-gradient(90deg,#090909a0,transparent); }
    #triple-canvas-view.tc-ticker-on .tc-right { background:linear-gradient(270deg,#090909a0,transparent); }
    #triple-canvas-view .tc-album-stage { isolation:isolate; }
    #triple-canvas-view .tc-album-glow { position:absolute; inset:0; width:100%; height:85%;
      object-fit:cover; border-radius:20px; filter:blur(30px); opacity:.65; z-index:-1; pointer-events:none; }
    #triple-canvas-view .tc-particle-field { position:absolute; inset:-45% -15%; pointer-events:none; }
    #triple-canvas-view .tc-particle { position:absolute; left:var(--x); top:var(--y); width:3px; height:3px;
      border-radius:50%; background:var(--tc-accent,#1ed760); opacity:.4;
      animation:tc-drift var(--duration) ease-in-out var(--delay) infinite alternate; }
    @keyframes tc-drift { from { transform:translate(0,12px); opacity:.1; }
      50% { opacity:.65; } to { transform:translate(22px,-30px); opacity:.2; } }
    #triple-canvas-view .tc-big-stage { position:absolute; right:7%; top:43%; transform:translateY(-50%);
      width:min(42vw,650px); text-align:left; pointer-events:none; z-index:2; }
    #triple-canvas-view .tc-big-line { position:relative; font-size:clamp(28px,4.2vh,62px); font-weight:850;
      line-height:1.08; color:white; text-shadow:0 0 16px var(--tc-accent,#1ed760),0 3px 8px #000b; }
    #triple-canvas-view .tc-big-words { display:inline-block; animation:var(--line-animation,tc-word-rise) 1.8s ease-out both; }
    #triple-canvas-view .tc-big-stage::before, #triple-canvas-view .tc-big-stage::after {
      content:""; position:absolute; width:3px; height:3px; border-radius:50%; background:#b9ffcf;
      box-shadow:35px -22px #1ed760aa,-42px 18px #fff8,68px 28px #1ed76088,-72px -25px #b9ffcf88; }
    #triple-canvas-view .tc-big-stage::before { left:12%; top:25%; animation:tc-particles 17s ease-in-out infinite alternate; }
    #triple-canvas-view .tc-big-stage::after { right:12%; bottom:22%; animation:tc-particles 23s ease-in-out infinite alternate-reverse; }
    @keyframes tc-word-rise { from { opacity:0; transform:translateY(12px) scale(.96); filter:blur(4px); }
      45% { opacity:1; } to { transform:none; filter:blur(0); } }
    @keyframes tc-word-focus { from { opacity:0; letter-spacing:.1em; filter:blur(6px); }
      to { opacity:1; letter-spacing:0; filter:blur(0); } }
    @keyframes tc-word-wave { 0% { opacity:0; transform:translateX(-8px); }
      45% { opacity:1; transform:translateX(3px); } 75% { transform:translateX(-1px); } 100% { transform:none; } }
    @keyframes tc-particles { from { transform:translateY(8px); opacity:.2; } to { transform:translateY(-22px); opacity:.7; } }
    #triple-canvas-view .tc-badge .tc-settings.tc-settings-panel { display:none; position:absolute; top:100%; left:50%;
      transform:translateX(-50%); min-width:420px; padding:14px; gap:12px; flex-direction:row; align-items:stretch;
      background:#202020f2; backdrop-filter:blur(22px); border-radius:18px; box-shadow:0 12px 32px #0006; }
    #triple-canvas-view .tc-badge:hover .tc-settings.tc-settings-panel,
    #triple-canvas-view.tc-settings-open .tc-badge .tc-settings.tc-settings-panel { display:flex; }
    #triple-canvas-view .tc-badge:focus-within .tc-settings.tc-settings-panel { display:flex; }
    #triple-canvas-view .tc-setting-group { display:flex; flex-direction:column; gap:4px; min-width:0; }
    #triple-canvas-view .tc-canvas-status { font-size:10px; color:#b3b3b3; align-self:center; max-width:110px; white-space:normal; }
    #triple-canvas-view .tc-group-title { font-size:10px; text-transform:uppercase; color:#b3b3b3; letter-spacing:.12em; padding:4px 8px; }
    #triple-canvas-view .tc-badge .tc-settings-panel button { display:flex; align-items:center; justify-content:flex-start;
      gap:7px; width:auto; height:32px; border-radius:9px; padding:5px 8px; white-space:nowrap; }
    #triple-canvas-view .tc-setting-label { font-size:11px; letter-spacing:0; font-weight:600; }
    #triple-canvas-view .tc-settings-panel button svg { display:none; }
    #triple-canvas-view .tc-settings-panel button { justify-content:space-between; min-height:32px; }
    #triple-canvas-view .tc-settings-panel .tc-switch::after { content:""; width:24px; height:14px;
      border-radius:20px; background:radial-gradient(circle at 7px 7px,#eee 0 4px,transparent 4.5px) #555; }
    #triple-canvas-view .tc-settings-panel .tc-switch[aria-pressed=true]::after { background:radial-gradient(circle at 17px 7px,#102018 0 4px,transparent 4.5px) #64f299; }
    #triple-canvas-view .tc-canvas-status { align-self:stretch; max-width:180px; min-width:105px; line-height:1.45; }
    #triple-canvas-view .tc-canvas-status[data-state=warning] { color:#ffd28a; }
    #triple-canvas-view .tc-badge > button { width:27px; height:27px; }
    #triple-canvas-view.tc-big-lyrics .tc-lyric-line { font-size:clamp(15px,1.8vh,24px); }
    #triple-canvas-view .tc-lyrics-credit { font-size:10px; font-weight:700; letter-spacing:.14em; color:#ffffffb8; }
    #triple-canvas-view .tc-lyric-line { color:#ffffffa8; font-size:clamp(16px,2.15vh,27px);
      font-weight:700; line-height:1.28; padding:2px 0; transition:color .2s; }
    #triple-canvas-view .tc-lyric-line.tc-current { color:#fff; }
    #triple-canvas-view .tc-lyrics-message { color:#eee; font-size:16px; padding:6px; }
    #triple-canvas-view .tc-badge { position:absolute; top:22px; left:50%; transform:translateX(-50%);
      display:flex; align-items:center; gap:9px; padding:7px 13px; border:1px solid #ffffff24;
      background:#181818d9; border-radius:30px; color:#fff; font-size:10px; font-weight:750;
      letter-spacing:.15em; white-space:nowrap; }
    #triple-canvas-view .tc-dot { width:7px; height:7px; border-radius:50%; background:#1ed760; box-shadow:0 0 9px #1ed76080; }
    #triple-canvas-view .tc-close { position:absolute; top:20px; right:22px; pointer-events:auto; }
    #triple-canvas-view .tc-dock { position:absolute; bottom:24px; left:50%; transform:translateX(-50%);
      width:min(660px,calc(100% - 150px)); box-sizing:border-box; padding:15px 20px 13px;
      border:1px solid #ffffff25; border-radius:24px; background:#191919f2;
      box-shadow:0 8px 32px #0006; pointer-events:auto; }
    #triple-canvas-view .tc-progress { display:flex; align-items:center; gap:10px; }
    #triple-canvas-view .tc-time { color:#b3b3b3; font-size:11px; font-variant-numeric:tabular-nums; min-width:32px; }
    #triple-canvas-view .tc-time:last-child { text-align:right; }
    #triple-canvas-view input[type=range] { --fill:0%; appearance:none; -webkit-appearance:none; flex:1; min-width:30px;
      height:4px; border-radius:8px; background:linear-gradient(to right,#1ed760 var(--fill),#ffffff36 var(--fill));
      cursor:pointer; margin:9px 0; }
    #triple-canvas-view input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:12px; height:12px;
      border-radius:50%; background:#fff; opacity:0; }
    #triple-canvas-view input[type=range]:hover::-webkit-slider-thumb,
    #triple-canvas-view input[type=range]:focus-visible::-webkit-slider-thumb { opacity:1; }
    #triple-canvas-view .tc-row { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);
      align-items:center; gap:12px; margin-top:5px; }
    #triple-canvas-view .tc-track { display:flex; align-items:center; gap:10px; min-width:0; }
    #triple-canvas-view .tc-cover { width:42px; height:42px; border-radius:7px; object-fit:cover; background:#303030; flex:none; }
    #triple-canvas-view .tc-track-text { min-width:0; }
    #triple-canvas-view .tc-title, #triple-canvas-view .tc-artist { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    #triple-canvas-view .tc-title { font-size:14px; font-weight:750; }
    #triple-canvas-view .tc-artist { font-size:12px; color:#b3b3b3; margin-top:2px; }
    #triple-canvas-view .tc-controls, #triple-canvas-view .tc-tools { display:flex; align-items:center; gap:5px; }
    #triple-canvas-view .tc-tools { justify-content:flex-end; }
    #triple-canvas-view button { display:inline-grid; place-items:center; width:34px; height:34px; padding:0;
      border:0; border-radius:50%; background:transparent; color:#b3b3b3; cursor:pointer;
      transition:color .15s,background .15s,transform .15s; }
    #triple-canvas-view button svg { width:19px; height:19px; fill:currentColor; }
    #triple-canvas-view button:hover { color:#fff; background:#ffffff17; transform:scale(1.06); }
    #triple-canvas-view button:focus-visible, #triple-canvas-view input:focus-visible { outline:2px solid #1ed760; outline-offset:3px; }
    #triple-canvas-view button[aria-pressed=true] { color:var(--tc-accent,#1ed760); }
    #triple-canvas-view .tc-play { width:44px; height:44px; background:#fff; color:#111; }
    #triple-canvas-view .tc-play:hover { background:#1ed760; color:#111; }
    #triple-canvas-view .tc-play svg { width:23px; height:23px; }
    #triple-canvas-view .tc-close { background:#191919dc; border:1px solid #ffffff26; color:#fff; }
    #triple-canvas-view .tc-volume { display:flex; align-items:center; justify-content:center; gap:3px; margin:0 2px 0 4px;
      padding:0 5px; border-radius:18px; background:#ffffff0b; }
    #triple-canvas-view .tc-volume button { width:27px; height:30px; }
    #triple-canvas-view .tc-volume input { flex:none; width:68px; }
    #triple-canvas-view .tc-volume output { font-size:10px; color:#b3b3b3; min-width:26px; text-align:right; }
    #triple-canvas-view .tc-badge { transition:padding .2s ease,background .2s ease; }
    #triple-canvas-view .tc-badge:hover, #triple-canvas-view.tc-settings-open .tc-badge { padding:7px 12px; background:#242424ed; }
    #triple-canvas-view .tc-settings-panel .tc-setting-group + .tc-setting-group { border-left:1px solid #ffffff24; padding-left:12px; }
    #triple-canvas-view .tc-badge .tc-settings-panel button[aria-pressed=true] { background:#1ed76022; color:#64f299; }
    #triple-canvas-view.tc-idle .tc-badge, #triple-canvas-view.tc-idle .tc-badge .tc-settings { pointer-events:none; }
    @media(max-width:600px) {
      #triple-canvas-view .tc-badge .tc-settings.tc-settings-panel { min-width:0; width:min(90vw,420px); flex-wrap:wrap; }
    }
    #triple-canvas-view .tc-album-glow { filter:blur(48px); opacity:.85; transform:scale(1.16); }
    #triple-canvas-view .tc-album-stage::after { content:""; position:absolute; z-index:-1; bottom:-12px;
      left:12%; width:76%; height:55px; border-radius:50%; filter:blur(24px);
      background:var(--tc-accent,#1ed760); opacity:.26; pointer-events:none; }
    #triple-canvas-view .tc-lyrics { box-shadow:0 12px 55px color-mix(in srgb,var(--tc-accent,#1ed760) 20%,transparent);
      background:radial-gradient(ellipse at center,#ffffff1c 0%,#ffffff0d 62%,transparent 100%); }
    #triple-canvas-view.tc-lyrics-layout .tc-lyrics { mask-image:linear-gradient(to bottom,transparent 0%,#000 18%,#000 82%,transparent 100%);
      -webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 18%,#000 82%,transparent 100%); }
    #triple-canvas-view .tc-equalizer i { background:linear-gradient(180deg,#ffffffbd,var(--tc-accent,#1ed760) 48%,
      color-mix(in srgb,var(--tc-accent,#1ed760) 58%,#111)); }
    #triple-canvas-view .tc-rule, #triple-canvas-view .tc-ticker-separator { background:var(--tc-accent,#1ed760); }
    #triple-canvas-view .tc-equalizer::before { background:linear-gradient(90deg,transparent,var(--tc-accent,#1ed760)); }
    #triple-canvas-view .tc-equalizer::after { background:linear-gradient(90deg,var(--tc-accent,#1ed760),transparent); }
    #triple-canvas-view .tc-badge .tc-settings-panel { border:1px solid color-mix(in srgb,var(--tc-accent,#1ed760) 28%,transparent); }
    #triple-canvas-view .tc-badge .tc-settings-panel button[aria-pressed=true] {
      background:color-mix(in srgb,var(--tc-accent,#1ed760) 20%,transparent); color:var(--tc-accent,#1ed760); }
    #triple-canvas-view .tc-play:hover { background:var(--tc-accent,#1ed760); }
    #triple-canvas-view input[type=range] { background:linear-gradient(to right,var(--tc-accent,#1ed760) var(--fill),#ffffff36 var(--fill)); }
    #triple-canvas-view ::-webkit-scrollbar-thumb { background:var(--tc-accent,#1ed760); border-radius:8px; }
    #triple-canvas-view .tc-particle { background:var(--tc-accent,#1ed760); }
    #triple-canvas-view.tc-ticker-on .tc-rail { width:76px; }
    #triple-canvas-view .tc-ticker-text { line-height:1.45; padding:0 6px; overflow:visible; flex:none; }
    #triple-canvas-view .tc-ticker-group { width:100%; overflow:visible; }
    #triple-canvas-view .tc-ticker-track { overflow:visible; }
    #triple-canvas-view .tc-overlay-glow { filter:blur(24px); opacity:.65; transform:translate(-50%,-50%) scale(1.15); }
    #triple-canvas-view.tc-has-canvas .tc-big-line { font-size:clamp(42px,8vh,112px); }
    @media(max-width:740px) {
      #triple-canvas-view .tc-rail, #triple-canvas-view.tc-ticker-on .tc-rail { width:38px; }
      #triple-canvas-view .tc-ticker-text { font-size:clamp(16px,3.2vh,24px); }
      #triple-canvas-view .tc-dock { width:calc(100% - 76px); padding:12px; bottom:12px; }
      #triple-canvas-view .tc-track-text, #triple-canvas-view .tc-cover { display:none; }
      #triple-canvas-view .tc-row { gap:3px; }
      #triple-canvas-view .tc-controls, #triple-canvas-view .tc-tools { gap:0; }
      #triple-canvas-view .tc-row { display:flex; flex-wrap:wrap; justify-content:center; }
      #triple-canvas-view .tc-lyrics { bottom:160px; }
      #triple-canvas-view.tc-lyrics-layout .tc-lyrics,
      #triple-canvas-view.tc-overlay-on.tc-has-canvas.tc-lyrics-layout:not(.tc-big-lyrics) .tc-lyrics { top:auto; bottom:165px; left:50%; right:auto;
        transform:translateX(-50%); width:calc(100% - 90px); max-height:30vh; }
      #triple-canvas-view.tc-lyrics-layout .tc-lyrics::before, #triple-canvas-view.tc-lyrics-layout .tc-lyrics::after { height:12vh; }
      #triple-canvas-view.tc-lyrics-layout.tc-cover-mode .tc-album-stage,
      #triple-canvas-view.tc-lyrics-pending.tc-cover-mode .tc-album-stage { left:50%; top:28%; }
      #triple-canvas-view.tc-has-canvas.tc-overlay-on.tc-lyrics-layout:not(.tc-cover-mode) .tc-overlay-cover { left:50%; top:28%; }
    }
    @media(prefers-reduced-motion:reduce) {
      #triple-canvas-view *, #triple-canvas-view *::before, #triple-canvas-view *::after { animation:none !important; transition:none !important; }
    }
  `;
  document.head.append(style);
  const make = (tag, cls, parent) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (parent) parent.append(el);
    return el;
  };
  const root = make('section');
  root.id = 'triple-canvas-view';
  root.classList.add('tc-cover-mode');
  root.hidden = true;
  root.tabIndex = -1;
  root.style.outline = 'none';
  root.setAttribute('aria-label', 'Triple Canvas Fullscreen');
  const pictures = make('div','tc-picture',root);
  const artistBg = make('img','tc-artist-bg',pictures); artistBg.alt = '';
  const failedArtistImages=new Set();
  artistBg.addEventListener('error',() => {
    const art=readTrack().art, failed=artistBg.getAttribute('src');
    if (failed && failed!==art) failedArtistImages.add(failed);
    if (art && failed!==art) artistBg.src=art;
  });
  const shade = make('div','tc-shade',pictures);
  const artistIntro=make('div','tc-artist-intro',pictures);
  const albumStage = make('div','tc-album-stage',pictures);
  const albumGlow=make('img','tc-album-glow',albumStage); albumGlow.alt='';
  const albumArt = make('img','tc-album-art',albumStage); albumArt.alt = '';
  const eq = make('div','tc-equalizer',albumStage);
  eq.setAttribute('aria-hidden','true');
  for (let i=0;i<31;i++) {
    const b=make('i','',eq);
    const distance=Math.abs(15-i)/15;
    b.style.setProperty('--bar-height',Math.round(13+(1-distance)*20+((i*7)%5))+'px');
    b.style.setProperty('--speed',(0.48+((i*7)%11)*0.055).toFixed(2)+'s');
    b.style.setProperty('--delay',(-((i*3)%9)*0.09).toFixed(2)+'s');
  }
  const screenCanvas = make('canvas','tc-screen',root);
  const overlayGlow=make('img','tc-overlay-cover tc-overlay-glow',root); overlayGlow.alt=''; overlayGlow.hidden=true;
  const overlayCover=make('img','tc-overlay-cover',root); overlayCover.alt=''; overlayCover.hidden=true;
  screenCanvas.width = 854;
  screenCanvas.height = 480;
  screenCanvas.hidden = true;
  const ctx = screenCanvas.getContext('2d',{alpha:false});
  const chargeWave=make('div','tc-charge-wave',root);
  chargeWave.setAttribute('aria-hidden','true');
  for (let i=0;i<5;i++) {
    const blob=make('i','tc-charge-blob',chargeWave);
    blob.style.left=(-14+i*22)+'%'; blob.style.width='64%';
  }
  const frame = document.createElement('canvas');
  frame.width = 190;
  frame.height = 320;
  const frameCtx = frame.getContext('2d',{alpha:false});
  const video = make('video','',root);
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'none';
  make('div','tc-seams',root);
  function rail(side) {
    const outer = make('div','tc-rail tc-' + side,root);
    const content = make('div','tc-rail-content',outer);
    const main = make('span','tc-rail-main',content);
    make('span','tc-rule',content);
    const sub = make('span','tc-rail-sub',content);
    const ticker=make('div','tc-ticker',outer);
    ticker.setAttribute('aria-hidden','true');
    const tickerTrack=make('div','tc-ticker-track',ticker);
    const groups=Array.from({length:2},()=>make('div','tc-ticker-group',tickerTrack));
    return {content,main,sub,groups};
  }
  const left = rail('left'), right = rail('right');
  const bigStage=make('div','tc-big-stage',root); bigStage.hidden=true;
  const bigLine=make('div','tc-big-line',bigStage);
  const particles=make('div','tc-particle-field',bigStage);
  particles.setAttribute('aria-hidden','true');
  for (let i=0;i<14;i++) {
    const p=make('i','tc-particle',particles);
    p.style.setProperty('--x',((i*37)%100)+'%');
    p.style.setProperty('--y',((i*23)%100)+'%');
    p.style.setProperty('--duration',(12+(i*7)%13)+'s');
    p.style.setProperty('--delay',(-i*1.7)+'s');
  }
  const lyricsPanel=make('section','tc-lyrics',root);
  lyricsPanel.hidden=true;
  lyricsPanel.setAttribute('aria-label','Lyrics');
  lyricsPanel.tabIndex=0;
  lyricsPanel.addEventListener('keydown',e => {
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.key)) e.stopPropagation();
  });
  const ui = make('div','tc-ui',root);
  const badge = make('div','tc-badge',ui);
  const settings=make('div','tc-settings tc-settings-panel',badge);
  make('span','tc-dot',badge);
  make('span','',badge).textContent = 'TRIPLE CANVAS · NOW PLAYING';
  const icons = {
    settings:'M3 6h12v2H3z M17 4h3v6h-3z M3 16h3v4H3z M8 17h13v2H8z',
    previous:'M6 4h3v16H6z M20 4v16L9 12z',
    next:'M15 4h3v16h-3z M4 4l11 8L4 20z',
    play:'M8 4v16l13-8z', pause:'M6 4h4v16H6z M14 4h4v16h-4z',
    heart:'M12 21s-8.8-5.5-10.4-11C.1 4.7 6.7 1.4 12 7c5.3-5.6 11.9-2.3 10.4 3C20.8 15.5 12 21 12 21z',
    shuffle:'M10.6 8.5 5.2 3H2v3h2l4.6 4.6z M14 3l3.5 3.5L4 20H2v-3h1L15.4 6.5 12 3z M14 14l-2 2 4.5 4.5L13 24h9v-9l-3.5 3.5z',
    repeat:'M7 5h10V2l5 5-5 5V8H7a4 4 0 0 0-4 4v1H0v-1a7 7 0 0 1 7-7z M17 19H7v3l-5-5 5-5v4h10a4 4 0 0 0 4-4v-1h3v1a7 7 0 0 1-7 7z',
    close:'M6 4 12 10l6-6 2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6-6-6z',
    volume:'M3 9h4l5-4v14l-5-4H3z M15 8a6 6 0 0 1 0 8v-2a4 4 0 0 0 0-4z',
    muted:'M3 9h4l5-4v14l-5-4H3z M16 9l2 2 2-2 1 1-2 2 2 2-1 1-2-2-2 2-1-1 2-2-2-2z',
    hd:'M2 5h20v14H2z M4 7v10h16V7z M6 10h2v2h2v-2h2v5h-2v-2H8v2H6z M14 10h3a2 2 0 0 1 0 4h-1v1h-2z',
    cover:'M3 3h18v18H3z M5 5v14h14V5z M7 16l4-5 3 3 2-3 3 5z',
    lyrics:'M4 5h16v12H9l-5 4z M7 8v2h10V8z M7 12v2h7v-2z'
  };
  function icon(button, name) {
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="' + icons[name] + '"/></svg>';
  }
  function button(parent, name, title, action, cls='') {
    const b = make('button',cls,parent);
    b.type = 'button';
    b.title = title;
    b.setAttribute('aria-label',title);
    icon(b,name);
    b.addEventListener('click',action);
    return b;
  }
  const settingsToggle=button(badge,'settings','Open settings',() => {
    root.classList.toggle('tc-settings-open',!root.classList.contains('tc-settings-open'));
    settingsToggle.setAttribute('aria-expanded',String(root.classList.contains('tc-settings-open')));
  });
  settingsToggle.setAttribute('aria-expanded','false');
  const closeButton = button(ui,'close','Close fullscreen',close,'tc-close');
  const dock = make('div','tc-dock',ui);
  const progress = make('div','tc-progress',dock);
  const elapsed = make('span','tc-time',progress);
  const seek = make('input','',progress);
  seek.type = 'range'; seek.min = '0'; seek.max = '1000'; seek.value = '0';
  seek.setAttribute('aria-label','Playback position');
  const total = make('span','tc-time',progress);
  const row = make('div','tc-row',dock);
  const track = make('div','tc-track',row);
  const cover = make('img','tc-cover',track); cover.alt = '';
  const trackText = make('div','tc-track-text',track);
  const title = make('div','tc-title',trackText);
  const artist = make('div','tc-artist',trackText);
  const controls = make('div','tc-controls',row);
  const previous = button(controls,'previous','Previous track',() => Spicetify.Player.back());
  const play = button(controls,'play','Play or pause',() => Spicetify.Player.togglePlay(),'tc-play');
  const nextButton = button(controls,'next','Next track',() => Spicetify.Player.next());
  const volumeRow=make('div','tc-volume',controls);
  let previousVolume=.5, volumeDragging=false;
  const volumeButton=button(volumeRow,'volume','Mute',() => {
    const current=safely(() => Spicetify.Player.getVolume(),0) || 0;
    if (current>0) previousVolume=current;
    const level=current>0 ? 0 : previousVolume;
    Spicetify.Player.setVolume(level);
    updateVolume(level);
    setTimeout(() => updateVolume(),150);
  });
  const volume=make('input','',volumeRow);
  volume.type='range'; volume.min='0'; volume.max='100'; volume.value='100';
  volume.setAttribute('aria-label','Volume');
  const volumeLabel=make('output','',volumeRow);
  const tools = make('div','tc-tools',row);
  const shuffle = button(tools,'shuffle','Shuffle',() => { Spicetify.Player.toggleShuffle(); setTimeout(updateButtons,150); });
  const repeat = button(tools,'repeat','Repeat',() => { Spicetify.Player.toggleRepeat(); setTimeout(updateButtons,150); });
  const heart = button(tools,'heart','Save track',() => { Spicetify.Player.toggleHeart(); setTimeout(updateButtons,150); });
  const lyricsButton=button(tools,'lyrics','Toggle lyrics',() => setLyrics(!lyricsOn));
  lyricsButton.hidden=true;
  // Spotify may apply a volume change late, so callers can pass the level they just set.
  function updateVolume(known) {
    if (known===undefined && volumeDragging) return;
    const level=known===undefined ? safely(() => Spicetify.Player.getVolume(),null) : known;
    if (typeof level!=='number' || !Number.isFinite(level)) return;
    if (known===undefined && level>0) previousVolume=level;
    const percent=Math.round(Math.max(0,Math.min(1,level))*100);
    volume.value=String(percent);
    volume.style.setProperty('--fill',percent + '%');
    volumeLabel.textContent=percent + '%';
    icon(volumeButton,percent ? 'volume' : 'muted');
    volumeButton.title=percent ? 'Mute' : 'Unmute';
    volumeButton.setAttribute('aria-label',volumeButton.title);
  }
  volume.addEventListener('input',() => {
    const level=Number(volume.value)/100;
    volumeDragging=true;
    Spicetify.Player.setVolume(level);
    updateVolume(level);
  });
  const releaseVolume=() => setTimeout(() => {
    if (!volumeDragging) return;
    volumeDragging=false; updateVolume();
  },150);
  volume.addEventListener('change',() => {
    const level=Number(volume.value)/100;
    if (level>0) previousVolume=level;
    releaseVolume();
  });
  let highQuality=false;
  const hdButton=button(tools,'hd','Toggle HD rendering',() => {
    highQuality=!highQuality;
    preference('hd',highQuality);
    hdButton.setAttribute('aria-pressed',String(highQuality));
    lastMediaTime=-1;
    if (active && playingNow()) syncPlay();
  });
  hdButton.setAttribute('aria-pressed',String(highQuality));
  let coverPolicy='auto', coverTrack='', overlayOn=false, currentIdentity='';
  function setCoverPolicy(mode) {
    coverPolicy=mode;
    preference('cover-all',mode==='all');
    coverTrack=mode==='current' ? currentIdentity : '';
    for (const [value,b] of coverOptions) b.setAttribute('aria-pressed',String(value===mode));
    refreshCoverPolicy();
  }
  const coverOptions=[];
  const displayGroup=make('div','tc-setting-group',settings);
  make('strong','tc-group-title',displayGroup).textContent='Display';
  for (const [value,label] of [['auto','Prefer Canvas'],['current','Current track artwork'],['all','Artwork for all tracks']]) {
    const b=button(displayGroup,'cover',label,() => setCoverPolicy(value));
    b.innerHTML='';
    make('span','tc-setting-label',b).textContent=label;
    b.setAttribute('aria-pressed','false');
    coverOptions.push([value,b]);
  }
  const bigButton=button(settings,'lyrics','Big Lyrics',() => {
    bigLyrics=!bigLyrics;
    bigLyricsWanted=bigLyrics;
    preference('big',bigLyrics);
    if (bigLyrics && !lyricsOn) setLyrics(true);
    root.classList.toggle('tc-big-lyrics',bigLyrics);
    bigStage.hidden=!bigLyrics || lyricIndex<0;
    if (bigLyrics && lyricIndex>=0) renderBigLine(lyricLines[lyricIndex]?.el.textContent || '');
    bigButton.setAttribute('aria-pressed',String(bigLyrics));
    if (!bigLyrics) scrollToLyric();
  });
  bigButton.hidden=true;
  const overlayButton=button(settings,'cover','Artwork overlay',() => {
    overlayOn=!overlayOn; preference('overlay-cover',overlayOn); refreshCoverPolicy();
  });
  overlayButton.title='Artwork overlay';
  function settingGroup(name,controls) {
    const group=make('div','tc-setting-group',settings);
    make('strong','tc-group-title',group).textContent=name;
    for (const [control,label] of controls) {
      group.append(control);
      control.innerHTML='';
      control.classList.add('tc-switch');
      make('span','tc-setting-label',control).textContent=label;
    }
  }
  settingGroup('Canvas',[[hdButton,'HD'],[overlayButton,'Artwork overlay']]);
  settingGroup('Text',[[lyricsButton,'Lyrics'],[bigButton,'Big Lyrics']]);
  const statusGroup=make('div','tc-setting-group',settings);
  make('strong','tc-group-title',statusGroup).textContent='Playback';
  const canvasStatus=make('small','tc-canvas-status',statusGroup);
  canvasStatus.setAttribute('role','status');
  document.body.append(root);
  let manual = false, dismissed = false, active = false;
  let source = '', nativeVideo = null, frameTimer = 0, idleTimer = 0, lastMediaTime = -1;
  let canvasTrackUri='', canvasTrackUrl='', retryAt=0, failedCanvasUrl='', canvasFailure=0;
  let lastFrameAt=0, lastRecoveryAt=0, playbackIssue='', nativeStallResetUri='', waitingCanvasSince=0, canvasNudges=0, trackIntroUntil=0;
  let canvasIntroIdentity='', canvasEnterTimer=0;
  let introIdentity='', introTimers=[];
  let lastProgressInput=null, lastProgressTime=-1, nativeBindingSrc='', nativeBindingUri='', nativeBindingFileId='';
  let previousNative=null, closedNative=null;
  let canvasAttempts=0, failedRetryAt=0, errorResetUri='';
  let recoveryTimers=[], nativeResetUri='', canvasRestorePending=false;
  let pendingUntil=0, wasFullscreen=!!document.fullscreenElement, pendingSeek=null;
  let frameRaf=false;
  let trackVersion = 0, seeking = false, monitor = 0, lastSignature = '';
  let lastPlaying=null, lastPointer=null, tickerText='';
  let lyricsOn=false, bigLyrics=false, bigLyricsWanted=false, lyricUri='', lyricVersion=0, lyricLines=[], lyricSynced=false, lyricIndex=-2;
  const lyricCache=new Map();
  let probedUri=null;
  const preference=(key,value) => {
    try {
      if (value === undefined) return window.localStorage.getItem('triple-canvas:' + key);
      window.localStorage.setItem('triple-canvas:' + key,String(value));
    } catch (_) {}
    return null;
  };
  root.classList.add('tc-ticker-on');
  function clearTrackIntro() {
    introTimers.forEach(clearTimeout); introTimers=[]; trackIntroUntil=0;
    root.classList.remove('tc-track-intro','tc-intro-artist','tc-intro-cover','tc-rail-glow','tc-ticker-surge','tc-charge-active',
      'tc-lyrics-pending','tc-canvas-entering');
    clearTimeout(canvasEnterTimer); canvasEnterTimer=0;
  }
  function randomizeChargeWaves() {
    const between=(min,max) => min+Math.random()*(max-min);
    Array.from(chargeWave.children || []).forEach((blob,index) => {
      blob.style.left=between(-22,78).toFixed(1)+'%';
      blob.style.width=between(52,86).toFixed(1)+'vw';
      blob.style.setProperty('--wave-height',between(54,88).toFixed(1)+'vh');
      blob.style.setProperty('--wave-bottom','-'+between(42,68).toFixed(1)+'vh');
      blob.style.setProperty('--wave-delay',(index*.72+between(0,.5)).toFixed(2)+'s');
      blob.style.setProperty('--wave-duration',between(9.5,12.5).toFixed(2)+'s');
      blob.style.setProperty('--wave-rise','-'+between(140,190).toFixed(1)+'vh');
      blob.style.setProperty('--wave-drift',between(-18,18).toFixed(1)+'vw');
      blob.style.setProperty('--wave-opacity',between(.22,.34).toFixed(2));
      blob.style.setProperty('--wave-dim-opacity',between(.15,.23).toFixed(2));
    });
  }
  function startTrackIntro(meta,identity) {
    clearTrackIntro();
    canvasIntroIdentity='';
    randomizeChargeWaves();
    introIdentity=identity; trackIntroUntil=Date.now()+7000;
    artistIntro.textContent=meta.artist_name || 'Now playing';
    root.classList.add('tc-track-intro','tc-intro-artist','tc-rail-glow','tc-ticker-surge','tc-charge-active');
    if (lyricsOn && lyricUri!==meta.uri) root.classList.add('tc-lyrics-pending');
    videoMode(false);
    introTimers.push(setTimeout(() => {
      if (!active || currentIdentity!==identity) return;
      root.classList.remove('tc-intro-artist','tc-ticker-surge');
      root.classList.add('tc-intro-cover');
    },4500));
    introTimers.push(setTimeout(() => root.classList.remove('tc-rail-glow'),2600));
    introTimers.push(setTimeout(() => root.classList.remove('tc-charge-active'),17000));
    introTimers.push(setTimeout(() => root.classList.remove('tc-ticker-surge'),4000));
    introTimers.push(setTimeout(() => {
      if (!active || currentIdentity!==identity) return;
      root.classList.remove('tc-track-intro','tc-intro-artist','tc-intro-cover');
      trackIntroUntil=0;
    },7000));
  }
  let currentGenre='';
  function renderTickers(name,artistName) {
    const meta=readTrack();
    const leftTexts=[name,artistName].filter(Boolean);
    if (!leftTexts.length) leftTexts.push('Triple Canvas');
    leftTexts[0]=leftTexts[0].slice(0,100);
    const rightTexts=[meta.album_title || 'Spotify',currentGenre].filter(Boolean);
    const key=[...leftTexts,...rightTexts].join('|');
    if (key===tickerText) return;
    tickerText=key;
    for (const rail of [left,right]) for (const group of rail.groups) {
      group.replaceChildren();
      const labels=rail===left ? leftTexts : rightTexts;
      const length=labels.reduce((n,t)=>n+t.length,0);
      const count=Math.max(2,Math.ceil((window.innerHeight || 900)/(Math.max(1,length)*10+labels.length*30))+1);
      for (let i=0;i<count;i++) for (const [index,label] of labels.entries()) {
        const text=make('span','tc-ticker-text',group);
        if (rail===left && artistName && index===(name ? 1 : 0)) text.classList.add('tc-ticker-artist');
        text.textContent=label;
        make('span','tc-ticker-separator',group);
      }
    }
  }
  const artists = new Map(), failedArtists = new Set();
  let resolvedArtistImage='', resolvedArtistImageWidth=0;
  function safely(fn, fallback) {
    try { return fn(); } catch (_) { return fallback; }
  }
  function guarded(fn) {
    return (...args) => {
      try { return fn(...args); }
      catch (error) { console.warn('[Triple Canvas]', error); }
    };
  }
  const playingNow = () => safely(() => Spicetify.Player.isPlaying(), false);
  function imageUrl(value) {
    if (typeof value !== 'string' || !value) return '';
    const id=value.match(/^spotify:image:([a-z0-9]+)$/i) || value.match(/^\/image\/([a-z0-9]+)$/i);
    if (id) return 'https://i.scdn.co/image/' + id[1];
    if (/^\/\//.test(value)) return 'https:' + value;
    return /^https?:\/\//i.test(value) ? value : '';
  }
  function readTrack() {
    const state=safely(() => Spicetify.Player.data?.item ? Spicetify.Player.data : Spicetify.Player.origin?._state, null);
    const item=state?.item || {};
    const m=item.metadata || {};
    const widget=document.querySelector('[data-testid="now-playing-widget-v2"], [data-testid="desktop-npb-now-playing-widget"]');
    const domText=selector => safely(() => widget?.querySelector(selector)?.textContent?.trim() || '', '');
    const domCover=safely(() => widget?.querySelector('img[data-testid="cover-art-image"], [data-testid="cover-art-image"] img, [data-testid="cover-art-container"] img')?.src || '', '');
    const artist=Array.isArray(item.artists) ? item.artists.map(a=>a?.name).filter(Boolean).join(', ') : '';
    const images=item.album?.images || item.images || [];
    return {
      ...m,
      title:m.title || item.name || domText('[data-testid="context-item-info-title"]'),
      artist_name:m.artist_name || artist || domText('[data-testid="context-item-info-artist"]'),
      artist_uri:m.artist_uri || item.artists?.[0]?.uri || m['canvas.artist.uri'] || '',
      album_title:m.album_title || item.album?.name || '',
      art:imageUrl(m.image_xlarge_url) || imageUrl(m.image_large_url) || imageUrl(m.image_url) ||
        imageUrl(images[0]?.url) || imageUrl(domCover),
      artistImage:imageUrl(m['canvas.artist.avatar']),
      uri:item.uri || m.entity_uri || ''
    };
  }
  const sourceOf = v => v.currentSrc || v.src || '';
  function nativeCanvas(meta) {
    // A bound video keeps its binding through a short rebuffer.
    const ready=v => v.readyState>=2 || (v===nativeVideo && v.readyState>=1 &&
      sourceOf(v)===nativeBindingSrc && Date.now()-lastFrameAt<5000);
    // After a skip the old video may still be mounted. Ignore it unless this track uses the same Canvas.
    const stale=v => !!previousNative && v===previousNative.video && sourceOf(v)===previousNative.src &&
      previousNative.uri!==meta.uri && !(previousNative.fileId && previousNative.fileId===meta['canvas.fileId']);
    const videos=[...document.querySelectorAll('video')].filter(v =>
      v!==video && !root.contains(v) && ready(v) && v.videoWidth && !v.error && !stale(v)
    );
    const marked=videos.find(v =>
      !!v.closest('[data-testid*="canvas" i], [class*="canvas" i]') ||
      (!!meta['canvas.url'] && (v.currentSrc===meta['canvas.url'] || v.src===meta['canvas.url']))
    );
    if (marked) return marked;
    // Some Spotify builds mount the Canvas video without a Canvas-labelled wrapper.
    // Only use the unlabelled fallback when Spotify reports a Canvas and it is unambiguous.
    if (meta['canvas.fileId'] && videos.length===1) return videos[0];
    if (meta['canvas.fileId'] && nativeVideo && videos.includes(nativeVideo)) return nativeVideo;
    return null;
  }
  const fullscreen = () => !!document.fullscreenElement ||
    (window.outerWidth >= screen.width-2 && window.outerHeight >= screen.height-2);
  function scheduleIdle() {
    clearTimeout(idleTimer);
    if (active && playingNow()) idleTimer=setTimeout(() => {
      const focused=document.activeElement;
      if (seeking || (focused && ui.contains(focused) && focused.matches(':focus-visible'))) {
        scheduleIdle();
        return;
      }
      root.classList.add('tc-idle');
    },4000);
  }
  function showUI() {
    root.classList.remove('tc-idle');
    scheduleIdle();
  }
  function onPointerMove(event) {
    if (!active || !event.isTrusted) return;
    const point=[event.screenX,event.screenY];
    const moved=lastPointer ? Math.abs(point[0]-lastPointer[0])+Math.abs(point[1]-lastPointer[1]) >= 2 :
      !!(event.movementX || event.movementY);
    if (!lastPointer || moved) lastPointer=point;
    if (moved) showUI();
  }
  function updateButtons() {
    const playing = !!playingNow();
    icon(play,playing ? 'pause' : 'play');
    play.setAttribute('aria-label',playing ? 'Pause' : 'Play');
    shuffle.setAttribute('aria-pressed',String(!!safely(() => Spicetify.Player.getShuffle(), false)));
    const repeatMode=safely(() => Spicetify.Player.getRepeat(), 0), saved=safely(() => Spicetify.Player.getHeart(), false);
    repeat.setAttribute('aria-pressed',String(!!repeatMode));
    repeat.title = repeatMode === 2 ? 'Repeat track' : 'Repeat';
    repeat.setAttribute('aria-label',repeat.title);
    heart.setAttribute('aria-pressed',String(!!saved));
    heart.title = saved ? 'Remove from your library' : 'Save track';
    heart.setAttribute('aria-label',heart.title);
    lyricsButton.setAttribute('aria-pressed',String(lyricsOn));
  }
  function time(ms) {
    const s = Math.max(0,Math.floor((Number(ms)||0)/1000));
    return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
  }
  function updateProgress() {
    if (!active || seeking) return;
    const duration = safely(() => Spicetify.Player.getDuration(), 0) || 0, pos = safely(() => Spicetify.Player.getProgress(), 0) || 0;
    const fraction = duration ? Math.min(1,Math.max(0,pos/duration)) : 0;
    seek.value = String(Math.round(fraction*1000));
    seek.style.setProperty('--fill',fraction*100 + '%');
    elapsed.textContent = time(pos); total.textContent = time(duration);
    updateVolume();
    updateLyricPosition(pos);
  }
  function lyricMessage(message) {
    if (/No lyrics available|could not be loaded/i.test(message)) {
      lyricsPanel.hidden=true; root.classList.remove('tc-lyrics-layout'); return;
    }
    lyricsPanel.replaceChildren();
    make('div','tc-lyrics-credit',lyricsPanel).textContent='LYRICS · SPOTIFY';
    make('div','tc-lyrics-message',lyricsPanel).textContent=message;
  }
  function renderBigLine(text) {
    bigLine.replaceChildren();
    const line=make('span','tc-big-words',bigLine);
    line.textContent=text;
    line.style.setProperty('--line-animation',['tc-word-rise','tc-word-focus','tc-word-wave'][Math.abs(lyricIndex)%3] || 'tc-word-rise');
  }
  function scrollToLyric() {
    const el=lyricLines[lyricIndex]?.el;
    if (!el) { lyricsPanel.scrollTop=0; return; }
    const top=lyricsPanel.scrollTop+el.getBoundingClientRect().top-lyricsPanel.getBoundingClientRect().top;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    lyricsPanel.scrollTo({top:Math.max(0,top-lyricsPanel.clientHeight/2+el.offsetHeight/2),behavior:reduced?'instant':'smooth'});
  }
  function updateLyricPosition(position) {
    if (!lyricsOn || !lyricSynced || !lyricLines.length) return;
    let lo=0, hi=lyricLines.length-1, found=-1;
    while (lo<=hi) {
      const mid=(lo+hi)>>1;
      if (lyricLines[mid].time<=position) { found=mid; lo=mid+1; } else hi=mid-1;
    }
    if (found===lyricIndex) return;
    if (lyricIndex>=0) lyricLines[lyricIndex]?.el.classList.remove('tc-current');
    lyricIndex=found;
    if (found<0) {
      if (bigLyrics) bigStage.hidden=true;
      scrollToLyric();
      return;
    }
    const el=lyricLines[found].el;
    el.classList.add('tc-current');
    if (bigLyrics) { bigStage.hidden=false; renderBigLine(el.textContent); }
    scrollToLyric();
  }
  function fetchLyrics(uri) {
    const match=/^spotify:track:([A-Za-z0-9]+)$/.exec(uri || '');
    if (!match) return Promise.resolve(null);
    if (!lyricCache.has(uri)) {
      if (lyricCache.size>=20) lyricCache.delete(lyricCache.keys().next().value);
      const request=Promise.resolve().then(() => Spicetify.CosmosAsync.get(
        'https://spclient.wg.spotify.com/color-lyrics/v2/track/' + match[1] + '?format=json&vocalRemoval=false&market=from_token'
      )).catch(() => { lyricCache.delete(uri); return null; });
      lyricCache.set(uri,request);
    }
    return lyricCache.get(uri);
  }
  async function probeLyrics(uri) {
    probedUri=uri;
    bigButton.hidden=true; lyricsButton.hidden=true;
    const result=await fetchLyrics(uri);
    // Finish even when the view was closed meanwhile; only a newer probe makes this one obsolete.
    if (probedUri!==uri) return;
    const data=result?.lyrics;
    const available=Array.isArray(data?.lines) && data.lines.some(l=>typeof l.words==='string' && l.words.trim());
    lyricsButton.hidden=!available;
    bigButton.hidden=!(available && (data.syncType==='LINE_SYNCED' || data.syncType==='SYLLABLE_SYNCED'));
    if (!available) { lyricsPanel.hidden=true; bigStage.hidden=true; root.classList.remove('tc-lyrics-layout','tc-big-lyrics','tc-lyrics-pending'); }
    if (bigButton.hidden && bigLyrics) { bigLyrics=false; bigStage.hidden=true; root.classList.remove('tc-big-lyrics'); bigButton.setAttribute('aria-pressed','false'); }
  }
  async function loadLyrics(uri) {
    if (!lyricsOn || !active || (uri && uri===lyricUri)) return;
    lyricsPanel.hidden=false;
    lyricUri=uri;
    const version=++lyricVersion;
    lyricLines=[]; lyricIndex=-2; lyricSynced=false;
    if (bigLyrics) { bigStage.hidden=true; bigLine.replaceChildren(); }
    const match=/^spotify:track:([A-Za-z0-9]+)$/.exec(uri || '');
    if (!match) { root.classList.remove('tc-lyrics-pending'); lyricMessage('No lyrics available for this track.'); return; }
    lyricMessage('Loading lyrics…');
    try {
      const result=await fetchLyrics(uri);
      if (version!==lyricVersion || !lyricsOn) return;
      const data=result?.lyrics;
      if (!Array.isArray(data?.lines) || !data.lines.length) {
        root.classList.remove('tc-lyrics-pending');
        lyricMessage('No lyrics available for this track.'); return;
      }
      root.classList.add('tc-lyrics-layout'); root.classList.remove('tc-lyrics-pending');
      lyricSynced=data.syncType==='LINE_SYNCED' || data.syncType==='SYLLABLE_SYNCED';
      lyricsPanel.replaceChildren();
      make('div','tc-lyrics-credit',lyricsPanel).textContent=
        'LYRICS · ' + (typeof data.providerDisplayName==='string' ? data.providerDisplayName : 'SPOTIFY') +
        (lyricSynced?'':' · UNSYNCED');
      lyricLines=data.lines.filter(line=>typeof line.words==='string' && line.words.trim()).map(line=>{
        const el=make('div','tc-lyric-line',lyricsPanel);
        el.textContent=line.words;
        return {time:Number(line.startTimeMs)||0,el};
      });
      if (!lyricLines.length) { root.classList.remove('tc-lyrics-pending'); lyricMessage('No lyrics available for this track.'); return; }
      if (typeof data.copyright==='string' && data.copyright) {
        make('div','tc-lyrics-credit',lyricsPanel).textContent=data.copyright;
      }
      if (!bigLyrics && lyricSynced && bigLyricsWanted) {
        // Remembered Big Lyrics preference: re-arm big mode for the new track.
        bigLyrics=true;
        root.classList.add('tc-big-lyrics');
        bigStage.hidden=false;
        bigButton.setAttribute('aria-pressed','true');
      }
      if (!lyricSynced) lyricsPanel.scrollTop=0;
      updateLyricPosition(safely(()=>Spicetify.Player.getProgress(),0)||0);
    } catch (_) {
      root.classList.remove('tc-lyrics-pending');
      if (version===lyricVersion && lyricsOn) lyricMessage('Lyrics could not be loaded.');
    }
  }
  function setLyrics(on) {
    lyricsOn=!!on;
    if (!lyricsOn) {
      root.classList.remove('tc-lyrics-layout','tc-big-lyrics','tc-lyrics-pending');
      bigLyrics=false; bigStage.hidden=true; bigButton.setAttribute('aria-pressed','false');
    }
    lyricsPanel.hidden=!lyricsOn;
    lyricsButton.setAttribute('aria-pressed',String(lyricsOn));
    if (lyricsOn) {
      const uri=readTrack().uri;
      if (root.classList.contains('tc-track-intro') && lyricUri!==uri) root.classList.add('tc-lyrics-pending');
      // A failed request leaves no cache entry, so asking for lyrics again retries it.
      if (active && !lyricCache.has(uri)) probeLyrics(uri);
      loadLyrics(uri);
    }
    else { ++lyricVersion; lyricUri=''; lyricLines=[]; lyricIndex=-2; }
  }
  seek.addEventListener('input',() => {
    pendingSeek={identity:seeking && pendingSeek ? pendingSeek.identity : currentIdentity,value:Number(seek.value)};
    seeking = true;
    const f = Number(seek.value)/1000;
    seek.style.setProperty('--fill',f*100 + '%');
    elapsed.textContent = time(f*(Spicetify.Player.getDuration()||0));
    showUI();
  });
  seek.addEventListener('change',() => {
    const target=pendingSeek;
    pendingSeek=null; seeking=false;
    if (target && target.identity===currentIdentity) {
      Spicetify.Player.seek(Math.round(target.value/1000 * (safely(() => Spicetify.Player.getDuration(), 0)||0)));
      // Spotify reports the old position for a moment after a seek.
      setTimeout(updateProgress,200);
    } else updateProgress();
    showUI();
  });
  // Dragging a slider back to where it started fires no change event.
  // Change fires while mouseup is handled, so the cleanup has to wait for the next task.
  for (const type of ['mouseup','touchend','pointercancel']) window.addEventListener(type,() => {
    if (volumeDragging) releaseVolume();
    setTimeout(() => {
      if (!seeking) return;
      seeking=false; pendingSeek=null; updateProgress();
    },0);
  },true);
  seek.addEventListener('blur',() => { seeking = false; });
  function stopFrames() {
    if (frameRaf) cancelAnimationFrame(frameTimer); else clearTimeout(frameTimer);
    frameRaf=false; frameTimer = 0; lastMediaTime = -1;
  }
  function forcedCover() { return coverPolicy==='all' || (coverPolicy==='current' && !!coverTrack && coverTrack===currentIdentity); }
  function refreshCoverPolicy() {
    for (const [value,b] of coverOptions) b.setAttribute('aria-pressed',String(value===coverPolicy));
    overlayButton.setAttribute('aria-pressed',String(overlayOn));
    root.classList.toggle('tc-overlay-on',overlayOn);
    if (forcedCover()) videoMode(false);
    else if (active && playingNow()) syncPlay();
    else if (active && lastProgressInput && lastProgressInput===(nativeVideo || video)) videoMode(true);
    overlayCover.hidden=!(overlayOn && !screenCanvas.hidden && !!overlayCover.getAttribute('src'));
    overlayGlow.hidden=overlayCover.hidden;
  }
  function videoMode(on) {
    if (forcedCover()) on=false;
    // Cover intro: the first seconds of a track keep the artwork, Canvas fades in afterwards.
    if (on && trackIntroUntil && Date.now() < trackIntroUntil) on=false;
    root.classList.toggle('tc-has-canvas',on);
    overlayCover.hidden=!(overlayOn && on && !!overlayCover.getAttribute('src'));
    overlayGlow.hidden=overlayCover.hidden;
    if (!on) {
      clearTimeout(canvasEnterTimer); canvasEnterTimer=0;
      root.classList.remove('tc-canvas-entering');
    }
    if (screenCanvas.hidden===!on) return;
    if (on && screenCanvas.hidden && canvasIntroIdentity!==currentIdentity) {
      canvasIntroIdentity=currentIdentity;
      clearTimeout(canvasEnterTimer);
      root.classList.add('tc-canvas-entering');
      canvasEnterTimer=setTimeout(() => {
        root.classList.remove('tc-canvas-entering'); canvasEnterTimer=0;
      },1150);
    }
    screenCanvas.hidden=!on;
    // Keep artwork underneath the canvas so the first frame can fade in.
    pictures.hidden=false;
    root.classList.toggle('tc-cover-mode',!on);
  }
  function draw() {
    frameTimer = 0;
    const input = nativeVideo || video;
    if (input===nativeVideo) nativeBindingSrc=sourceOf(input) || nativeBindingSrc;
    if (!active || input.paused || input.ended) return;
    if (input.readyState >= 2 && input.videoWidth && input.videoHeight && ctx && frameCtx &&
        input.currentTime !== lastMediaTime) {
      const sw=input.videoWidth, sh=input.videoHeight, ratio=190/320;
      let cw=sw, ch=sh;
      if (sw/sh > ratio) cw=sh*ratio; else ch=sw/ratio;
      // Spotify burns a thin dark band into the canvas edges; trimming removes it from the seams.
      const trim=Math.max(1,Math.round(Math.min(cw,ch)*0.015));
      cw=Math.max(1,cw-2*trim); ch=Math.max(1,ch-2*trim);
      try {
        // In HD mode retain the source pixels in the cropped frame.
        const fw=highQuality ? Math.max(1,Math.round(cw)) : 190;
        const fh=highQuality ? Math.max(1,Math.round(ch)) : 320;
        if (frame.width!==fw || frame.height!==fh) { frame.width=fw; frame.height=fh; }
        if (highQuality) {
          const dpr=window.devicePixelRatio || 1;
          const w=Math.max(1,Math.round(window.innerWidth*dpr)), h=Math.max(1,Math.round(window.innerHeight*dpr));
          if (screenCanvas.width!==w || screenCanvas.height!==h) { screenCanvas.width=w; screenCanvas.height=h; }
          ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
        } else if (screenCanvas.width!==854 || screenCanvas.height!==480) {
          screenCanvas.width=854; screenCanvas.height=480;
        }
        // Capture once, then copy that exact frame to all three panels.
        frameCtx.drawImage(input,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,frame.width,frame.height);
        for (let i=0;i<3;i++) {
          const x=Math.round(i*screenCanvas.width/3), end=Math.round((i+1)*screenCanvas.width/3);
          ctx.drawImage(frame,x,0,end-x,screenCanvas.height);
        }
        lastMediaTime=input.currentTime;
        if (input!==lastProgressInput || input.currentTime!==lastProgressTime) {
          lastProgressInput=input; lastProgressTime=input.currentTime;
          lastFrameAt=Date.now(); playbackIssue=''; canvasFailure=0;
        }
        videoMode(Date.now()-lastFrameAt<=5000);
      } catch (_) {
        videoMode(false);
        retryAt=Date.now()+1500;
      }
    }
    frameRaf=highQuality;
    frameTimer=highQuality ? requestAnimationFrame(draw) : setTimeout(draw,50);
  }
  function syncPlay(recover=false) {
    const playing=!!playingNow();
    root.classList.toggle('tc-playing',playing);
    updateButtons(); updateVolume(); stopFrames();
    // No frames arrive during a pause, which is not a stall.
    if (playing && playing!==lastPlaying) lastFrameAt=Date.now();
    if (active && playing) {
      if (nativeVideo) {
        video.pause();
        if (!nativeVideo.paused && !nativeVideo.ended && recover!==true) draw();
        else {
          const input=nativeVideo;
          input.muted=true;
          if (input.ended) { try { input.currentTime=0; } catch (_) {} }
          Promise.resolve(input.play()).then(() => { if (active && playingNow() && nativeVideo===input && !frameTimer) draw(); })
            .catch(() => { if (active && playingNow() && nativeVideo===input) playbackIssue='Spotify video could not start'; });
        }
      }
      else if (source) {
        const requested=source;
        video.play().then(() => {
          if (active && playingNow() && !nativeVideo && source===requested && !frameTimer) draw();
        }).catch(() => {
          // Pausing or changing the source also rejects play(); that says nothing about the current track.
          if (!active || nativeVideo || source!==requested || !playingNow()) return;
          playbackIssue='Video could not start'; retryAt=Date.now()+1500;
        });
      }
    } else video.pause();
    if (playing!==lastPlaying) {
      lastPlaying=playing;
      if (active) {
        if (playing) scheduleIdle();
        else showUI();
      }
    }
  }
  function animateType() {
    for (const r of [left,right]) {
      r.content.classList.remove('tc-enter');
      void r.content.offsetWidth;
      r.content.classList.add('tc-enter');
    }
  }
  let accentVersion=0, accentArt=null;
  function updateAccent(url) {
    const version=++accentVersion;
    root.style.setProperty('--tc-accent','#1ed760');
    if (!url || typeof Image==='undefined') return;
    const image=new Image();
    image.crossOrigin='anonymous';
    image.onload=() => {
      if (version!==accentVersion) return;
      try {
        const sample=document.createElement('canvas'); sample.width=24; sample.height=24;
        const context=sample.getContext('2d'); context.drawImage(image,0,0,24,24);
        const pixels=context.getImageData(0,0,24,24).data;
        let r=0,g=0,b=0,n=0;
        for (let i=0;i<pixels.length;i+=4) {
          const max=Math.max(pixels[i],pixels[i+1],pixels[i+2]), min=Math.min(pixels[i],pixels[i+1],pixels[i+2]);
          if (max-min<24 || max<45) continue;
          r+=pixels[i]; g+=pixels[i+1]; b+=pixels[i+2]; n++;
        }
        if (n) {
          const boost=v=>Math.min(255,Math.round(v/n*1.25+24));
          root.style.setProperty('--tc-accent','rgb('+boost(r)+','+boost(g)+','+boost(b)+')');
        }
      } catch (_) {}
    };
    image.src=url;
  }
  function nativeArtistImage() {
    return nativeArtistImageInfo()?.url || '';
  }
  function nativeArtistImageInfo() {
    const host=document.fullscreenElement || document.body;
    if (!host?.querySelectorAll) return null;
    const artistName=(readTrack().artist_name || '').toLowerCase();
    const images=[...host.querySelectorAll('img')].filter(img => {
      if (root.contains(img) || !img.complete || img.naturalWidth<500) return false;
      const marker=[img.getAttribute('data-testid'),img.getAttribute('alt'),
        img.parentElement?.getAttribute('data-testid'),img.className].filter(Boolean).join(' ').toLowerCase();
      const rect=img.getBoundingClientRect();
      return /artist|künstler/.test(marker) && rect.width>0 && rect.height>0 && img.naturalWidth>=img.naturalHeight &&
        (!img.alt || /artist|künstler/.test(img.alt.toLowerCase()) || img.alt.toLowerCase()===artistName);
    });
    const within4k=images.filter(img=>img.naturalWidth<=4096 && img.naturalHeight<=4096);
    const candidates=within4k.length ? within4k : images;
    candidates.sort((a,b)=>within4k.length ?
      b.naturalWidth*b.naturalHeight-a.naturalWidth*a.naturalHeight :
      a.naturalWidth*a.naturalHeight-b.naturalWidth*b.naturalHeight);
    const best=candidates[0];
    return best ? {url:best.currentSrc || best.src || '',width:best.naturalWidth,height:best.naturalHeight} : null;
  }
  function bestArtistImage(sources) {
    const candidates=(Array.isArray(sources)?sources:[]).filter(s=>s?.url).map(s=>({
      url:imageUrl(s.url) || s.url, width:Number(s.width)||0, height:Number(s.height)||0
    }));
    const within4k=candidates.filter(s=>!s.width || !s.height || (s.width<=4096 && s.height<=4096));
    const pool=within4k.length ? within4k : candidates;
    pool.sort((a,b)=>within4k.length ? b.width*b.height-a.width*a.height : a.width*a.height-b.width*b.height);
    return pool[0] || null;
  }
  function applyArtistImage(fallback,fallbackWidth=0) {
    const native=safely(nativeArtistImageInfo,null);
    let url=native && native.width>=fallbackWidth ? native.url : fallback;
    if (failedArtistImages.has(url)) url=readTrack().art;
    if (url && artistBg.getAttribute('src')!==url) artistBg.src=url;
  }
  async function updateArtist(meta,version) {
    const direct = meta.genre || meta.genres;
    if (direct && typeof direct === 'string') {
      currentGenre=direct; right.sub.textContent=direct; renderTickers(meta.title,meta.artist_name);
    }
    const uri = meta.artist_uri || '';
    const match = /^spotify:artist:([A-Za-z0-9]+)$/.exec(uri);
    if (!match) return;
    try {
      if (!artists.has(uri)) {
        if (artists.size >= 40) artists.delete(artists.keys().next().value);
        const request=(async () => {
          let image=null, genre='', failed=false;
          try {
            const def=Spicetify.GraphQL?.Definitions?.queryArtistOverview;
            if (def) {
              const {data}=await Spicetify.GraphQL.Request(def,{
                uri, locale:Spicetify.Locale.getLocale(), includePrerelease:false
              });
              const artist=data?.artistUnion;
              if (!artist) failed=true;
              const headers=artist?.visuals?.headerImage?.sources || [];
              const avatars=artist?.visuals?.avatarImage?.sources || [];
              image=bestArtistImage(avatars) || bestArtistImage(headers);
              const list=artist?.profile?.genres || artist?.genres;
              if (Array.isArray(list)) genre=list.slice(0,2).map(g=>typeof g==='string'?g:g?.name).filter(Boolean).join(' / ');
            }
          } catch (_) { failed=true; }
          if ((!genre || !image) && Spicetify.CosmosAsync) {
            try {
              const a=await Spicetify.CosmosAsync.get('https://api.spotify.com/v1/artists/' + match[1]);
              if (!genre && Array.isArray(a.genres)) genre=a.genres.slice(0,2).join(' / ');
              if (!image) image=bestArtistImage(a.images);
            } catch (_) { failed=true; }
          }
          if (failed && (!image || !genre)) failedArtists.add(uri);
          return {image,genre};
        })();
        artists.set(uri,request);
      }
      const {image,genre}=await artists.get(uri);
      if (version !== trackVersion) return;
      resolvedArtistImage=image?.url || meta.artistImage || meta.art;
      resolvedArtistImageWidth=image?.width || 0;
      applyArtistImage(resolvedArtistImage,resolvedArtistImageWidth);
      if (genre && !direct) {
        currentGenre=genre; right.sub.textContent=genre; renderTickers(meta.title,meta.artist_name);
      }
    } catch (_) {}
  }
  let lastRenderedTrack='';
  function signature(meta) {
    const url=meta['canvas.url'] || (canvasTrackUri===meta.uri ? canvasTrackUrl : '');
    return [meta.uri,meta.title,meta.artist_name,meta.art,url,meta['canvas.fileId']].join('|');
  }
  function updateTrack() {
    const meta=readTrack();
    lastSignature=signature(meta);
    const identity=meta.uri || [meta.title,meta.artist_name].join('|');
    const changed=identity!==lastRenderedTrack;
    lastRenderedTrack=identity;
    currentIdentity=identity;
    if (coverTrack && coverTrack!==identity) {
      coverTrack=''; coverPolicy='auto';
      for (const [value,b] of coverOptions) b.setAttribute('aria-pressed',String(value==='auto'));
    }
    const version=++trackVersion;
    title.textContent=meta.title || 'Unknown track';
    artist.textContent=meta.artist_name || 'Unknown artist';
    left.main.textContent=title.textContent; left.sub.textContent=artist.textContent;
    if (changed) {
      const oldNative=nativeVideo || closedNative;
      closedNative=null;
      if (oldNative && nativeBindingSrc) previousNative={video:oldNative,src:nativeBindingSrc,uri:nativeBindingUri,fileId:nativeBindingFileId};
      waitingCanvasSince=0; canvasNudges=0; nativeResetUri=''; errorResetUri='';
      // Retry failed artist lookups and images once per track.
      failedArtists.forEach(uri => artists.delete(uri)); failedArtists.clear(); failedArtistImages.clear();
      lastProgressInput=null; lastProgressTime=-1;
      currentGenre=''; resolvedArtistImage=''; resolvedArtistImageWidth=0; canvasActivationAttempted=false;
      lastFrameAt=Date.now(); lastRecoveryAt=0; playbackIssue=''; nativeStallResetUri='';
      if (active) startTrackIntro(meta,identity);
      else { clearTrackIntro(); introIdentity=''; }
    }
    if (active && introIdentity!==identity) startTrackIntro(meta,identity);
    renderTickers(title.textContent,artist.textContent);
    right.main.textContent=meta.album_title || 'Spotify';
    right.sub.textContent=currentGenre || (meta.album_title ? 'Album' : 'Now playing');
    if (forcedCover()) videoMode(false);
    const art=meta.art;
    for (const img of [overlayCover,overlayGlow]) {
      if (art) img.src=art; else img.removeAttribute('src');
    }
    if (art!==accentArt) { accentArt=art; updateAccent(art); }
    for (const img of [albumArt,albumGlow,artistBg,cover]) {
      if (img===artistBg && !changed && resolvedArtistImage) {
        applyArtistImage(resolvedArtistImage,resolvedArtistImageWidth);
        continue;
      }
      const desired=img === artistBg ?
        [safely(nativeArtistImage,''),meta.artistImage].find(url => url && !failedArtistImages.has(url)) || art : art;
      if (desired && img.getAttribute('src') !== desired) img.src=desired;
      else if (!desired) img.removeAttribute('src');
    }
    if (canvasTrackUri!==meta.uri) { canvasTrackUri=meta.uri; canvasTrackUrl=''; failedCanvasUrl=''; canvasFailure=0; canvasAttempts=0; }
    const url=meta['canvas.url'] || '';
    const canvasEntity=meta['canvas.entityUri'];
    if (/^https?:/i.test(url) && (!canvasEntity || canvasEntity===meta.uri) && canvasTrackUrl!==url) {
      canvasTrackUrl=url; failedCanvasUrl=''; canvasFailure=0; canvasAttempts=0;
    }
    const candidate=nativeCanvas(meta);
    const nextSource=candidate || canvasTrackUrl===failedCanvasUrl ? '' : canvasTrackUrl;
    if (nextSource !== source || candidate !== nativeVideo) {
      stopFrames(); video.pause(); video.removeAttribute('src'); video.load();
      source=nextSource; nativeVideo=candidate; retryAt=0;
      nativeBindingSrc=candidate ? sourceOf(candidate) : '';
      lastProgressInput=null; lastProgressTime=-1;
      lastFrameAt=Date.now(); lastRecoveryAt=0; playbackIssue='';
      videoMode(false);
    }
    if (nativeVideo) { nativeBindingUri=meta.uri; nativeBindingFileId=meta['canvas.fileId'] || ''; }
    if (active) {
      if (source && !nativeVideo && !video.getAttribute('src')) video.src=source;
      updateArtist(meta,version);
      if (changed) animateType();
      if (changed) enableNativeCanvas();
      if (probedUri!==meta.uri) probeLyrics(meta.uri);
      loadLyrics(meta.uri);
      updateProgress(); syncPlay();
    }
  }
  let canvasActivationAttempted=false, lastCanvasActivation=0;
  // Spotify can leave a half-mounted Canvas stream behind after a fast Skip.
  // A full pointer sequence on the Canvas host wakes that stream up again.
  function canvasNudge() {
    try {
      // Clicking Spotify's own toggle could switch an enabled Canvas off.
      const hosts=[...document.querySelectorAll('[data-testid*="canvas" i]')]
        .filter(el => !root.contains(el) && !el.closest('[data-testid="canvas-toggle"],[aria-pressed]')).slice(0,4);
      for (const host of hosts) {
        for (const type of ['pointerdown','mousedown','pointerup','mouseup','click']) {
          const event=typeof PointerEvent==='function' ?
            new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:1,clientX:1,clientY:1,button:0}) :
            new Event(type,{bubbles:true,cancelable:true});
          host.dispatchEvent(event);
        }
      }
      Spicetify.Fullscreen?.setActive?.(true);
    } catch (_) {}
  }
  function enableNativeCanvas() {
    if (canvasActivationAttempted && Date.now()-lastCanvasActivation<5000) return;
    const toggle=[...document.querySelectorAll('button')].find(el => {
      if (root.contains(el) || el.disabled) return false;
      const label=(el.getAttribute('aria-label') || el.title || '').trim();
      return /^(enable canvas|show canvas|canvas aktivieren|canvas anzeigen)$/i.test(label) ||
        (el.getAttribute('data-testid')==='canvas-toggle' && el.getAttribute('aria-pressed')==='false');
    });
    if (toggle) {
      canvasActivationAttempted=true; lastCanvasActivation=Date.now(); canvasRestorePending=false;
      toggle.click();
    }
  }
  // Only the fullscreen element and its descendants are painted, so follow it when it changes.
  function attachRoot() {
    const el=document.fullscreenElement;
    const host=el && el!==document.documentElement && el.tagName!=='VIDEO' ? el : document.body;
    if (root.parentElement===host) return false;
    host.append(root);
    return true;
  }
  function reconcile() {
    const full=fullscreen();
    // Keep a close that happened while fullscreen was still being entered.
    if (!full && !(dismissed && Date.now()<pendingUntil)) dismissed=false;
    const on=(manual || full) && !dismissed;
    // Moving the node pauses its video, resets the lyrics scroll position and drops the focus.
    if (on && attachRoot() && active) { guarded(syncPlay)(); scrollToLyric(); root.focus?.({preventScroll:true}); }
    if (on === active) return;
    active=on; root.hidden=!on;
    if (on) {
      canvasActivationAttempted=false;
      lastPointer=null;
      lastFrameAt=Date.now(); playbackIssue=''; waitingCanvasSince=0; lastProgressInput=null;
      if (!lyricCache.has(probedUri)) probedUri=null;
      if (!lyricCache.has(lyricUri)) lyricUri='';
      // Recompute the current line: scrolling had no effect while the view was hidden.
      lyricLines[lyricIndex]?.el.classList.remove('tc-current'); lyricIndex=-2;
      root.focus?.({preventScroll:true});
      guarded(updateTrack)();
      enableNativeCanvas();
      showUI();
      clearInterval(monitor);
      monitor=setInterval(guarded(() => {
        const m=readTrack();
        if (!source && !nativeVideo) {
          enableNativeCanvas();
          if (!forcedCover() && playingNow() && (m['canvas.fileId'] || m['canvas.url'])) {
            if (!waitingCanvasSince) waitingCanvasSince=Date.now();
            else if (Date.now()-waitingCanvasSince>15000 && canvasNudges<3) {
              canvasNudges++; waitingCanvasSince=Date.now(); canvasNudge();
            }
          } else waitingCanvasSince=0;
        } else if (nativeVideo) waitingCanvasSince=0;
        const key=signature(m);
        applyArtistImage(resolvedArtistImage || m.artistImage || m.art,resolvedArtistImageWidth);
        const native=nativeCanvas(m);
        const now=Date.now();
        // A paused or hidden player delivers no frames; that is not a stall.
        if (!playingNow() || document.hidden) lastFrameAt=now;
        if (!forcedCover() && playingNow() && (nativeVideo || source) && now-lastFrameAt>5000) {
          videoMode(false);
          playbackIssue='Video stalled; retrying';
          if (now-lastRecoveryAt>3000) {
            lastRecoveryAt=now;
            if (source && video.error) video.load();
            syncPlay(true);
          }
          if (nativeVideo && now-lastFrameAt>12000 && nativeStallResetUri!==m.uri) {
            nativeStallResetUri=m.uri;
            refreshSpotifyCanvas(m.uri,true);
            canvasNudge();
          }
        }
        const error=video.error?.code || canvasFailure;
        const errorNames={1:'aborted',2:'network error',3:'decode error',4:'unsupported media'};
        const status=forcedCover() ? 'Artwork selected' : !playingNow() ? 'Playback paused' :
          playbackIssue ? playbackIssue : !screenCanvas.hidden ? 'Canvas playing' :
          error ? 'Media error '+error+' · '+(errorNames[error] || 'unknown') :
          nativeVideo || source ? 'Loading Canvas' :
          m['canvas.fileId'] || m['canvas.url'] ? 'Waiting for Spotify video' : 'No Canvas reported';
        canvasStatus.setAttribute('data-state',playbackIssue || (error && screenCanvas.hidden && !forcedCover()) ? 'warning' : 'normal');
        if (canvasStatus.textContent!==status) canvasStatus.textContent=status;
        if (source && !nativeVideo && playingNow() && !frameTimer && Date.now()>=retryAt && now-lastRecoveryAt>3000) {
          lastRecoveryAt=now;
          if (video.error) { video.load(); retryAt=Date.now()+3000; }
          syncPlay();
        }
        // Media error 4 can be temporary, so try the direct URL again a few times.
        const retryFailed=!!failedCanvasUrl && !source && !nativeVideo && !forcedCover() && playingNow() &&
          canvasAttempts<=3 && now>=failedRetryAt;
        if (retryFailed) failedCanvasUrl='';
        if (retryFailed || key !== lastSignature || native !== nativeVideo) {
          updateTrack();
        }
      }),1000);
    } else {
      clearTrackIntro(); introIdentity='';
      if (canvasRestorePending) {
        // Closed between both halves of a Canvas reset: put Spotify back on Canvas.
        canvasRestorePending=false;
        safely(() => spotifyButton(/^(show canvas|canvas anzeigen|canvas aktivieren)$/i)?.click());
      }
      seeking=false; pendingSeek=null;
      root.classList.remove('tc-settings-open'); settingsToggle.setAttribute('aria-expanded','false');
      recoveryTimers.forEach(clearTimeout); recoveryTimers=[];
      clearInterval(monitor); monitor=0; lastSignature='';
      stopFrames(); clearTimeout(idleTimer); video.pause(); video.removeAttribute('src'); video.load();
      closedNative=nativeVideo; nativeVideo=null; videoMode(false);
    }
  }
  async function open() {
    dismissed=false; manual=true;
    try {
      if (!document.fullscreenElement) {
        pendingUntil=Date.now()+2000;
        const nativeButton=document.querySelector('[data-testid="fullscreen-mode-button"]');
        if (nativeButton && !nativeButton.disabled) nativeButton.click();
        else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      }
    } catch (_) {}
    reconcile();
  }
  async function close() {
    manual=false; dismissed=true;
    if (document.fullscreenElement) {
      try {
        const nativeButton=document.querySelector('[data-testid="fullscreen-mode-button"]');
        if (nativeButton && !nativeButton.disabled) nativeButton.click();
        else await document.exitFullscreen();
      } catch (_) {}
    } else if (Date.now()<pendingUntil) setTimeout(reconcile,pendingUntil-Date.now());
    reconcile();
  }
  video.addEventListener('error',() => {
    if (!source || nativeVideo || !video.error) return;
    stopFrames(); videoMode(false); retryAt=Date.now()+1500;
    if (video.error.code===4) {
      failedCanvasUrl=source; canvasFailure=4;
      canvasAttempts++; failedRetryAt=Date.now()+canvasAttempts*4000;
      guarded(updateTrack)();
      // Without a Spotify video to fall back to, remount Spotify's Canvas once per track.
      const uri=readTrack().uri;
      if (!nativeVideo && errorResetUri!==uri) {
        errorResetUri=uri;
        guarded(refreshSpotifyCanvas)(uri,true);
      }
    }
  });
  video.addEventListener('playing',() => { if (active && !frameTimer) draw(); });
  video.addEventListener('loadeddata',() => { if (active && playingNow() && !frameTimer) syncPlay(); });
  video.addEventListener('stalled',() => { retryAt=Date.now()+1500; });
  video.addEventListener('ended',() => {
    if (active && source && playingNow()) { video.currentTime=0; syncPlay(); }
  });
  for (const event of ['loadeddata','playing','emptied']) {
    document.addEventListener(event,e => {
      // Spotify loads something new into the old element, so it no longer belongs to the previous track.
      // Reloading the unchanged source only counts if this track has a Canvas at all.
      if (previousNative && e.target===previousNative.video && event!=='playing') {
        const meta=readTrack();
        if (sourceOf(e.target)!==previousNative.src || meta['canvas.fileId'] || meta['canvas.url']) previousNative=null;
      }
      if (active && event==='playing' && e.target===nativeVideo && playingNow() && !frameTimer) draw();
      // Keep track of the video while closed too, so that it is known to be old after the next skip.
      if (e.target instanceof HTMLVideoElement && e.target !== video &&
          nativeCanvas(readTrack()) !== nativeVideo) guarded(updateTrack)();
    },true);
  }
  root.addEventListener('pointermove',onPointerMove);
  root.addEventListener('pointerdown',event => {
    if (event.isTrusted) { lastPointer=[event.screenX,event.screenY]; showUI(); }
  });
  ui.addEventListener('focusin',event => {
    if (event.target.matches(':focus-visible')) showUI();
  });
  ui.addEventListener('focusout',scheduleIdle);
  // After a mouse click the control keeps focus and would swallow the keyboard shortcuts.
  root.addEventListener('click',e => {
    if (e.detail>0 && e.target.closest('button,input')) root.focus?.({preventScroll:true});
  });
  document.addEventListener('keydown',e => {
    if (!active) return;
    showUI();
    if (e.key === 'Escape') { close(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const target=e.target instanceof HTMLElement ? e.target : null;
    if (target?.closest('textarea,[contenteditable],input:not([type=range])')) return;
    const own=target && root.contains(target);
    if (own && e.code==='Space' && target.closest('button')) return;
    if (own && e.code.startsWith('Arrow') && target.closest('input')) return;
    const action={
      KeyL:() => setLyrics(!lyricsOn),
      Space:() => Spicetify.Player.togglePlay(),
      ArrowRight:() => Spicetify.Player.next(),
      ArrowLeft:() => Spicetify.Player.back()
    }[e.code];
    if (!action) return;
    e.preventDefault();
    if (!e.repeat) action();
  });
  document.addEventListener('fullscreenchange',() => {
    const entered=!!document.fullscreenElement && !wasFullscreen;
    wasFullscreen=!!document.fullscreenElement;
    if (!wasFullscreen) manual=false;
    else if (entered && dismissed) {
      // Closed before fullscreen was ready: leave it again. Any later fullscreen opens the view as usual.
      if (Date.now()<pendingUntil) { pendingUntil=0; close(); return; }
      dismissed=false;
    }
    pendingUntil=0;
    reconcile();
  });
  window.addEventListener('resize',() => { reconcile(); tickerText=''; const m=readTrack(); renderTickers(m.title,m.artist_name); });
  const spotifyButton=pattern=>[...document.querySelectorAll('button')].find(el =>
    !root.contains(el) && !el.disabled && el.getClientRects().length &&
    pattern.test((el.getAttribute('aria-label') || el.title || '').trim())
  );
  function refreshSpotifyCanvas(uri,stalled=false) {
    if (!active || coverPolicy!=='auto' || (!stalled && (nativeVideo || nativeResetUri===uri)) || readTrack().uri!==uri) return;
    const m=readTrack();
    if (!m['canvas.fileId'] && !m['canvas.url']) return;
    const artwork=spotifyButton(/^(show (artwork|cover)|cover anzeigen|albumcover anzeigen)$/i);
    if (!artwork) return;
    nativeResetUri=uri; canvasRestorePending=true;
    artwork.click();
    let attempts=0;
    const restore=() => {
      if (!active || readTrack().uri!==uri) return;
      const canvas=spotifyButton(/^(show canvas|canvas anzeigen|canvas aktivieren)$/i);
      if (canvas) { canvasRestorePending=false; canvas.click(); guarded(updateTrack)(); return; }
      if (++attempts<12) recoveryTimers.push(setTimeout(restore,150));
    };
    recoveryTimers.push(setTimeout(restore,150));
  }
  function onSongChange() {
    recoveryTimers.forEach(clearTimeout); recoveryTimers=[];
    guarded(updateTrack)();
    if (!active) return;
    const uri=readTrack().uri;
    recoveryTimers.push(setTimeout(guarded(() => refreshSpotifyCanvas(uri)),700));
    for (const delay of [250,750,1500,3000,6000]) recoveryTimers.push(setTimeout(guarded(() => {
      if (!active || readTrack().uri!==uri) return;
      const m=readTrack();
      if (!source && !nativeVideo) enableNativeCanvas();
      const native=nativeCanvas(m);
      if (signature(m)!==lastSignature || native!==nativeVideo) updateTrack();
      else if (source && playingNow() && !frameTimer) syncPlay();
    }),delay));
  }
  Spicetify.Player.addEventListener('songchange',onSongChange);
  Spicetify.Player.addEventListener('onplaypause',guarded(syncPlay));
  Spicetify.Player.addEventListener('onprogress',guarded(updateProgress));
  new Spicetify.Topbar.Button('Triple Canvas','<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M9 4v16M15 4v16"/></svg>',open);
  overlayOn=preference('overlay-cover')==='true';
  root.classList.toggle('tc-overlay-on',overlayOn);
  coverPolicy=preference('cover-all')==='true' ? 'all' : 'auto';
  for (const [value,b] of coverOptions) b.setAttribute('aria-pressed',String(value===coverPolicy));
  overlayButton.setAttribute('aria-pressed',String(overlayOn));

  highQuality=preference('hd')==='true';
  hdButton.setAttribute('aria-pressed',String(highQuality));
  bigLyricsWanted=preference('big')==='true';
  setLyrics(bigLyricsWanted);
  guarded(updateTrack)(); guarded(reconcile)();
})();
