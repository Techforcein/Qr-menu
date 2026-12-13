(()=>{'use strict';
const LOGO='https://i.ibb.co/zHn4Z9mk/Picsart-26-12-13-12-41-29-075.png';
const toast=window.dlToast=m=>{const t=document.createElement('div');t.className='dl-toast';t.setAttribute('role','status');t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3500)};

function brand(){
  document.querySelectorAll('link[rel="icon"]').forEach(x=>x.remove());
  document.head.insertAdjacentHTML('beforeend',`<link rel="icon" href="${LOGO}">`);
  const a=document.querySelector('.brand');
  if(a)a.innerHTML=`<img src="${LOGO}" alt="" class="dl-logo"> Devloop`;
  document.title=document.title.replace(/Starter|PageForge/g,'Devloop');
  if(!/Devloop/.test(document.title))document.title+=' | Devloop';
  const fix=el=>{if(el&&/Starter|STARTER/.test(el.textContent))el.textContent=el.textContent.replace(/Starter/g,'Devloop').replace(/STARTER/g,'DEVLOOP')};
  const auth=document.getElementById('authMessage');
  fix(document.querySelector('.eyebrow'));fix(auth);
  if(auth)new MutationObserver(()=>fix(auth)).observe(auth,{childList:true});
}

const GROUPS=[
 ['Manage',[['open','Open','up-right-from-square'],['edit','Edit','pen'],['responses','Responses','inbox'],['analytics','Analytics','chart-line']]],
 ['Share and integrate',[['copy','Copy link','link'],['iframe','Iframe','window-maximize'],['button','Button','hand-pointer'],['inter','Integration','plug']]],
 ['Project actions',[['duplicate','Duplicate','copy'],['publish','Publish','globe'],['delete','Delete','trash']]]
];

function studio(){
  const list=document.getElementById('formList');if(!list)return;
  window.alert=toast;
  const close=()=>document.querySelectorAll('.dl-menu').forEach(m=>m.hidden=true);
  document.addEventListener('click',e=>{if(!e.target.closest('.dl-more,.dl-menu'))close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  let run=0;
  async function enhance(){
    const mine=++run,db=window.pfDb;
    const {data:{user}}=await db.auth.getUser();if(!user)return;
    // Same query and order as contact-studio.js, so cards line up with rows
    const {data,error}=await db.from('contact_forms').select('id,title,published').eq('owner_id',user.id).order('updated_at',{ascending:false});
    if(mine!==run)return;
    if(error)return toast(error.message);
    list.querySelectorAll('.form-card').forEach((card,i)=>{
      const f=data[i],old=card.querySelector('.card-actions');
      if(!f||!old||card.querySelector('.dl-more')||card.querySelector('h3').textContent!==f.title)return;
      old.hidden=true;
      const more=document.createElement('button'),menu=document.createElement('div');
      more.className='secondary dl-more';more.innerHTML='<i class="fas fa-ellipsis"></i> Actions';
      menu.className='dl-menu';menu.hidden=true;
      menu.innerHTML=GROUPS.map(([g,items])=>`<div><small>${g}</small>${items.map(([k,label,ic])=>`<button data-k="${k}"><i class="fas fa-${ic}"></i>${k==='publish'&&f.published?'Unpublish':label}</button>`).join('')}</div>`).join('');
      more.onclick=()=>{const was=menu.hidden;close();menu.hidden=!was};
      menu.onclick=e=>{
        const k=e.target.closest('button')?.dataset.k;if(!k)return;close();
        const id=encodeURIComponent(f.id);
        if(k==='open'){f.published?window.open('contact-public.html?id='+id,'_blank','noopener'):toast('Publish this form before opening it.')}
        else if(['iframe','button','inter'].includes(k))location.href=`${k}.html?id=${id}`;
        else{
          old.querySelector(`[data-act="${k==='analytics'?'responses':k}"]`).click();
          if(k==='analytics')window.scrollTo({top:0,behavior:'smooth'});
          if(k==='copy'&&!f.published)setTimeout(()=>toast('This link will work after you publish.'),600);
        }
      };
      card.append(more,menu);
    });
  }
  new MutationObserver(enhance).observe(list,{childList:true});
  enhance();
}

document.addEventListener('DOMContentLoaded',()=>{
  brand();studio();
  if(new URLSearchParams(location.search).get('embed')==='1')document.body.classList.add('dl-embed');
});
})();
