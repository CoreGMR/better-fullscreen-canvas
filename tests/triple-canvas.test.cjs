const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/triple-canvas.js'),'utf8');

function fixture(noLyrics=false) {
  class Element {
    constructor(tag) {
      this.tagName=tag.toUpperCase(); this.children=[]; this.attrs={}; this.events={}; this.hidden=false;
      this.style={setProperty(k,v){this[k]=v}};
      this.classList={
        add:(...names)=>{this.className=[...new Set([...this.classes(),...names])].join(' ')},
        remove:(...names)=>{this.className=this.classes().filter(n=>!names.includes(n)).join(' ')},
        toggle:(name,on)=>on?this.classList.add(name):this.classList.remove(name),
        contains:name=>this.classes().includes(name)
      };
    }
    classes(){return (this.className||'').split(' ').filter(Boolean)}
    append(...els){this.children.push(...els)}
    replaceChildren(...els){this.children=[...els]}
    setAttribute(k,v){this.attrs[k]=String(v)}
    getAttribute(k){return this.attrs[k]??null}
    removeAttribute(k){delete this.attrs[k]}
    set src(v){this.attrs.src=v}
    get src(){return this.attrs.src}
    addEventListener(k,f){(this.events[k]??=[]).push(f)}
    emit(k,e={}){for(const f of this.events[k]||[]) f({target:this,...e})}
    matches(){return false}
    closest(){return null}
    contains(el){return this.children.some(c=>c===el||c.contains(el))}
    getBoundingClientRect(){return {top:0,height:0}}
    scrollTo({top,behavior}){this.scrollTop=top;this.scrollBehavior=behavior}
    getContext(){return {drawImage(){}}}
  }
  class Video extends Element {
    constructor(){super('video');this.paused=true;this.readyState=0;this.currentTime=0}
    play(){this.paused=false;return Promise.resolve()}
    pause(){this.paused=true}
    load(){}
  }
  const make=t=>t==='video'?new Video():new Element(t);
  const doc=make('document');
  doc.head=make('head'); doc.body=make('body'); doc.documentElement=make('html');
  doc.createElement=make; doc.querySelector=()=>null; doc.querySelectorAll=()=>[];
  doc.documentElement.requestFullscreen=async()=>{doc.fullscreenElement=doc.documentElement};
  doc.exitFullscreen=async()=>{doc.fullscreenElement=null};
  let playing=true,open,progress=1200,id=0,now=100000;
  class TestDate extends Date { static now(){return now} }
  const timers=new Map(), listeners={}, requests=[];
  const player={
    data:{item:{uri:'spotify:track:abc',metadata:{title:'Song',artist_name:'Artist',image_url:'spotify:image:abc123'}}},
    isPlaying:()=>playing,getShuffle:()=>false,getRepeat:()=>0,getHeart:()=>false,
    getDuration:()=>10000,getProgress:()=>progress,seek(){},togglePlay(){},back(){},next(){},
    toggleShuffle(){},toggleRepeat(){},toggleHeart(){},addEventListener:(k,f)=>listeners[k]=f
  };
  const sp={Player:player,Topbar:{Button:function(n,svg,fn){open=fn}},
    CosmosAsync:{get:async url=>{requests.push(url);if(noLyrics) return {}; return {lyrics:{syncType:'LINE_SYNCED',
      lines:[{startTimeMs:'0',words:'First'},{startTimeMs:'1000',words:'Second'}]}}}}};
  const storage=new Map();
  const context={Spicetify:sp,document:doc,HTMLElement:Element,HTMLVideoElement:Video,
    screen:{width:1920,height:1080},outerWidth:1000,outerHeight:800,addEventListener(){},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    console, Date:TestDate, setTimeout:(f,ms)=>{timers.set(++id,{f,ms});return id},clearTimeout:i=>timers.delete(i),
    setInterval:(f,ms)=>{timers.set(++id,{f,ms,interval:true});return id},clearInterval:i=>timers.delete(i)};
  context.matchMedia=()=>({matches:false});
  context.window=context;
  vm.runInNewContext(source,context);
  const root=doc.body.children[0];
  const find=(el,p)=>p(el)?el:el.children.map(c=>find(c,p)).find(Boolean);
  const byClass=c=>find(root,el=>el.classes().includes(c));
  const byLabel=s=>find(root,el=>el.getAttribute('aria-label')===s);
  const idle=()=>{for(const [k,t] of [...timers]) if(t.ms===4000&&!t.interval){timers.delete(k);t.f()}};
  const tick=ms=>{
    now+=ms;
    for(const [key,t] of [...timers]) if(!t.interval && t.ms===50) {timers.delete(key); t.f()}
    for(const t of [...timers.values()]) if(t.interval && t.ms===1000) t.f();
  };
  return {doc,root,open,player,sp,listeners,byClass,byLabel,idle,tick,requests,Video,setProgress:n=>progress=n,
    setPlaying:n=>playing=n};
}

test('background updates never reopen the idle controls',async()=>{
  const f=fixture(); await f.open(); f.idle();
  assert.equal(f.root.classList.contains('tc-idle'),true);
  f.listeners.onprogress(); f.listeners.songchange(); f.listeners.onplaypause();
  const native=new f.Video(); native.readyState=2; native.videoWidth=720; native.videoHeight=1280; native.paused=false;
  f.player.data.item.metadata['canvas.fileId']='example';
  f.doc.querySelectorAll=()=>[native];
  f.doc.emit('playing',{target:native});
  f.root.emit('pointermove',{isTrusted:true,screenX:10,screenY:10,movementX:0,movementY:0});
  f.root.emit('pointermove',{isTrusted:true,screenX:10,screenY:10,movementX:1,movementY:1});
  assert.equal(f.root.classList.contains('tc-idle'),true);
  f.root.emit('pointermove',{isTrusted:true,screenX:15,screenY:10,movementX:5,movementY:0});
  assert.equal(f.root.classList.contains('tc-idle'),false);
  f.idle(); f.setPlaying(false); f.listeners.onplaypause();
  assert.equal(f.root.classList.contains('tc-idle'),false);
});

test('ticker toggles and lyrics follow playback in either background mode',async()=>{
  const f=fixture(); await f.open();
  f.byLabel('Toggle scrolling text').emit('click');
  assert.equal(f.root.classList.contains('tc-ticker-on'),true);
  assert.equal(f.byClass('tc-ticker-text').textContent,'Song · Artist');
  assert.equal(f.requests.length,1);
  f.byLabel('Toggle lyrics').emit('click');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.requests.length,1);
  assert.equal(f.byClass('tc-lyrics').hidden,false);
  assert.equal(f.byClass('tc-current').textContent,'Second');
  f.setProgress(100); f.listeners.onprogress();
  assert.equal(f.byClass('tc-current').textContent,'First');
  f.byLabel('Toggle lyrics').emit('click');
  assert.equal(f.byClass('tc-lyrics').hidden,true);
});

test('Big Lyrics is available for synced lyrics and shows the current line',async()=>{
  const f=fixture(); await f.open();
  await new Promise(resolve=>setImmediate(resolve));
  const big=f.byLabel('Big Lyrics');
  assert.equal(big.hidden,false);
  big.emit('click');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.root.classList.contains('tc-big-lyrics'),true);
  assert.equal(f.byClass('tc-big-words').textContent,'Second');
  assert.equal(f.byClass('tc-current').textContent,'Second');
  f.setProgress(100); f.listeners.onprogress();
  assert.equal(f.byClass('tc-current').textContent,'First');
  assert.equal(f.byClass('tc-big-words').textContent,'First');
  big.emit('click');
  assert.equal(f.root.classList.contains('tc-big-lyrics'),false);
});

test('Lyrics controls are hidden when a track has no lyrics',async()=>{
  const f=fixture(true); await f.open();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.byLabel('Toggle lyrics').hidden,true);
  assert.equal(f.byLabel('Big Lyrics').hidden,true);
  assert.equal(f.byClass('tc-lyrics').hidden,true);
});
test('unsupported direct media falls back to the Spotify video',async()=>{
  const f=fixture(); await f.open();
  f.player.data.item.metadata['canvas.url']='https://example.test/canvas.mp4';
  f.listeners.songchange();
  const owned=f.root.children.find(el=>el.tagName==='VIDEO');
  const native=new f.Video();
  native.readyState=2; native.videoWidth=720; native.videoHeight=1280;
  native.closest=()=>({}); native.paused=false;
  f.doc.querySelectorAll=()=>[native];
  owned.error={code:4}; owned.emit('error');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(owned.getAttribute('src'),null);
  assert.equal(native.paused,false);
});

test('unlabelled Spotify canvas is recognized when the canvas ID is present',async()=>{
  const f=fixture(); await f.open();
  const native=new f.Video();
  native.readyState=2; native.videoWidth=720; native.videoHeight=1280; native.paused=false;
  f.doc.querySelectorAll=()=>[native];
  f.player.data.item.metadata['canvas.fileId']='example';
  f.listeners.songchange(); f.tick(13000);
  assert.equal(f.byClass('tc-screen').hidden,false);
});

test('Canvas stays selected beyond the former scene rotation interval',async()=>{
  const f=fixture(); await f.open();
  const native=new f.Video();
  native.readyState=2; native.videoWidth=720; native.videoHeight=1280; native.paused=false;
  f.player.data.item.metadata['canvas.fileId']='example';
  f.doc.querySelectorAll=()=>[native];
  f.listeners.songchange();
  native.currentTime=1; f.tick(31000);
  assert.equal(f.root.classList.contains('tc-has-canvas'),true);
  assert.equal(f.byLabel('Auto scenes'),undefined);
  assert.equal(f.byClass('tc-picture').hidden,false);
});

test('stalled Canvas falls back to artwork and retries playback',async()=>{
  const f=fixture(); await f.open();
  const native=new f.Video(); let attempts=0;
  native.readyState=2; native.videoWidth=720; native.videoHeight=1280; native.paused=false;
  native.play=()=>{attempts++; native.paused=true; return Promise.reject(Error('not ready'))};
  f.player.data.item.metadata['canvas.fileId']='example';
  f.doc.querySelectorAll=()=>[native];
  f.listeners.songchange();
  f.tick(6000); await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.byClass('tc-screen').hidden,true);
  assert.ok(attempts>0);
  assert.match(f.byClass('tc-canvas-status').textContent,/could not start|stalled/);
});

test('a skipped track does not reuse the previous native video source',async()=>{
  const f=fixture(); await f.open();
  const native=new f.Video();
  native.src='blob:old'; native.readyState=2; native.videoWidth=720; native.videoHeight=1280; native.paused=false;
  f.player.data.item.metadata['canvas.fileId']='old';
  f.doc.querySelectorAll=()=>[native]; f.listeners.songchange();
  f.player.data.item={uri:'spotify:track:new',metadata:{title:'New',artist_name:'Artist','canvas.fileId':'new'}};
  f.listeners.songchange();
  assert.equal(f.byClass('tc-screen').hidden,true);
  native.src='blob:new'; f.doc.emit('loadeddata',{target:native});
  f.tick(13000);
  assert.equal(f.byClass('tc-screen').hidden,false);
});

test('media error 4 is shown in playback status',async()=>{
  const f=fixture(); await f.open();
  f.player.data.item.metadata['canvas.url']='https://example.test/canvas.mp4';
  f.listeners.songchange();
  const owned=f.root.children.find(el=>el.tagName==='VIDEO');
  owned.error={code:4}; owned.emit('error'); f.tick(1000);
  assert.match(f.byClass('tc-canvas-status').textContent,/Media error 4.*unsupported/);
});

test('a new track shows artwork during the cover intro before Canvas',async()=>{
  const f=fixture(); await f.open();
  const native=new f.Video();
  native.readyState=2; native.videoWidth=720; native.videoHeight=1280; native.paused=false;
  f.player.data.item.metadata['canvas.fileId']='example';
  f.doc.querySelectorAll=()=>[native];
  f.listeners.songchange();
  assert.equal(f.root.classList.contains('tc-has-canvas'),false);
  native.currentTime=1; f.tick(13000);
  assert.equal(f.root.classList.contains('tc-has-canvas'),true);
});

test('remembered Big Lyrics mode re-arms after a track without lyrics',async()=>{
  const f=fixture(); await f.open();
  const get=f.sp.CosmosAsync.get;
  const big=f.byLabel('Big Lyrics');
  big.emit('click');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.root.classList.contains('tc-big-lyrics'),true);
  f.sp.CosmosAsync.get=async()=>({});
  f.player.data.item={uri:'spotify:track:none',metadata:{title:'Silent',artist_name:'Artist'}};
  f.listeners.songchange();
  for(let i=0;i<4;i++) await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.root.classList.contains('tc-big-lyrics'),false);
  f.sp.CosmosAsync.get=get;
  f.player.data.item={uri:'spotify:track:second',metadata:{title:'Second',artist_name:'Artist'}};
  f.listeners.songchange();
  for(let i=0;i<4;i++) await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.root.classList.contains('tc-big-lyrics'),true);
});
