import type {ReportRecommendation} from '../reportProtection';
import {ProtectionFeature} from './ProtectionFeature';
export function TossProtectionAction({recommendation}:{recommendation:ReportRecommendation}){
 return <ProtectionFeature id={recommendation.id} reason={recommendation.reason}/>;
}
