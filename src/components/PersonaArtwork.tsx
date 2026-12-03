import {useState} from 'react';
import {PersonaIllustration} from './PersonaIllustration';
export function PersonaArtwork({imageId,title}:{imageId:string;title:string}){
 const [imageFailed,setImageFailed]=useState(false);
 return (<div className="mx-auto my-3 flex w-[224px] min-[375px]:w-[232px] max-w-full items-center justify-center">
       {imageFailed?<PersonaIllustration persona="observer"/>:<img src={`/personas/${imageId}.png`} width={imageId==='neutral'?1536:600} height={imageId==='neutral'?1024:470} className="h-auto w-full object-contain" onError={()=>setImageFailed(true)} alt={imageId==='neutral'?'기록을 차분하게 돌아보는 캐릭터':`${title}을 표현한 둥근 캐릭터`}/>}
      </div>);
}
