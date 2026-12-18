/* קישור ישיר ליעד: /#d=<מדינה>~<יעד> (מהדפים הנפרדים של כל יעד) */
(function(){var h=location.hash;if(h.indexOf('#d=')!==0)return;var v;try{v=decodeURIComponent(h.slice(3)).split('~')}catch(e){return}
var c=v[0],n=v[1]||'',t0=Date.now(),lastClick=0;
function q(s){return [].slice.call(document.querySelectorAll(s))}
function done(){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function tick(){
 var d=q('.gd-dest').filter(function(x){var t=x.querySelector('.gd-dest-head h3');return t&&t.textContent.trim()===n&&x.getClientRects().length})[0];
 if(d){if(d.classList.contains('acc')&&!d.classList.contains('open')){try{var hd=d.querySelector('.gd-dest-head');if(hd)hd.click();else if(window.__accOpenEl)window.__accOpenEl(d)}catch(e){}}var k=0,moved=false;function off(){moved=true}addEventListener('touchstart',off,{once:true,passive:true});addEventListener('wheel',off,{once:true,passive:true});
 var opens=0;(function fix(){if(moved)return done();if(d.classList.contains('acc')&&!d.classList.contains('open')&&opens<4){opens++;try{var hd=d.querySelector('.gd-dest-head');if(hd)hd.click()}catch(e){}}d.style.scrollMarginTop='76px';var t=d.getBoundingClientRect().top;if(Math.abs(t-76)>40)d.scrollIntoView({block:'start'});if(++k<12)setTimeout(fix,350);else done()})();return}
 var tab=q('button.gd-tab').filter(function(e){return e.textContent.trim()===c&&e.getBoundingClientRect().height>0})[0];
 if(tab&&Date.now()-lastClick>1200){tab.click();lastClick=Date.now()}
 if(Date.now()-t0<25000)setTimeout(tick,250);else{if(tab)tab.scrollIntoView({block:'start'});done()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();})();
