import {TYPE_IDS,type TypeId} from './catalog';
import type {Axis} from './analysis';

/** Below this many rounds the report shows the "not enough data" screen instead of a type. */
export const MIN_ROUNDS=5;

/**
 * Estimated share of opportunities in which a participant without the tendency still shows the behaviour.
 * These are starting estimates, not measured values: replace them with averages from real pilot records.
 * pattern_belief has no entry because its baseline is computed exactly (see patternBaseline).
 */
export const BASELINES:Record<Exclude<TypeId,'pattern_belief'>,number>={
 loss_chasing:.3,
 reward_escalation:.3,
 impulse_reaction:.15,
 illusion_of_control:.1,
 sensation_seeking:.15,
};

/** Equal weights keep the comparison fair. Raise one (e.g. 1.2) only to deliberately favour that type. */
export const WEIGHTS:Record<TypeId,number>={
 loss_chasing:1,
 impulse_reaction:1,
 illusion_of_control:1,
 pattern_belief:1,
 reward_escalation:1,
 sensation_seeking:1,
};

/** Extra pseudo-opportunities that shrink scores built on very few opportunities. */
export const SHRINK=2;

function choose(n:number,k:number){let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r;}

/** pattern_belief counts max(follow, oppose); with streak-blind 50/50 colour choices that max is already above n/2. */
export function patternBaseline(n:number){
 if(!n)return {mean:0,sd:.5};
 let mean=0,square=0;
 for(let k=0;k<=n;k++){const p=choose(n,k)/2**n,x=Math.max(k,n-k);mean+=p*x;square+=p*x*x;}
 return {mean,sd:Math.sqrt(Math.max(square-mean*mean,.25))};
}

/** How far each behaviour count sits above what a participant without the tendency would show, in noise units. */
export function typeScores(axes:Record<TypeId,Axis>):Record<TypeId,number>{
 const scores={} as Record<TypeId,number>;
 for(const id of TYPE_IDS){
  const {count,opportunities:n}=axes[id];
  if(id==='pattern_belief'){
   const {mean,sd}=patternBaseline(n);
   scores[id]=WEIGHTS[id]*(count-mean)/(sd*Math.sqrt((n+SHRINK)/Math.max(n,1)));
  }else{
   const b=BASELINES[id];
   scores[id]=WEIGHTS[id]*(count-b*n)/Math.sqrt((n+SHRINK)*b*(1-b));
  }
 }
 return scores;
}

/**
 * Always one closest type once there is enough data: no mixed or "no clear trait" outcome.
 * Ties go to the type with more observed behaviour, then to catalogue order, so the same record always gives the same type.
 */
export function chooseType(axes:Record<TypeId,Axis>,totalRounds:number):TypeId|null{
 if(totalRounds<MIN_ROUNDS)return null;
 const scores=typeScores(axes);
 return [...TYPE_IDS].sort((a,b)=>scores[b]-scores[a]||axes[b].count-axes[a].count||TYPE_IDS.indexOf(a)-TYPE_IDS.indexOf(b))[0];
}
