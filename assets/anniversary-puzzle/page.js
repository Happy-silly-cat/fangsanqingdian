(() => {
  "use strict";
  const data=anniversaryPuzzleData,{materials,pictures,finalRewards,start,lightEnd,end}=data;
  const root="assets/anniversary-puzzle/",key="anniv-puzzle-"+start;
  const $=id=>document.getElementById(id);
  function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
  function art(file){const img=el("img");img.src=root+file;img.alt="";return img;}
  function tone(m){const n=el("span",m.name);n.dataset.q=m.quality;return n;}
  function rewardList(target,items){
    target.replaceChildren(...items.map(r=>{const n=el("span",null,"reward");n.append(art("rewards/"+r.icon),el("span",r.name+" ×"+r.amount.toLocaleString("zh-CN")));return n;}));
  }
  const date=s=>new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",month:"numeric",day:"numeric"}).format(s*1000);
  $("schedule").textContent="十三周年 · 点亮 "+date(start)+" 至 "+date(lightEnd)+" · 领奖截至 "+date(end);
  rewardList($("final"),finalRewards);
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
  function restore(n,max){return Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;}
  const stock=materials.map((_,k)=>restore(saved.stock?.[k],99999));
  const progress=pictures.map((p,i)=>p.cost.map((n,k)=>restore(saved.progress?.[i]?.[k],n)));
  const selected=new Set(Array.isArray(saved.selected)?pictures.map(p=>p.id).filter(id=>saved.selected.includes(id)):[]);
  function persist(){try{localStorage.setItem(key,JSON.stringify({stock,progress,selected:[...selected]}));}catch{}}
  function field(label,value,max,change){
    const n=el("input");n.type="number";n.inputMode="numeric";n.min=0;n.max=max;n.step=1;n.value=value;n.setAttribute("aria-label",label);
    n.oninput=()=>{if(n.validity.valid)change(Number(n.value));refresh();};
    n.onblur=()=>{if(!n.value&&!n.validity.badInput)n.value=0;};return n;
  }
  const balances=materials.map((m,k)=>{
    const label=el("label"),bal=el("span",null,"balance");
    label.append(art(m.icon),tone(m),field("已有"+m.name,stock[k],99999,v=>{stock[k]=v;}),bal);$("bag").append(label);return bal;
  });
  const rows=pictures.map((p,i)=>{
    const row=el("div",null,"picture"),line=el("div",null,"picture-line"),name=el("div",null,"pic-name"),label=el("label");
    const check=el("input");check.type="checkbox";check.setAttribute("aria-label","选择"+p.name);
    check.onchange=()=>{if(check.checked)selected.add(p.id);else selected.delete(p.id);refresh();};
    label.append(check,art(p.art),el("b",p.name));name.append(label);
    const open=el("button","已有进度","progress-toggle"),editor=el("div",null,"edit");editor.hidden=true;
    open.setAttribute("aria-expanded","false");editor.id="edit-"+p.id;open.setAttribute("aria-controls",editor.id);
    open.onclick=()=>{editor.hidden=!editor.hidden;open.setAttribute("aria-expanded",String(!editor.hidden));};name.append(open);
    const cost=el("div",null,"requirements"),chips=el("div",null,"chips"),note=el("small",null,"short");cost.append(chips,note);
    const prizes=el("div",null,"reward-list");rewardList(prizes,p.rewards);
    line.append(name,cost,prizes);row.append(line,editor);$("atlas").append(row);
    const head=el("strong"),fields=el("div",null,"edits"),actions=el("div",null,"actions");
    const inputs=p.cost.map((max,k)=>{
      const m=materials[k],l=el("label"),n=field(p.name+"已点亮"+m.name,progress[i][k],max,v=>{progress[i][k]=v;});
      n.disabled=!max;l.append(tone(m),n);fields.append(l);return n;
    });
    function mark(full){progress[i]=p.cost.map(n=>full?n:0);inputs.forEach((n,k)=>n.value=progress[i][k]);refresh();}
    const all=el("button","整张已亮"),clear=el("button","清除本图进度");
    all.onclick=()=>mark(true);clear.onclick=()=>mark(false);actions.append(all,clear);editor.append(head,fields,actions);
    return {row,check,chips,note,head};
  });
  function refresh(){
    const s=AnniversaryPuzzle.tally(data,stock,progress,selected),valid=!document.querySelector("input:invalid");
    rows.forEach(({row,check,chips,note,head},i)=>{
      const p=pictures[i],c=s.costs[i],done=!c.some(Boolean);
      if(done)selected.delete(p.id);
      const picked=selected.has(p.id);
      const shortage=c.map((n,k)=>n>0&&n>s.balance[k]?materials[k].name+" ×"+(n-s.balance[k]):null).filter(Boolean);
      check.checked=picked;check.disabled=!picked&&(!valid||done||!s.funded||shortage.length>0);
      row.classList.toggle("picked",picked);chips.replaceChildren();
      c.forEach((n,k)=>{
        if(!n)return;const m=materials[k],chip=el("span",null,"chip");chip.title=m.name+" ×"+n;chip.setAttribute("aria-label",chip.title);
        chip.append(art(m.icon),el("span","×"+n));chips.append(chip);
      });
      head.textContent="已点亮 "+(24-c.reduce((a,b)=>a+b,0))+" / 24 格";
      note.textContent=done?"已点亮":picked||!valid||!stock.some(Boolean)||!s.funded||!shortage.length?"":"缺 "+shortage.join("、");
    });
    balances.forEach((b,k)=>{
      const n=s.balance[k];b.textContent=!valid?"剩余 —":n<0?"缺 "+(-n):"剩余 "+n;b.classList.toggle("low",valid&&n<0);
    });
    const count=s.chosen.length;
    $("complete").textContent="已有 "+s.complete+" / 13 张";
    $("clear-selection").disabled=!count;
    $("status").textContent=!valid?"请输入有效的非负整数。":!s.funded?"库存不足，请调整材料数量或取消部分拼图。":"已选 "+count+" 张";
    $("status").classList.toggle("low",!valid||!s.funded);
    $("selected-names").textContent=pictures.filter(p=>selected.has(p.id)).map(p=>p.name).join("、");
    const total=$("total-rewards");
    if(valid&&s.funded&&count){
      rewardList(total,s.rewards);
      for(const p of s.choices){const group=el("div",p.name+" 自选一项：");const list=el("div",null,"reward-list");rewardList(list,p.rewards);group.append(list);total.append(group);}
    }else total.textContent=count?"材料未满足，暂不计入奖励。":"尚未选择拼图";
    $("bonus-state").textContent=s.complete===pictures.length?"已集齐":valid&&s.bonus?"本次达成，已计入":"未达成";
    if(valid)persist();
  }
  $("clear-selection").onclick=()=>{selected.clear();refresh();};
  refresh();
})();

