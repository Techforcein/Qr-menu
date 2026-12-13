(()=>{'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||0));
const url=(f,embed)=>{const u=new URL('contact-public.html',location.href);u.search='';u.searchParams.set('id',f.id);if(embed)u.searchParams.set('embed','1');return u.href};
const copy=async t=>{try{await navigator.clipboard.writeText(t);dlToast('Code copied.')}catch(e){dlToast('Copy failed. Select the text and copy it.')}};

// control: [key, label, type, default, options]
const IFRAME=[['sizing','Sizing','select','Responsive',['Responsive','Fixed']],['width','Width (px, fixed or max)','number',720],['height','Height (px)','number',700],['ratio','Aspect ratio','select','Use height',['Use height','1/1','4/3','16/9','3/4','9/16']],['radius','Corner radius','number',16],['border','Border','select','On',['On','Off']],['bc','Border colour','color','#dedbe8'],['bg','Background','color','#ffffff'],['clear','Transparent background','select','No',['No','Yes']],['scroll','Scrolling','select','auto',['auto','yes','no']],['align','Alignment','select','center',['left','center','right']]];
const BUTTON=[['style','Style','select','Solid',['Solid','Outline','Gradient','Rounded','Pill','Glass','Minimal','Custom']],['text','Button text','text','Contact us'],['open','Open form in','select','Popup',['Popup','New tab','Same tab']],['size','Font size','number',16],['weight','Font weight','select','700',['400','500','600','700','800']],['w','Width (0 = auto)','number',0],['h','Height (0 = auto)','number',0],['px','Side padding','number',24],['py','Top/bottom padding','number',13],['bg','Background','color','#6557d8'],['bg2','Gradient end colour','color','#b05be8'],['fg','Text colour','color','#ffffff'],['bc','Border colour','color','#6557d8'],['bw','Border width','number',2],['radius','Border radius','number',10],['hover','Hover colour','color','#4c3fc0'],['anim','Hover animation','select','Lift',['None','Lift','Grow','Glow']],['shadow','Shadow','select','Soft',['None','Soft','Strong']],['align','Alignment','select','center',['left','center','right']]];
const PRESETS={Solid:{bg:'#6557d8',fg:'#ffffff',radius:10},Outline:{fg:'#6557d8',radius:10},Gradient:{fg:'#ffffff',radius:10},Rounded:{fg:'#ffffff',radius:18},Pill:{fg:'#ffffff',radius:999},Glass:{fg:'#3d3494',radius:14},Minimal:{fg:'#6557d8',radius:4,shadow:'None'}};

function iframeCode(f,o){
  const fixed=o.sizing==='Fixed',w=num(o.width,200,2000);
  const size=fixed?`width:${w}px;max-width:100%;`:`width:100%;max-width:${w}px;`;
  const h=o.ratio==='Use height'?`height:${num(o.height,200,3000)}px;`:`aspect-ratio:${o.ratio};height:auto;`;
  const m={left:'0 auto 0 0',center:'0 auto',right:'0 0 0 auto'}[o.align];
  return `<iframe src="${esc(url(f,true))}" title="${esc(f.title)}" loading="lazy" scrolling="${o.scroll}" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" style="display:block;${size}${h}margin:${m};border:${o.border==='On'?'1px solid '+o.bc:'0'};border-radius:${num(o.radius,0,60)}px;background:${o.clear==='Yes'?'transparent':o.bg};"></iframe>`;
}

function buttonCode(f,o){
  const c='dl-'+String(f.id).replace(/[^a-z0-9]/gi,'').slice(0,8),s=o.style;
  const bg={Outline:'transparent',Minimal:'transparent',Gradient:`linear-gradient(135deg,${o.bg},${o.bg2})`,Glass:o.bg+'26'}[s]||o.bg;
  const bw=['Outline','Glass','Custom'].includes(s)?num(o.bw,0,10):0;
  const sh={None:'none',Soft:'0 6px 18px #0000002e',Strong:'0 12px 30px #00000055'}[o.shadow];
  const hov={None:'',Lift:'transform:translateY(-3px);',Grow:'transform:scale(1.05);',Glow:`box-shadow:0 0 22px ${o.hover};`}[o.anim];
  const hoverBg=['Outline','Minimal','Glass'].includes(s)?`color:${o.hover};`:`background:${o.hover};`;
  const target=o.open==='New tab'?' target="_blank" rel="noopener"':'';
  let html=`<style>
.${c}-w{text-align:${o.align}}
.${c}{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;max-width:100%;${num(o.w,0,800)?`width:${num(o.w,0,800)}px;`:''}${num(o.h,0,200)?`height:${num(o.h,0,200)}px;`:''}padding:${num(o.py,0,60)}px ${num(o.px,0,100)}px;font:${o.weight} ${num(o.size,10,48)}px/1.2 system-ui,sans-serif;color:${o.fg};background:${bg};border:${bw}px solid ${o.bc};border-radius:${num(o.radius,0,999)}px;box-shadow:${sh};text-decoration:none;transition:.2s;${s==='Glass'?'backdrop-filter:blur(10px);':''}}
.${c}:hover{${hoverBg}${hov}}
.${c}-d{width:min(720px,94vw);height:85vh;padding:0;border:0;border-radius:16px;overflow:hidden}
.${c}-d iframe{width:100%;height:calc(100% - 44px);border:0}
.${c}-d button{display:block;margin-left:auto;height:44px;padding:0 16px;border:0;background:none;cursor:pointer}
</style>
<div class="${c}-w"><a class="${c}" id="${c}" href="${esc(url(f))}"${target}>${esc(o.text)}</a></div>`;
  if(o.open==='Popup')html+=`
<dialog class="${c}-d" id="${c}-d"><button type="button">Close</button><iframe title="${esc(f.title)}" data-src="${esc(url(f,true))}"></iframe></dialog>
<script>(function(){var a=document.getElementById('${c}'),d=document.getElementById('${c}-d');a.addEventListener('click',function(e){if(!d.showModal)return;e.preventDefault();var i=d.querySelector('iframe');if(!i.getAttribute('src'))i.src=i.dataset.src;d.showModal()});d.querySelector('button').onclick=function(){d.close()}})();<\/script>`;
  return html;
}

const controls=list=>list.map(([k,l,t,d,opts])=>`<label>${l}${t==='select'?`<select data-k="${k}">${opts.map(v=>`<option ${v===d?'selected':''}>${v}</option>`).join('')}</select>`:`<input data-k="${k}" type="${t}" value="${d}">`}</label>`).join('');
const block=(title,icon,help,code)=>`<section class="panel"><h3><i class="fas fa-${icon}"></i> ${title}</h3><p class="muted">${help}</p><textarea class="dl-code" readonly>${esc(code)}</textarea><button class="primary" data-copy>Copy code</button></section>`;

async function init(){
  const root=$('#root'),page=document.body.dataset.page;
  try{
    const db=window.pfDb;if(!db)throw Error('Supabase configuration did not load. Check config.js.');
    const {data:{user}}=await db.auth.getUser();
    if(!user){root.innerHTML='<p class="notice">Sign in to Devloop from the dashboard, then reload this page.</p>';return}
    const {data:forms,error}=await db.from('contact_forms').select('id,title,published').eq('owner_id',user.id).order('updated_at',{ascending:false});
    if(error)throw error;
    if(!forms.length){root.innerHTML='<p class="notice">No forms yet. Create one in the studio first.</p>';return}
    const wanted=new URLSearchParams(location.search).get('id');
    let form=wanted?forms.find(f=>String(f.id)===wanted):forms[0];
    const list=page==='iframe'?IFRAME:page==='button'?BUTTON:[];
    root.innerHTML=`<label class="dl-panel">Contact form<select id="pick" class="dl-full"><option value="">Choose a form</option>${forms.map(f=>`<option value="${esc(f.id)}">${esc(f.title)}${f.published?'':' (draft)'}</option>`).join('')}</select></label><div id="work"></div>`;
    const work=$('#work');
    const draw=()=>{
      if(!form){work.innerHTML='<p class="notice">That form was deleted or isn’t yours. Choose another one.</p>';return}
      $('#pick').value=form.id;
      if(!form.published){work.innerHTML='<p class="notice">This form is a draft. Publish it in the studio to preview and copy its code.</p>';return}
      if(page==='inter'){
        const id=encodeURIComponent(form.id),frame=iframeCode(form,Object.fromEntries(IFRAME.map(x=>[x[0],x[3]])));
        work.innerHTML=`<div class="dl-cards">${block('Iframe','window-maximize',`Copy the code, paste it into your page’s HTML, then publish your site. <a href="iframe.html?id=${id}">Customize</a>`,frame)}${block('Button','hand-pointer',`Paste where the button should appear. It opens your form in a popup. <a href="button.html?id=${id}">Customize</a>`,buttonCode(form,Object.fromEntries(BUTTON.map(x=>[x[0],x[3]]))))}${block('Direct link','link','Share it in a message, or use it as any link’s address.',url(form))}<iframe class="dl-preview" src="${esc(url(form,true))}" title="Form preview"></iframe></div>`;
      }else{
        work.innerHTML=`<div class="dl-grid"><aside class="panel dl-panel">${controls(list)}</aside><div>${page==='button'?'<div class="card-actions"><button data-view="100%">Desktop</button><button data-view="360px">Mobile</button></div>':''}<iframe class="dl-preview" title="Live preview"></iframe><textarea class="dl-code" readonly></textarea><button class="primary" data-copy>Copy code</button> <button class="secondary" id="save">Download HTML</button></div></div>`;
        const update=()=>{
          const o={};work.querySelectorAll('[data-k]').forEach(e=>o[e.dataset.k]=e.value);
          const code=(page==='iframe'?iframeCode:buttonCode)(form,o);
          work.querySelector('.dl-code').value=code;
          work.querySelector('.dl-preview').srcdoc=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="margin:0;padding:16px">${code}`;
        };
        work.querySelectorAll('[data-k]').forEach(e=>e.oninput=()=>{
          if(e.dataset.k==='style')Object.entries(PRESETS[e.value]||{}).forEach(([k,v])=>work.querySelector(`[data-k="${k}"]`).value=v);
          update();
        });
        work.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const p=work.querySelector('.dl-preview');p.style.width=b.dataset.view;p.style.maxWidth='100%'});
        $('#save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([`<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n${work.querySelector('.dl-code').value}`],{type:'text/html'}));a.download=`devloop-${page}.html`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
        update();
      }
      work.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy((b.closest('section')||work).querySelector('.dl-code').value));
    };
    $('#pick').onchange=e=>{form=forms.find(f=>String(f.id)===e.target.value);draw()};
    draw();
  }catch(e){root.innerHTML=`<p class="notice">Couldn’t load your forms: ${esc(e.message)}</p>`}
}
document.addEventListener('DOMContentLoaded',init);
})();
