import {TOSS_CATALOG, isOfficialTossUrl, type AppTarget, type FeatureId, type Platform, type TossCatalog} from './links';
export interface TossAction {
  href: string;
  label: string;
  kind: 'app-entry' | 'app-home' | 'app-feature' | 'web-guide' | 'web-report';
}
function verifiedAction(target: AppTarget | undefined, platform: Platform, name?: string): TossAction | null {
  if (!target || (platform !== 'ios' && platform !== 'android')) return null;
  const proof = target.verified[platform];
  if (!proof || !/^\d{4}-\d{2}-\d{2}$/.test(proof.checkedAt) || !proof.evidence.trim()
    || !target.sourceUrl || !isOfficialTossUrl(target.sourceUrl) || !isOfficialTossUrl(target.url)) return null;
  if (proof.destination === 'app-feature' && (!name || target.expectedDestination !== 'app-feature')) return null;
  return {href:target.url,kind:proof.destination,label:proof.destination === 'app-feature' ? `토스에서 ${name} 열기` : '토스 앱 열기'};
}
function officialAppEntry(target: AppTarget, platform: Platform): TossAction | null {
  if(platform!=='ios'||target.expectedDestination!=='app-home'||!target.sourceUrl
    ||!isOfficialTossUrl(target.sourceUrl)||!isOfficialTossUrl(target.url))return null;
  // Official app/install entry only; do not manufacture an OS-specific destination proof.
  return {href:target.url,label:'토스 앱 열기',kind:'app-entry'};
}
export function resolveTossAction(featureId: FeatureId, platform: Platform, catalog: TossCatalog = TOSS_CATALOG) {
  if (!Object.hasOwn(catalog.features, featureId)) throw new Error('Unknown Toss feature');
  const feature = catalog.features[featureId];
  if (!isOfficialTossUrl(feature.guideUrl)) throw new Error('Invalid official guide URL');
  const appAction = verifiedAction(feature.app, platform, feature.name) ?? verifiedAction(catalog.home, platform)
    ?? (featureId==='alert' ? officialAppEntry(catalog.home,platform) : null);
  const guide: TossAction = {href:feature.guideUrl,label:feature.guideLabel,kind:feature.webKind};
  const hasFeatureRoute = appAction?.kind === 'app-feature'
    || appAction?.kind === 'app-home' && feature.instructions.some(line=>line.trim().length>0);
  const primary = appAction && (featureId==='alert'&&platform==='ios'
    || (featureId==='family'||featureId==='allowance')&&hasFeatureRoute) ? appAction : guide;
  return {primary,appAction,guideUrl:feature.guideUrl,instructions:appAction ? [...feature.instructions] : []};
}
