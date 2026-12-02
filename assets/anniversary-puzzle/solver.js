"use strict";
(() => {
  function tally(data,stock,progress,selected) {
    const costs=data.pictures.map((p,i)=>p.cost.map((n,k)=>n-progress[i][k]));
    const complete=costs.filter(c=>!c.some(Boolean)).length;
    const used=stock.map(()=>0), chosen=[], rewards=new Map(), choices=[];
    function credit(items){
      for(const r of items) {
        const prev=rewards.get(r.id);
        rewards.set(r.id,{...r,amount:(prev?.amount||0)+r.amount});
      }
    }
    data.pictures.forEach((p,i)=>{
      if(!selected.has(p.id)||!costs[i].some(Boolean))return;
      chosen.push(p.id);
      costs[i].forEach((v,k)=>used[k]+=v);
      if(p.choice)choices.push(p);else credit(p.rewards);
    });
    const balance=stock.map((v,k)=>v-used[k]);
    const funded=balance.every(n=>n>=0);
    const bonus=funded&&chosen.length>0&&chosen.length+complete===costs.length;
    if(bonus)credit(data.finalRewards);
    return {costs,complete,used,balance,chosen,funded,bonus,rewards:[...rewards.values()],choices};
  }
  if(typeof module==="object"&&module.exports)module.exports={tally};
  else globalThis.AnniversaryPuzzle={tally};
})();

