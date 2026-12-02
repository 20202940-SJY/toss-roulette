import {TYPE_IDS,TYPES,type TypeId} from '../domain/catalog';
import type {Observations} from '../domain/analysis';
export function AnalysisRadar({observations,selectedAxis,onSelectAxis}:{observations:Observations;selectedAxis:TypeId;onSelectAxis:(id:TypeId)=>void}){
 const selected=TYPE_IDS.indexOf(selectedAxis),axes=TYPE_IDS.map(id=>observations.axes[id]);
 const point=(i:number,value:number)=>{const a=(i*60-90)*Math.PI/180;return `${150+Math.cos(a)*90*value},${125+Math.sin(a)*90*value}`;};
 const active=axes[selected];
 return <section aria-label="여섯 가지 선택 기록"><h3 className="font-bold">어떤 선택을 했을까요?</h3><p className="mt-1 text-xs leading-5 text-report-muted">축을 누르면 횟수를 볼 수 있어요. 유형 확률이 아닌 관찰 빈도예요.</p>
 <svg viewBox="0 0 300 250" className="w-full max-w-[320px] mx-auto" role="img" aria-label="여섯 축 관찰 빈도 그래프. 자세한 수치는 아래 버튼에서 확인할 수 있어요.">
  {[.25,.5,.75,1].map(v=><polygon key={v} points={TYPE_IDS.map((_,i)=>point(i,v)).join(' ')} fill="none" stroke="#e5e8eb"/>)}
  {TYPE_IDS.map((_,i)=><line key={i} x1="150" y1="125" x2={point(i,1).split(',')[0]} y2={point(i,1).split(',')[1]} stroke="#e5e8eb"/>)}
  {axes.every(a=>a.value!==null)&&<polygon points={axes.map((a,i)=>point(i,a.value!)).join(' ')} fill="#3182f62b" stroke="#3182f6" strokeWidth="2"/>}
  {axes.map((a,i)=>a.value===null?null:<circle key={i} cx={point(i,a.value).split(',')[0]} cy={point(i,a.value).split(',')[1]} r="4" fill="#3182f6"/>)}
  {TYPE_IDS.map((id,i)=>{const [x,y]=point(i,1.25).split(',');return <text key={id} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill="#6b7684" fontSize="10">{['손실 뒤','빠른 선택','숫자 변경','연속 색상','성공 뒤','큰 금액'][i]}</text>;})}
 </svg>
 <div className="grid grid-cols-2 gap-2">{TYPE_IDS.map((id,i)=><button key={id} aria-pressed={selected===i} onClick={()=>onSelectAxis(id)} className={`min-h-11 rounded-xl px-2 text-xs font-semibold ${selected===i?'bg-report-soft text-report-link':'bg-report-bg text-report-muted'}`}>{TYPES[id].axis}</button>)}</div>
 <p role="status" className="mt-3 rounded-xl bg-report-bg p-3 text-sm leading-6">{TYPES[TYPE_IDS[selected]].axis}: {active.value===null?'관찰할 기회가 없었어요.':`${active.opportunities}번의 관찰 기회 중 ${active.count}번 있었어요.`}</p>
 </section>;
}
