// "מתי עושים מה": per-country timing for visa / arrival forms, with an entry-date calculator (friend's feedback, 17.12.2026)
(function(){
var W=__WHEN__;
function pd(s){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||"");return m?new Date(+m[1],+m[2]-1,+m[3]):null}
function sub(d,n){var x=new Date(d);x.setDate(x.getDate()-n);return x}
function dm(d){return d.getDate()+"."+(d.getMonth()+1)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}
function today(){var t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())}
function getIn(c){try{var v=JSON.parse(localStorage.getItem("gdVisa")||"{}");return (v[c]&&v[c].in)||""}catch(e){return ""}}
function setIn(c,val){try{var v=JSON.parse(localStorage.getItem("gdVisa")||"{}");v[c]=v[c]||{};v[c].in=val;localStorage.setItem("gdVisa",JSON.stringify(v))}catch(e){}}
function rows(c,entry){
  var L=W[c]||[],d=pd(entry),t=today();
  return L.map(function(s){
    var calc="";
    if(d){
      if(s.o!=null&&s.c!=null){var a=sub(d,s.o),b=sub(d,s.c);
        calc=(s.o===s.c)?"ביום "+dm(a):"בין "+dm(a)+" ל־"+dm(b);
        if(t>b)calc+=" · <span class=\"gd-when-bad\">התאריך עבר</span>";}
      else if(s.r!=null){var r=sub(d,s.r);calc="מומלץ עד "+dm(r);
        if(s.l!=null)calc+=" · אחרון: "+dm(sub(d,s.l));
        if(s.o!=null)calc+=" · אפשר כבר מ־"+dm(sub(d,s.o));
        if(t>r)calc+=" · <span class=\"gd-when-bad\">כדאי לעשות כבר עכשיו</span>";}
      else if(s.c!=null){calc="עד "+dm(sub(d,s.c))}
    }
    return "<li><b>"+esc(s.s)+"</b><span>"+esc(s.w)+"</span>"+(calc?"<em>👉 "+calc+"</em>":"")+(s.n?"<small>"+esc(s.n)+"</small>":"")+"</li>";
  }).join("");
}
function box(c){
  var e=getIn(c);
  return "<div class=\"gd-when\" data-when=\""+esc(c)+"\"><b class=\"gd-when-h\">⏰ מתי עושים מה</b>"+
   "<label class=\"gd-when-l\">מתי נכנסים ל"+esc(c)+"? <input type=\"date\" class=\"gd-when-in\" value=\""+esc(e)+"\"></label>"+
   "<p class=\"gd-when-tip\">"+(e?"התאריכים מחושבים לפי יום הכניסה שבחרתם.":"בוחרים תאריך כניסה, ומקבלים תאריכים מדויקים לכל שלב.")+"</p>"+
   "<ol class=\"gd-when-list\">"+rows(c,e)+"</ol></div>";
}
function cur(){var t=document.querySelector("button.gd-tab.is-on");return t?t.textContent.trim():""}
function put(host,c){
  if(!host||!W[c])return;
  var ex=host.querySelector(".gd-when");
  if(ex&&ex.getAttribute("data-when")===c)return;
  if(ex)ex.remove();
  var f=host.querySelector(".gd-facts"); var w=document.createElement("div"); w.innerHTML=box(c);
  if(f)f.parentNode.insertBefore(w.firstChild,f.nextSibling); else host.appendChild(w.firstChild);
}
function apply(){
  var c=cur();
  document.querySelectorAll("details").forEach(function(d){
    var s=d.querySelector("summary"); if(!s||!/לפני שטסים/.test(s.textContent)||d.closest(".ft-visa"))return;
    put(d,c);
  });
  document.querySelectorAll(".ft-visa").forEach(function(v){var sel=v.querySelector("select");if(sel)put(v.querySelector(".ft-out"),sel.value)});
}
document.addEventListener("change",function(e){
  if(!e.target.classList||!e.target.classList.contains("gd-when-in"))return;
  var bx=e.target.closest(".gd-when"),c=bx.getAttribute("data-when");setIn(c,e.target.value);
  bx.querySelector(".gd-when-list").innerHTML=rows(c,e.target.value);
  bx.querySelector(".gd-when-tip").textContent=e.target.value?"התאריכים מחושבים לפי יום הכניסה שבחרתם.":"בוחרים תאריך כניסה, ומקבלים תאריכים מדויקים לכל שלב.";
});
var st=document.createElement("style");st.textContent=".gd-when{margin:12px 0;padding:12px 14px;border:1.5px dashed #e8b98a;border-radius:16px;background:#fff8ee}.gd-when-h{display:block;font-size:1.05em;color:#b4441c;margin-bottom:6px}.gd-when-l{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:600}.gd-when-l input{font:inherit;padding:6px 10px;border:1px solid #e0c3a0;border-radius:12px;background:#fff}.gd-when-tip{margin:6px 0 4px;font-size:.88em;opacity:.8}.gd-when-list{margin:6px 0 0;padding-inline-start:20px}.gd-when-list li{margin:8px 0}.gd-when-list li b{display:block}.gd-when-list li span{display:block}.gd-when-list li em{display:block;font-style:normal;font-weight:700;color:#8a3a12;margin-top:2px}.gd-when-list li small{display:block;opacity:.75;margin-top:2px}.gd-when-bad{color:#b00020}";
document.head.appendChild(st);
var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;apply()})}).observe(document.documentElement,{childList:true,subtree:true});
apply();
})();
