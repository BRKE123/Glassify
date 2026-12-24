// Glassify v1.0.1 by BRKE · https://github.com/BRKE123
// Glassify — mirror the visible Now Playing video, without starting another player.
(function boot(){
  const S=window.Spicetify;
  if(!S?.Player?.addEventListener || !S.Menu?.Item || !document.body) return setTimeout(boot,500);
  if(document.querySelector('#glassify-bg')) return;
  const key='glassify-v5', opts={fit:true,tint:15,glass:true,blur:0,brightness:85,center:true,on:true};
  const zones=[
    ['library','Library','.Root__nav-bar',65,25],
    ['top','Search bar','.Root__globalNav,.Root__global-nav',75,30],
    ['player','Player','.Root__now-playing-bar',70,25],
    ['right','Now Playing','.Root__right-sidebar',60,25]
  ];
  for(const [id,,,trans,blur] of zones){
    opts[id]=trans;opts[id+'Blur']=blur;
  }
  try{Object.assign(opts,JSON.parse(localStorage.getItem(key) ?? localStorage.getItem('brke-glass-v5')))}catch{}
  const bg=document.createElement('div'), frame=document.createElement('canvas');
  bg.id='glassify-bg'; const sides=document.createElement('canvas');
  sides.width=144;sides.height=256;
  const sideCtx=sides.getContext('2d');
  sides.style.cssText='position:absolute;inset:0;filter:blur(28px) brightness(.6);transform:scale(1.15)';
  frame.style.position='relative';
  frame.hidden=sides.hidden=true;
  bg.append(sides,frame); document.body.prepend(bg);
  const ctx=frame.getContext('2d'), style=document.createElement('style');
  style.textContent=`
  #glassify-bg{position:fixed;inset:0;pointer-events:none;background:#131221 center/cover no-repeat;overflow:hidden;z-index:-1}
  #glassify-bg canvas{width:100%;height:100%;object-fit:cover}
  body.glassify{isolation:isolate;background:transparent!important}
  body.glassify :is(#main,.Root,.Root__top-container,.main-view-container,.main-view-container__scroll-node,.main-view-container__scroll-node-child, .main-entityHeader-backgroundColor,.main-actionBarBackground-background,.main-home-homeHeader){background:transparent!important}
  body.glassify .Root__main-view, body.glassify.fullGlass :is(.Root__nav-bar,.Root__right-sidebar,.Root__now-playing-bar,.Root__globalNav){
    background:rgba(10,12,22,.38)!important;backdrop-filter:none;border-radius:14px;box-shadow:inset 0 0 0 1px #ffffff20}
  body.glassify.fullGlass :is(.main-nowPlayingBar-container,.main-yourLibraryX-library,.main-yourLibraryX-libraryContainer,.main-nowPlayingView-nowPlayingView,.main-globalNav-globalNav){background:transparent!important}
  body.glassify #main .Root__main-view{background:rgba(9,11,20,var(--glassify-tint,.32))!important}
  body.glassify #main .Root__main-view :is(main,section[data-testid="playlist-page"],[data-testid="playlist-tracklist"],[role="grid"],[data-testid="playlist-header"],.main-view-container__scroll-node-child>div,.main-view-container__scroll-node-child>div>div,.main-view-container__scroll-node-child main>div,.main-view-container__scroll-node-child main>section,.main-view-container__scroll-node-child main>section>div,.main-trackList-trackList,.main-entityHeader-container,.main-entityHeader-background,.main-entityHeader-overlay,.main-actionBarBackground-background,.main-topBar-background,.main-topBar-overlay,[class*="playlist-playlist-"],[class*="playlist-Playlist-"],[class*="contentSpacing"],[class*="actionBarBackground"],[class*="entityHeader-background"],[class*="background-gradient"],footer,[data-testid="footer"],[data-glassify-layer]){
    background:transparent!important}
  body.glassify #main .Root__main-view :is([data-glassify-layer],main,section,.main-actionBarBackground-background)::before,
  body.glassify #main .Root__main-view :is([data-glassify-layer],main,section,.main-actionBarBackground-background)::after{background:transparent!important}
  body.glassify #main .Root__main-view .main-trackList-trackListHeaderStuck{
    background:rgba(14,15,25,.63)!important;backdrop-filter:none}
  body.glassify #main .Root__main-view [data-testid="tracklist-row"]:hover{background:#ffffff20!important}
  body.glassify:not(.fullGlass) #main .Root__main-view [data-glassify-empty]{background:transparent!important}
  /* Clear the center header tint while leaving the sticky track headings intact. */
  body.glassify #main .Root__main-view :is(.main-topBar-topbarContentWrapper,.main-topBar-container,.main-topBar-background,.main-topBar-overlay,.main-topBar-topbarContent,[data-testid="topbar"],[class*="topbarContentWrapper"]),
  body.glassify #main .Root__main-view :is(.main-topBar-topbarContentWrapper,.main-topBar-container,.main-topBar-background,.main-topBar-overlay,.main-topBar-topbarContent,[data-testid="topbar"],[class*="topbarContentWrapper"])::before,
  body.glassify #main .Root__main-view :is(.main-topBar-topbarContentWrapper,.main-topBar-container,.main-topBar-background,.main-topBar-overlay,.main-topBar-topbarContent,[data-testid="topbar"],[class*="topbarContentWrapper"])::after{background:transparent!important;box-shadow:none!important;backdrop-filter:none!important}
  #glassify-dialog{margin:auto;background:#211e30;color:white;padding:24px;border:1px solid #ffffff40;border-radius:18px;font:16px sans-serif}
  #glassify-dialog label{display:block;margin:18px 0}
  #glassify-dialog input{accent-color:#bbaaff;vertical-align:middle}
  #glassify-dialog button{background:#dbceff;color:#211e30;padding:8px 18px;border:0;border-radius:22px}
  `;
  // A soft, slowly blended color field behind the outer panels.
  const ambient=document.createElement('canvas');
  ambient.id='glassify-ambient';ambient.width=24;ambient.height=16;
  const mix=ambient.getContext('2d');
  document.body.prepend(ambient);
  let cover=null;
  function loadCover(url){
    cover=null;
    document.body.style.removeProperty('--glassify-accent');
    if(!url.startsWith('https://'))return;
    const img=new Image();
    img.crossOrigin='anonymous';
    img.onload=()=>{
      if(url!==art)return;
      cover=img;
      const tile=document.createElement('canvas');tile.width=tile.height=8;
      const c=tile.getContext('2d');c.drawImage(img,0,0,8,8);
      try{
        const pixels=c.getImageData(0,0,8,8).data;
        let best=-1,color;
        for(let i=0;i<pixels.length;i+=4){
          const rgb=Array.from(pixels.slice(i,i+3));
          const score=Math.max(...rgb)-Math.min(...rgb);
          if(score>best){best=score;color=rgb.map(v=>Math.round(85+v*.66))}
        }
        document.body.style.setProperty('--glassify-accent','rgb('+color.join(',')+')');
      }catch{}
    };
    img.src=url;
  }
  setInterval(()=>{
    if(!opts.on||!opts.glass||document.hidden)return;
    mix.globalAlpha=.22;
    const source=frame.hidden?cover:frame;
    if(source)mix.drawImage(source,0,0,24,16);
    else {mix.fillStyle='#302944';mix.fillRect(0,0,24,16)}
  },130);
  style.textContent+=`
    #glassify-ambient{position:fixed;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none;filter:brightness(.57) saturate(1.5) blur(12px);transform:scale(1.06)}
    body.glassify.dynamic #main :is(.Root__nav-bar,.Root__globalNav,.Root__global-nav,.Root__now-playing-bar,.Root__right-sidebar) :is(.main-yourLibraryX-library,.main-yourLibraryX-libraryContainer,.main-yourLibraryX-header,.main-yourLibraryX-libraryRootlist,.main-yourLibraryX-libraryRootlistWrapper,.main-globalNav-globalNav,.main-nowPlayingBar-container,.main-nowPlayingBar-nowPlayingBar,.main-nowPlayingView-nowPlayingView,.main-nowPlayingView-background,[data-testid="now-playing-view"],[data-testid="now-playing-bar"],[data-testid="library-container"],[data-testid="global-nav-bar"]){background:transparent!important}
    body.glassify.dynamic #main .Root__nav-bar [role="listitem"]{border-radius:12px;transition:background-color .2s,box-shadow .2s}
    body.glassify.dynamic #main .Root__nav-bar [role="listitem"]:hover{background:#ffffff18!important;box-shadow:inset 3px 0 var(--glassify-accent,#c5bdff)}
    body.glassify.dynamic #main :is(.Root__globalNav,.Root__global-nav) :is(input[type=text],input[type=search],button){background-color:#ffffff14!important;border-radius:30px;box-shadow:0 3px 14px #0002}
    body.glassify.dynamic #main .Root__now-playing-bar :is(.progress-bar__fg,.x-progressBar-fillColor,[data-testid="progress-bar-fill"]){background-color:var(--glassify-accent,#c5bdff)!important;transition:background-color .7s}
    #glassify-dialog{max-height:85vh;overflow:auto;width:min(460px,85vw);background:#141622;font:14px system-ui}
    #glassify-dialog::backdrop{background:#05061188}
    #glassify-dialog label{margin:10px 0}
    #glassify-dialog label:has(input[type=range]){display:grid;grid-template-columns:1fr 43% 52px;align-items:center;gap:6px}
    #glassify-dialog input[type=range]{width:100%}
    #glassify-dialog output{text-align:right;font-variant-numeric:tabular-nums}
    #glassify-dialog summary{cursor:pointer;color:#d1c9ff;font-weight:600;padding:9px 0;border-top:1px solid #ffffff20}
    #glassify-dialog button{margin-top:12px;cursor:pointer}
  `;
  for(const [id,,selector] of zones)style.textContent+=`
    body.glassify.dynamic #main :is(${selector}){
      background:rgba(8,10,18,var(--glassify-${id}))!important;
      backdrop-filter:blur(var(--glassify-${id}Blur));border-radius:14px;
      box-shadow:inset 0 0 0 1px #ffffff1f,0 0 12px #a2aaff0a;
    }`;
  // Keep the search popup above playlist headings. A backdrop filter on
  // its ancestor traps fixed-position descendants inside the navigation bar.
  style.textContent+=`
    body.glassify #main :is(.Root__globalNav,.Root__global-nav){
      position:relative;z-index:100!important;overflow:visible!important;
      backdrop-filter:none!important;
    }
    body.glassify.dynamic #main :is(.Root__globalNav,.Root__global-nav)::before{
      content:"";position:absolute;inset:0;pointer-events:none;z-index:-1;
      border-radius:inherit;backdrop-filter:blur(var(--glassify-topBlur));
    }
    body.glassify #main .Root__main-view{isolation:isolate}
    body.glassify #main :is(.Root__globalNav,.Root__global-nav) [role="listbox"]{
      pointer-events:auto;overscroll-behavior:contain;
    }
  `;
  document.head.append(style);
  const panel=document.createElement('dialog');panel.id='glassify-dialog';
  const range=(name,title,max=100,min=0)=>`<label>${title}<input type="range" name="${name}" min="${min}" max="${max}"><output></output></label>`;
  panel.innerHTML=`<strong>Glassify v1.0.1 · by BRKE</strong>
    <label><input type="checkbox" name="on"> Enable background</label>
    <label><input type="checkbox" name="glass"> Dynamic glass around the video</label>
    <label><input type="checkbox" name="center"> Keep video inside the center panel</label>
    <label><input type="checkbox" name="fit"> Fit full video</label>
    <small id="glassify-source"></small>
    <details open><summary>Center video</summary>${range('tint','Opacity')}${range('blur','Blur',32)}${range('brightness','Brightness',110,20)}</details>
    ${zones.map(([id,title])=>`<details><summary>${title}</summary>${range(id,'Transparency')}${range(id+'Blur','Blur',50)}</details>`).join('')}
    <button>Done</button>`;
  document.body.append(panel);
  function apply(){
    document.body.classList.toggle('glassify',opts.on);
    document.body.classList.toggle('fullGlass',opts.on&&!opts.center);
    document.body.style.setProperty('--glassify-tint',opts.tint/100);
    ambient.hidden=!(opts.on&&opts.glass);
    document.body.classList.toggle('dynamic',!ambient.hidden);
    for(const [id] of zones){
      document.body.style.setProperty('--glassify-'+id,(100-opts[id])/100);
      document.body.style.setProperty('--glassify-'+id+'Blur',opts[id+'Blur']+'px');
    }
    bg.hidden=!opts.on;
    bg.style.filter='blur('+opts.blur+'px) brightness('+opts.brightness+'%)';
    frame.style.objectFit=opts.fit?'contain':'cover';
    sides.hidden=!opts.fit||frame.hidden;
    if(opts.fit&&!frame.hidden)sideCtx.drawImage(frame,0,0,144,256);
    if(!opts.center){bg.style.inset='0';bg.style.clipPath='none';bg.style.visibility='visible'}
    else position();
  }
  let tracked;
  const observer=new ResizeObserver(position);
  window.addEventListener('resize',position);
  function position(){
    if(!opts.center||!opts.on)return;
    const root=document.querySelector('.Root__main-view')||document.querySelector('.main-view-container');
    if(root!==tracked){
      observer.disconnect();tracked=root;
      if(root)observer.observe(root);
    }
    const r=root?.getBoundingClientRect();
    bg.style.visibility=r?.width&&r.height?'visible':'hidden';
    if(!r)return;
    bg.style.clipPath='inset(0 round 14px)';
    bg.style.inset=[r.top,innerWidth-r.right,innerHeight-r.bottom,r.left].map(n=>n+'px').join(' ');
  }
  // Only clear the paint of empty bottom wrappers. Keep content and layout intact.
  function checkStrip(){
    if(!tracked||!opts.center)return;
    const r=tracked.getBoundingClientRect(), matches=new Set();
    for(const el of document.elementsFromPoint(r.left+r.width/2,r.bottom-30)){
      if(el===tracked)break;
      if(!tracked.contains(el)||!el.matches('div,section,footer,aside'))continue;
      const b=el.getBoundingClientRect();
      if(b.width>=r.width*.85&&b.height>=40&&b.height<=200&&Math.abs(b.bottom-r.bottom)<8&&
         !el.textContent.trim()&&!el.querySelector('iframe,img,video,canvas,button,a,[role="button"]'))matches.add(el);
    }
    tracked.querySelectorAll('[data-glassify-empty]').forEach(el=>{if(!matches.has(el))el.removeAttribute('data-glassify-empty')});
    for(const el of matches)if(!el.hasAttribute('data-glassify-empty'))el.setAttribute('data-glassify-empty','');
  }
  for(const input of panel.querySelectorAll('input')){
    const k=input.name, check=input.type==='checkbox';
    input[check?'checked':'value']=opts[k];
    function label(){if(!check) input.nextElementSibling.value=opts[k]+(/blur$/i.test(k)?' px':'%')}
    label();
    input.oninput=()=>{
      opts[k]=check?input.checked:input.valueAsNumber;
      label(); apply(); localStorage.setItem(key,JSON.stringify(opts));
    };
  }
  panel.querySelector('button').onclick=()=>panel.close();
  new S.Menu.Item('Glassify',false,()=>panel.showModal()).register();
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey&&e.altKey&&e.code==='KeyG'&&!panel.open)panel.showModal();
  });
  let video, last=-1, art='', track, oldSource;
  // Identify playlist wrappers even when Spotify renames its CSS classes.
  let previousRow;
  function clearLayers(){
    const root=document.querySelector('.Root__main-view');
    const row=root?.querySelector('[data-testid="tracklist-row"], [data-testid="playlist-tracklist"], .main-trackList-trackList');
    if(previousRow===row)return;
    previousRow=row;
    document.querySelectorAll('[data-glassify-layer]').forEach(el=>el.removeAttribute('data-glassify-layer'));
    if(!row)return;
    for(let el=row.parentElement;el&&el!==root;el=el.parentElement){
      if(el.getAttribute('role')!=='row')el.setAttribute('data-glassify-layer','');
    }
  }
  function scan(){
    if(!opts.on||document.hidden)return;
    if(opts.center){position();checkStrip()}
    clearLayers();
    const item=S.Player.data?.item;
    if(track!==item?.uri){
      oldSource=video?.currentSrc; track=item?.uri;
      video=null;frame.hidden=sides.hidden=true;last=-1;
    }
    let url=item?.metadata?.image_xlarge_url||item?.metadata?.image_url||
      document.querySelector('.Root__now-playing-bar img')?.src||'';
    url=url.replace(/^spotify:image:/,'https://i.scdn.co/image/');
    if(art!==url){
      art=url;loadCover(url);bg.style.backgroundImage=url.startsWith('https://')?'url('+JSON.stringify(url)+')':'none';
    }
    const next=[...document.querySelectorAll('.Root__right-sidebar video, [data-testid="now-playing-view"] video, [class*="nowPlayingView"] video')]
      .find(v=>v.readyState>=2&&v.videoWidth&&v.videoHeight>=v.videoWidth&&v.getClientRects().length&&(!oldSource||v.currentSrc!==oldSource));
    panel.querySelector('#glassify-source').textContent=next?'Canvas source · '+next.videoWidth+' × '+next.videoHeight:'Album artwork';
    if(next!==video){video=next;last=-1;frame.hidden=sides.hidden=true}
    if(video)oldSource=null;
  }
  apply();scan();setInterval(scan,500);
  S.Player.addEventListener('songchange',scan);
  setInterval(()=>{
    if(!opts.on||document.hidden||!video?.isConnected||video.readyState<2||last===video.currentTime)return;
    try{

      const w=video.videoWidth,h=video.videoHeight;
      if(frame.width!==w||frame.height!==h){frame.width=w;frame.height=h}
      if(opts.fit)sideCtx.drawImage(video,0,0,144,256);
      sides.hidden=!opts.fit;
      ctx.drawImage(video,0,0);last=video.currentTime;frame.hidden=false;
    }catch{frame.hidden=sides.hidden=true}
  },50);
})();
