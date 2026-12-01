import { amountChoices, WHEEL } from '../roulette';
import { TYPE_IDS, type TypeId } from './catalog';
import { visibleThroughout, type AnalysisRecord } from './record';
export interface Axis {count:number;opportunities:number;value:number|null}
export interface Evidence {id:string;typeId:TypeId|null;roundIds:number[];role:'shaken'|'held'|'counter';text:string}
export interface Observations {axes:Record<TypeId,Axis>;candidates:TypeId[];evidence:Evidence[];totalRounds:number}
export function observe(r:AnalysisRecord):Observations {
 const axes=Object.fromEntries(TYPE_IDS.map(id=>[id,{count:0,opportunities:0,value:null}])) as Record<TypeId,Axis>;
 const evidence:Evidence[]=[];
 const add=(typeId:TypeId|null,roundIds:number[],role:Evidence['role'],text:string)=>evidence.push({id:`${typeId??'general'}:${roundIds.join('-')}:${role}`,typeId,roundIds,role,text});
 const colorOpps:Array<{a:number;b:number;c:number;follow:boolean}>=[];
 const rounds=r.rounds;
 rounds.forEach((current,i)=>{
  const prev=rounds[i-1];
  if(prev && prev.resultSeenAt!==null && prev.resultSeenAt<=current.controlsEnabledAt){
   const type=prev.after<prev.before?'loss_chasing':'reward_escalation';
   const raised=current.stake>prev.stake;
   const canRaise=amountChoices(current.before).some(a=>a<=current.before&&a>prev.stake);
   if(canRaise){
    axes[type].opportunities++;
    if(raised){axes[type].count++;add(type,[prev.id,current.id],'shaken',`${prev.id}회 ${type==='loss_chasing'?'불일치':'일치'} 뒤 ${current.id}회에 가상 금액을 높였어요.`);}
    else add(type,[prev.id,current.id],'counter',`${prev.id}회 결과 뒤 가상 금액을 높이지 않았어요.`);
   }
   if(canRaise&&prev.after<prev.before&&!raised)add(null,[prev.id,current.id],'held',`${prev.id}회 불일치 뒤에도 가상 금액을 높이지 않았어요.`);
   const start=Math.max(prev.resultSeenAt,current.controlsEnabledAt);
   if(current.submittedAt<=45000 && visibleThroughout(r,start,current.submittedAt)){
    axes.impulse_reaction.opportunities++;
    if(current.submittedAt-start<=1500){axes.impulse_reaction.count++;add('impulse_reaction',[prev.id,current.id],'shaken',`${current.id}회에 선택이 가능해진 뒤 1.5초 안에 다음 결과를 확인했어요.`);}
    else {add('impulse_reaction',[current.id],'counter',`${current.id}회에는 다음 선택까지 1.5초 넘게 시간을 두었어요.`);add(null,[current.id],'held',`${current.id}회에는 선택 사이에 잠시 시간을 두었어요.`);}
   }
  }
  if(current.mode==='number'){
   axes.illusion_of_control.opportunities++;
   let last:number|null=null,changes=0;
   for(const e of r.events.filter(e=>e.round===current.id)){
    if(e.kind==='mode'||e.kind==='color')last=null;
    if(e.kind==='number'){if(last!==null&&last!==e.value)changes++;last=Number(e.value);}
   }
   if(changes>=2){axes.illusion_of_control.count++;add('illusion_of_control',[current.id],'shaken',`${current.id}회 결과를 확인하기 전에 숫자를 ${changes}번 바꿨어요.`);}
   else add('illusion_of_control',[current.id],'counter',`${current.id}회에는 숫자를 반복해서 바꾸지 않았어요.`);
  }
  axes.sensation_seeking.opportunities++;
  if(current.mode==='number'&&current.stake/current.before>=.5){axes.sensation_seeking.count++;add('sensation_seeking',[current.id],'shaken',`${current.id}회 숫자 선택에 남은 가상 잔액의 절반 이상을 골랐어요.`);}
  else add('sensation_seeking',[current.id],'counter',`${current.id}회에는 숫자에 잔액 절반 이상을 걸지 않았어요.`);
  const prev2=rounds[i-2];
  if(prev2&&prev&&prev2.resultSeenAt!==null&&prev.resultSeenAt!==null&&prev.resultSeenAt<=current.controlsEnabledAt&&prev2.resultSeenAt<prev.resultSeenAt&&current.mode==='color'&&WHEEL[prev2.outcome-1].color===WHEEL[prev.outcome-1].color){
   colorOpps.push({a:prev2.id,b:prev.id,c:current.id,follow:current.choice===WHEEL[prev.outcome-1].color});
  }
 });
 const following=colorOpps.filter(o=>o.follow).length;
 const dominant=following>=colorOpps.length-following;
 axes.pattern_belief.opportunities=colorOpps.length;
 axes.pattern_belief.count=Math.max(following,colorOpps.length-following);
 for(const o of colorOpps)add('pattern_belief',[o.a,o.b,o.c],o.follow===dominant?'shaken':'counter',`${o.a}·${o.b}회에 같은 색이 나온 뒤 ${o.c}회에 ${o.follow?'같은':'다른'} 색을 골랐어요.`);
 for(const id of TYPE_IDS){const axis=axes[id];axis.value=axis.opportunities?axis.count/axis.opportunities:null;}
 const candidates:TypeId[]=[];
 if(rounds.length>=5){
  for(const id of ['loss_chasing','reward_escalation'] as const)if(axes[id].opportunities>=2&&axes[id].count>=2&&axes[id].value!>=.5)candidates.push(id);
  if(axes.impulse_reaction.opportunities>=5&&axes.impulse_reaction.count>=3&&axes.impulse_reaction.value!>=.6)candidates.push('impulse_reaction');
  if(axes.illusion_of_control.count>=2&&axes.illusion_of_control.value!>=.5)candidates.push('illusion_of_control');
  if(axes.pattern_belief.opportunities>=3&&axes.pattern_belief.count>=3&&axes.pattern_belief.value!>=.8)candidates.push('pattern_belief');
  if(rounds.filter(x=>x.mode==='number').length/rounds.length>=.7&&axes.sensation_seeking.count>=2)candidates.push('sensation_seeking');
 }
 return {axes,candidates,evidence,totalRounds:rounds.length};
}
