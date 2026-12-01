import {lossFixture} from '../tests/fixtures';
import {observe} from '../src/domain/analysis';
import {parseRecord} from '../src/domain/record';
import {validateModelResult} from '../src/domain/result';
import {openAIProvider} from './openai';
if(!process.env.OPENAI_API_KEY){console.error('OPENAI_API_KEY가 서버 환경변수에 준비되지 않았습니다.');process.exitCode=1;}
else {
 const model=process.env.OPENAI_MODEL||'gpt-6.2-sol';
 try{const obs=observe(parseRecord(lossFixture()));const output=validateModelResult(await openAIProvider(process.env.OPENAI_API_KEY,model)(obs,AbortSignal.timeout(10000)),obs);console.log(JSON.stringify({liveAPI:'passed',model,status:output.status,typeIds:output.typeIds}));}
 catch{console.error('합성 기록 AI 검증 실패: 키 권한·모델 접근·네트워크·응답 제한을 확인하세요.');process.exitCode=1;}
}
