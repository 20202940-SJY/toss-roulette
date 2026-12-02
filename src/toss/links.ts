export type Platform = 'ios' | 'android' | 'desktop' | 'unknown';
export type MobilePlatform = 'ios' | 'android';
export type FeatureId = 'family' | 'allowance' | 'alert' | 'report';
export type AppDestination = 'app-home' | 'app-feature';
export interface DeviceProof {
  checkedAt: string;
  evidence: string;
  destination: AppDestination;
}
export interface AppTarget {
  url: string;
  sourceUrl: string | null;
  expectedDestination: AppDestination;
  verified: Partial<Record<MobilePlatform, DeviceProof>>;
}
export interface TossFeature {
  id: FeatureId;
  name: string;
  detail: string;
  usageNote?: string;
  guideUrl: string;
  guideLabel: string;
  webKind: 'web-guide' | 'web-report';
  app?: AppTarget;
  instructions: string[];
}
export interface TossCatalog {
  home: AppTarget;
  features: Record<FeatureId, TossFeature>;
}

// Source confirmation and device confirmation are deliberately separate.
// General home links are reference data only and must never become product actions.
// Never promote device verification from a browser user-agent or redirect alone.
export const TOSS_CATALOG: TossCatalog = {
  home: {
    url: 'https://toss.im/_m/zdUgXycm', sourceUrl: 'https://toss.im/',
    expectedDestination: 'app-home', verified: {},
  },
  features: {
    family: {
      id: 'family', name: '가족 보안 지킴이',
      detail: '등록한 가족의 의심 거래를 함께 확인하는 기능이에요. 이용 대상과 연결 방법을 먼저 확인해 주세요.',
      guideUrl: 'https://toss.im/tossfeed/article/toss-guide-safety',
      guideLabel: '가족 보안 지킴이 알아보기', webKind: 'web-guide',
      app: {url:'https://toss.im/_m/P1aoWlA',sourceUrl:'https://toss.im/tossfeed/article/toss-guide-safety',expectedDestination:'app-feature',verified:{ios:{checkedAt:'2026-12-02',evidence:'docs/TOSS_LINKS.md#iphone-confirmation',destination:'app-feature'}}},
      instructions: ['토스 앱 → 전체 → ‘가족 보안 지킴이’ 검색'],
    },
    allowance: {
      id:'allowance', name:'용돈기입장', detail:'돈을 어디에 얼마나 썼는지 돌아볼 수 있어요.',
      guideUrl:'https://toss.im/service/teenagers',guideLabel:'용돈기입장 알아보기',webKind:'web-guide',
      instructions: [],
    },
    alert: {
      id:'alert',name:'도박 의심 계좌 송금 알림',detail:'도박 의심 계좌로 송금하려 할 때 토스가 알려줘요.',
      usageNote:'이 알림은 토스가 의심 계좌로 판단한 곳에 송금하려 할 때 표시돼요.',
      guideUrl:'https://toss.im/stop-gambling',guideLabel:'송금 알림 안내 보기',webKind:'web-guide',instructions:[],
    },
    report: {
      id:'report',name:'불법도박 계좌 신고',detail:'불법도박에 쓰이는 것으로 의심되는 토스뱅크 계좌를 신고할 수 있어요.',
      guideUrl:'https://www.tossbank.com/stopgambling',guideLabel:'신고 페이지 열기',webKind:'web-report',instructions:[],
    },
  },
};

export function isOfficialTossUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port
      && ['toss.im','www.tossbank.com','tossbank.com'].includes(url.hostname);
  } catch { return false; }
}

export function visitorPlatform(nav: Pick<Navigator,'userAgent'|'platform'|'maxTouchPoints'> | undefined = typeof navigator === 'undefined' ? undefined : navigator): Platform {
  if (!nav) return 'unknown';
  if (/iPhone|iPad|iPod/i.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(nav.userAgent)) return 'android';
  return /Windows|Macintosh|Linux/i.test(nav.userAgent) ? 'desktop' : 'unknown';
}
