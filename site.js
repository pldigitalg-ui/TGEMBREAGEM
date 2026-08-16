(function(){
'use strict';
const C=window.PLMechanicSite||{};
const path=(location.pathname.split('/').pop()||'index.html').toLowerCase();
const waDigits=String(C.whatsapp||'').replace(/\D/g,'');
const waLink=(message='Olá! Gostaria de falar com a TG Embreagem e Suspensão.')=>waDigits?`https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`:'#';
const esc=(v='')=>String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

function header(){
  return `
  <div class="utility-bar">
    <div class="utility-inner">
      <span>Especialistas em embreagem e suspensão</span>
      <span class="utility-center">${esc(C.hours||'')}</span>
      <span>Diagnóstico • Peças de qualidade • Serviço registrado</span>
    </div>
  </div>
  <header class="site-header" id="siteHeader">
    <div class="nav-wrap">
      <a class="brand" href="index.html" aria-label="Página inicial da TG">
        <img src="${esc(C.logo||'assets/tg-logo.jpeg')}" alt="${esc(C.businessName||'TG Embreagem e Suspensão')}">
      </a>
      <nav class="nav-links" id="mainNav" aria-label="Navegação principal">
        <a href="index.html" data-page="index.html">Início</a>
        <a href="servicos.html" data-page="servicos.html">Especialidades</a>
        <a href="empresa.html" data-page="empresa.html">A oficina</a>
        <a href="servicos.html#servicos-complementares">Serviços</a>
        <a href="empresa.html#garantia">Garantia</a>
        <a href="contato.html" data-page="contato.html">Contato</a>
      </nav>
      <div class="nav-actions">
        <a class="header-book" href="agendar.html"><span class="header-book-icon">▣</span><span><b>Agendar avaliação</b><small>Diagnóstico especializado</small></span></a>
      </div>
      <button class="menu-toggle" id="menuToggle" aria-controls="mainNav" aria-expanded="false" aria-label="Abrir menu"><span></span><span></span><span></span></button>
    </div>
  </header>`;
}

function footer(){
  const address=[C.address,C.landmark,C.city].filter(Boolean).join(' · ');
  return `
  <footer class="site-footer">
    <div class="footer-main">
      <div class="footer-about">
        <img src="${esc(C.logo||'assets/tg-logo.jpeg')}" alt="${esc(C.businessName||'TG')}">
        <p>${esc(C.description||'')}</p>
        <a class="footer-wa" href="${waLink('Olá! Vim pelo site da TG e gostaria de atendimento.')}" target="_blank" rel="noopener">WhatsApp ${esc(C.whatsappDisplay||'')}</a>
      </div>
      <div class="footer-column"><strong>Navegação</strong><a href="index.html">Início</a><a href="servicos.html">Especialidades</a><a href="empresa.html">A oficina</a><a href="agendar.html">Agendar</a><a href="contato.html">Contato</a></div>
      <div class="footer-column"><strong>Especialidades</strong><a href="servicos.html#embreagem">Embreagem</a><a href="servicos.html#suspensao">Suspensão</a><a href="servicos.html#diagnostico">Diagnóstico</a><a href="servicos.html#freios">Freios</a></div>
      <div class="footer-column footer-contact"><strong>Atendimento</strong><span>${esc(C.hours||'')}</span><span>${esc(C.whatsappDisplay||'')}</span><span>${esc(C.address||'')}</span><span>${esc(C.landmark||'')}</span><span>${esc(C.city||'')}</span><a href="${esc(C.mapsUrl||'#')}" target="_blank" rel="noopener">Abrir rota no mapa →</a></div>
    </div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} TG Embreagem e Suspensão. Todos os direitos reservados.</span><span>Tecnologia de gestão PL Digital</span></div>
  </footer>
  <a class="store-peek" href="sistema.html" aria-label="Área da Loja" title="Área da Loja"><span class="store-peek-rail"></span><span class="store-peek-lock">▣</span><span class="store-peek-label">Área da Loja</span></a>
  <a class="whatsapp-float" href="${waLink('Olá! Vim pelo site da TG e gostaria de atendimento.')}" target="_blank" rel="noopener" aria-label="Falar com a TG pelo WhatsApp"><span>◉</span><b>Falar com a TG</b></a>
  <div class="mobile-bar"><a href="acompanhar.html">Acompanhar</a><a class="mobile-bar-main" href="agendar.html">Agendar avaliação</a></div>`;
}

const h=document.querySelector('[data-site-header]'); if(h) h.innerHTML=header();
const f=document.querySelector('[data-site-footer]'); if(f) f.innerHTML=footer();
document.querySelectorAll('[data-page]').forEach(a=>{if(a.dataset.page===path)a.classList.add('active')});
const toggle=document.getElementById('menuToggle');
toggle?.addEventListener('click',()=>{
  const head=document.getElementById('siteHeader');
  const open=head?.classList.toggle('open');
  toggle.setAttribute('aria-expanded',open?'true':'false');
});
document.querySelectorAll('#mainNav a').forEach(a=>a.addEventListener('click',()=>{document.getElementById('siteHeader')?.classList.remove('open');toggle?.setAttribute('aria-expanded','false')}));
window.addEventListener('scroll',()=>document.getElementById('siteHeader')?.classList.toggle('scrolled',window.scrollY>24),{passive:true});

const heroSlides=[
  {
    eyebrow:'EMBREAGEM • SUSPENSÃO • DIAGNÓSTICO',
    title:'SINTOMA NÃO É PEÇA.<br><span>DIAGNÓSTICO É A SOLUÇÃO.</span>',
    text:'Especialistas em embreagem e suspensão. Diagnóstico preciso, atendimento técnico e peças de qualidade para sua segurança, conforto e desempenho.',
    primary:['Agendar avaliação','agendar.html'], secondary:['Conhecer especialidades','servicos.html'],
    image:'assets/images/hero-tg.webp', alt:'Conjunto automotivo TG com embreagem e suspensão'
  },
  {
    eyebrow:'EMBREAGEM • DIAGNÓSTICO E REPARO',
    title:'EMBREAGEM É PRECISÃO.<br><span>E PRECISÃO COMEÇA NO DIAGNÓSTICO.</span>',
    text:'Platô, disco, rolamento, atuador, volante e acionamento avaliados como um conjunto antes da definição do reparo.',
    primary:['Avaliar embreagem','agendar.html?servico=embreagem'], secondary:['Ver embreagem','servicos.html#embreagem'],
    image:'assets/images/embreagem.webp', alt:'Conjunto de embreagem automotiva'
  },
  {
    eyebrow:'SUSPENSÃO • SEGURANÇA E ESTABILIDADE',
    title:'SUSPENSÃO É SEGURANÇA.<br><span>VOCÊ SENTE NA DIREÇÃO.</span>',
    text:'Amortecedores, molas, buchas, pivôs e terminais avaliados para devolver estabilidade, conforto e segurança ao veículo.',
    primary:['Avaliar suspensão','agendar.html?servico=suspensao'], secondary:['Ver suspensão','servicos.html#suspensao'],
    image:'assets/images/suspensao.webp', alt:'Sistema de suspensão automotiva'
  }
];
let heroIndex=0, heroTimer=null;
function setHero(i){
  const root=document.querySelector('.hero-stage'); if(!root) return;
  heroIndex=i; const s=heroSlides[i];
  root.classList.add('is-changing');
  setTimeout(()=>{
    const e=document.getElementById('heroEyebrow'),t=document.getElementById('heroTitle'),x=document.getElementById('heroText'),p=document.getElementById('heroPrimary'),q=document.getElementById('heroSecondary'),img=document.getElementById('heroImage');
    if(e)e.textContent=s.eyebrow; if(t)t.innerHTML=s.title; if(x)x.textContent=s.text;
    if(p){p.textContent=s.primary[0];p.href=s.primary[1]}; if(q){q.textContent=s.secondary[0];q.href=s.secondary[1]};
    if(img){img.src=s.image;img.alt=s.alt};
    document.querySelectorAll('[data-hero-dot]').forEach((b,n)=>b.classList.toggle('active',n===i));
    const bar=document.getElementById('heroProgress'); if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation='heroProgress 6.5s linear forwards'}
    root.classList.remove('is-changing');
  },180);
}
function restartHero(){clearInterval(heroTimer); heroTimer=setInterval(()=>setHero((heroIndex+1)%heroSlides.length),6500)}
if(document.getElementById('heroTitle')){
  document.querySelectorAll('[data-hero-dot]').forEach(b=>b.addEventListener('click',()=>{setHero(Number(b.dataset.heroDot));restartHero()}));
  restartHero();
}

const revealTargets=document.querySelectorAll('[data-reveal], .service-feature, .quick-action, .process-step, .trust-card, .gallery-card, .specialty-card, .content-card');
revealTargets.forEach(x=>x.classList.add('reveal-item'));
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px -30px'});
  revealTargets.forEach(x=>io.observe(x));
}else revealTargets.forEach(x=>x.classList.add('in-view'));

if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){navigator.serviceWorker.register('sw.js').catch(()=>{})}
})();
