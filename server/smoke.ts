import {lossFixture} from '../tests/fixtures';
import {observe} from '../src/domain/analysis';
import {parseRecord} from '../src/domain/record';
import {summarySchema,validateSummary} from '../src/domain/result';
import {groqProvider,DEFAULT_GROQ_MODEL} from './groq';
if(!process.env.GROQ_API_KEY){console.error('GROQ_API_KEY가 서버 환경변수에 준비되지 않았습니다.');process.exitCode=1;}
else {
 const model=process.env.GROQ_MODEL||DEFAULT_GROQ_MODEL;
 try{const obs=observe(parseRecord(lossFixture()));const summary=validateSummary(summarySchema.parse(await groqProvider(process.env.GROQ_API_KEY,model)(obs,AbortSignal.timeout(10000))).summary);console.log(JSON.stringify({liveAPI:'passed',model,typeId:obs.typeId,summaryLength:summary.length}));}
 catch{console.error('합성 기록 AI 검증 실패: 키 권한·모델 접근·네트워크·응답 제한을 확인하세요.');process.exitCode=1;}
}
