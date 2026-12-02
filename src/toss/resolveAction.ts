import {TOSS_CATALOG, isOfficialTossUrl, isOfficialTossAppUrl, type AppTarget, type FeatureId, type Platform, type TossCatalog} from './links';
export interface TossAction {
  href: string;
  label: string;
  kind: 'app-feature' | 'web-guide' | 'web-report';
}
function verifiedAction(target: AppTarget | undefined, platform: Platform, name?: string): TossAction | null {
  if (!target || (platform !== 'ios' && platform !== 'android')) return null;
  const proof = target.verified[platform];
  if (!proof || !/^\d{4}-\d{2}-\d{2}$/.test(proof.checkedAt) || !proof.evidence.trim()
    || !target.sourceUrl || !isOfficialTossUrl(target.sourceUrl) || !isOfficialTossAppUrl(target.url)) return null;
  if (!name || proof.destination !== 'app-feature' || target.expectedDestination !== 'app-feature') return null;
  return {href:target.url,kind:'app-feature',label:`토스에서 ${name} 열기`};
}
export function resolveTossAction(featureId: FeatureId, platform: Platform, catalog: TossCatalog = TOSS_CATALOG) {
  if (!Object.hasOwn(catalog.features, featureId)) throw new Error('Unknown Toss feature');
  const feature = catalog.features[featureId];
  if (!isOfficialTossUrl(feature.guideUrl)) throw new Error('Invalid official guide URL');
  const appAction = verifiedAction(feature.app, platform, feature.name);
  const guide: TossAction = {href:feature.guideUrl,label:feature.guideLabel,kind:feature.webKind};
  const primary = appAction ?? guide;
  return {primary,appAction,guideUrl:feature.guideUrl,instructions:[...feature.instructions]};
}
