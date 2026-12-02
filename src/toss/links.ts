export type Platform = 'ios' | 'android' | 'desktop' | 'unknown';
export type MobilePlatform = 'ios' | 'android';
export type FeatureId = 'family' | 'child_guardian' | 'spending' | 'allowance' | 'study' | 'savings' | 'alert' | 'report';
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
  eligibility?: {summary: string; sourceUrl: string};
  guideUrl: string;
  guideLabel: string;
  webKind: 'web-guide' | 'web-report';
  app?: AppTarget;
  instructions: string[];
}

// Exact CTA published by Toss; do not accept arbitrary OneLink routes or fallbacks.
export const SPENDING_APP_URL='https://toss.onelink.me/3563614660?pid=tossfeed&c=tossfeed_total_brand&is_retargeting=true&af_adset=2019-10-28_timeline&af_dp=supertoss%3A%2F%2Ftimeline';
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
      eligibility: {summary:'가족 연결이 필요한 서비스예요. 청소년의 가입 나이와 동의 조건은 앱에서 확인해 주세요.',sourceUrl:'https://toss.im/tossfeed/article/toss-guide-safety'},
      guideUrl: 'https://toss.im/tossfeed/article/toss-guide-safety',
      guideLabel: '가족 보안 지킴이 알아보기', webKind: 'web-guide',
      app: {url:'https://toss.im/_m/P1aoWlA',sourceUrl:'https://toss.im/tossfeed/article/toss-guide-safety',expectedDestination:'app-feature',verified:{ios:{checkedAt:'2026-12-02',evidence:'docs/TOSS_LINKS.md#iphone-confirmation',destination:'app-feature'}}},
      instructions: ['토스 앱 → 전체 → ‘가족 보안 지킴이’ 검색'],
    },
    child_guardian: {
      id:'child_guardian',name:'우리 아이 지킴이',
      detail:'자녀에게 도박 등 의심 거래가 감지되면 등록된 법정대리인에게 위험 유형과 발생 일시를 알려줘요.',
      eligibility:{summary:'토스 유스 서비스를 이용하는 자녀와 등록된 법정대리인을 위한 기능이에요. 만 14세 미만 자녀는 법정대리인의 동의가 필요해요.',sourceUrl:'https://support.toss.im/faq/25724'},
      guideUrl:'https://support.toss.im/faq/25724',guideLabel:'우리 아이 지킴이 공식 안내 보기',webKind:'web-guide',
      instructions:['공식 이용 경로: 토스 앱 → 전체 → ‘아이 지킴이’ 검색 → 우리 아이 지킴이 → 알림 받기'],
    },
    spending: {
      id:'spending',name:'내 소비',detail:'쓴 돈을 실제 내역으로 확인하고 다음 지출을 천천히 결정해 봐요.',
      eligibility:{summary:'유스카드 이용자는 결제 내역을 볼 수 있어요. 다른 계좌·카드 내역은 연결 상태와 서비스 이용 조건에 따라 달라져요.',sourceUrl:'https://support.toss.im/faq/3925'},
      guideUrl:'https://support.toss.im/faq/3925',guideLabel:'내 소비 이용 안내 보기',webKind:'web-guide',
      app:{url:SPENDING_APP_URL,sourceUrl:'https://toss.im/tossfeed/article/toss-user-interview-timeline',expectedDestination:'app-feature',verified:{ios:{checkedAt:'2026-12-02',evidence:'docs/TOSS_LINKS.md#iphone-spending-confirmation',destination:'app-feature'}}},
      instructions:[],
    },
    allowance: {
      id:'allowance', name:'용돈기입장', detail:'돈을 어디에 얼마나 썼는지 돌아볼 수 있어요.',
      guideUrl:'https://toss.im/service/teenagers',guideLabel:'용돈기입장 알아보기',webKind:'web-guide',
      eligibility:{summary:'어린이·청소년용 서비스예요. 토스 가입과 연령별 이용 조건을 확인해 주세요.',sourceUrl:'https://toss.im/service/teenagers'},
      instructions: [],
    },
    study: {
      id:'study',name:'머니 스터디카페',detail:'돈과 경제에 대한 기초를 청소년 눈높이의 콘텐츠로 배워요.',
      eligibility:{summary:'만 7~18세 틴즈를 위한 금융교육 서비스예요.',sourceUrl:'https://toss.im/tossfeed/article/teens'},
      guideUrl:'https://toss.im/service/teenagers',guideLabel:'청소년 금융교육 공식 소개 보기',webKind:'web-guide',instructions:[],
    },
    savings: {
      id:'savings',name:'해냄 저금통',detail:'목표 금액을 정하고 차근차근 모으는 습관을 만들어요.',
      eligibility:{summary:'미성년자를 위한 저금통이에요. 법정대리인과 함께 모으려면 연동이 필요해요.',sourceUrl:'https://support.toss.im/faq/5627'},
      guideUrl:'https://support.toss.im/faq/5627',guideLabel:'해냄 저금통 공식 안내 보기',webKind:'web-guide',instructions:[],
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
      && ['toss.im','support.toss.im','www.tossbank.com','tossbank.com'].includes(url.hostname);
  } catch { return false; }
}

export function isOfficialTossAppUrl(value:string):boolean {
  return isOfficialTossUrl(value) || value===SPENDING_APP_URL;
}

export function visitorPlatform(nav: Pick<Navigator,'userAgent'|'platform'|'maxTouchPoints'> | undefined = typeof navigator === 'undefined' ? undefined : navigator): Platform {
  if (!nav) return 'unknown';
  if (/iPhone|iPad|iPod/i.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(nav.userAgent)) return 'android';
  return /Windows|Macintosh|Linux/i.test(nav.userAgent) ? 'desktop' : 'unknown';
}
