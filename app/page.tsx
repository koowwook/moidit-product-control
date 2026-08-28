'use client';

import { useMemo, useState } from 'react';

type StatusKey = 'ready' | 'qa' | 'dev' | 'handoff' | 'design' | 'decision';
type Feature = {
  id: string;
  icon: string;
  area: string;
  title: string;
  summary: string;
  status: StatusKey;
  product: string;
  scope: string;
  owners: string[];
  next: string;
  updated: string;
  decisions: string[];
  excluded: string[];
  doc: string;
  url?: string;
  webLabel?: string;
  spec?: OperatingSpec;
};

type OperatingSpec = {
  title: string;
  purpose: string;
  entryPoints: string[];
  questions: { question: string; answer: string; condition: string; usedFor: string }[];
  reuse: { feature: string; rule: string }[];
  optional: string[];
  notAsked: string[];
  skipped: string[];
  updates: string[];
};

type DecisionMap = {
  id: string;
  icon: string;
  title: string;
  short: string;
  areas: string[];
  why: string;
  decisions: string[];
  impacts: string[];
  open: string;
  source: string;
};

const statusMeta: Record<StatusKey, { label: string; short: string; order: number }> = {
  ready: { label: '베타 준비', short: '준비 완료', order: 6 },
  qa: { label: '검수 중', short: '검수 중', order: 5 },
  dev: { label: '개발 중', short: '개발 중', order: 4 },
  handoff: { label: '개발자 전달', short: '전달 완료', order: 3 },
  design: { label: '설계 확정', short: '설계 확정', order: 2 },
  decision: { label: '결정 필요', short: '결정 필요', order: 1 },
};

const features: Feature[] = [
  {
    id: 'onboarding', icon: '👋', area: '시작·공통', title: '가입·최초 온보딩',
    summary: '처음 온 사용자가 앱의 목적을 이해하고 첫 기록까지 도달하는 시작 흐름', status: 'qa', product: '제품 결정 확정', scope: '9월 베타', owners: ['대표', '아내', '개발자'], next: '실기기에서 가입→첫 기록 완료율 확인', updated: '08.18',
    decisions: ['필수 질문과 선택 질문을 나눠 진입 부담을 낮춤', '기능 설명은 한 번에 몰지 않고 실제 첫 사용 때 안내', '가입→첫 기록→AI 답변 도달률 80%가 베타 합격선'],
    excluded: ['긴 튜토리얼 강제 시청', '베타 전 불필요한 선택 정보 수집'], doc: '기능별첫사용가이드 v1.0 · 온보딩 3층체계 v1.1',
  },
  {
    id: 'life-profile', icon: '🏡', area: '시작·공통', title: '공통 생활 프로필',
    summary: '가구원·생애주기·맞벌이 여부를 여러 기능이 함께 쓰는 공통 정보', status: 'handoff', product: '결정·델타 명세 확정', scope: '가계뷰 선행', owners: ['대표', '아내', '보라', '개발자'], next: '마이그레이션 번호 확정 후 함께 반영', updated: '08.21',
    decisions: ['가계뷰·통계청 비교·카테고리 온보딩이 같은 프로필을 사용', '사용자가 직접 입력한 값만 사용하며 앱이 추정하지 않음', '커뮤니티를 쓰지 않아도 가계부·자산·통계는 정상 이용'],
    excluded: ['지역 정보', '연속 기록 정보', '소득으로 사용자 순위 매기기'], doc: '15_공통생활프로필/00_공통생활프로필_델타명세_v1_260821.md',
    spec: {
      title: '공통 생활 프로필 — 실제 동작 명세',
      purpose: '가입 때 생활정보를 한꺼번에 받지 않습니다. 사용자가 개인화 기능을 처음 쓰려 할 때 한 번만 묻고, 그 답을 세 기능이 같은 기준으로 재사용합니다.',
      entryPoints: ['통계청 비교의 “나와 비슷한 가구와 비교하기”', '카테고리 설정의 “내 생활에 맞는 카테고리 추천받기”', '커뮤니티의 또래 보기·또래 배지·우리끼리 기능'],
      questions: [
        { question: '연령대가 어떻게 되나요?', answer: '14~39세 · 40대 · 50대 · 60세 이상', condition: '항상', usedFor: '통계청 비교 그룹축 · 카테고리 오판 방지' },
        { question: '현재 어떤 형태로 생활하나요?', answer: '1인 · 부부·파트너 · 부모·자녀 가구 · 그 외', condition: '항상', usedFor: '카테고리 프리셋 · 커뮤니티 또래·생활 라벨' },
        { question: '함께 생활하는 사람은 몇 명인가요?', answer: '1 · 2 · 3 · 4 · 5인 이상', condition: '1인 가구면 1명으로 고정·질문 숨김', usedFor: '통계청 비교 그룹축 · 또래 그룹' },
        { question: '가구의 소득 활동 형태는 무엇인가요?', answer: '외벌이 · 맞벌이 · 해당 없음 · 답하지 않기', condition: '부부·가족일 때만', usedFor: '카테고리 보정 · 커뮤니티 생활 라벨' },
        { question: '자녀가 있다면 나이대는 어떻게 되나요?', answer: '미취학 · 초등 · 중고등 · 성인 (복수 선택)', condition: '부모·자녀 가구일 때만', usedFor: '카테고리 프리셋 · 커뮤니티 또래 교집합' },
        { question: '이 가계부에는 누구의 지출이 기록되나요?', answer: '우리 집 전체 · 나만 · 일부 구성원', condition: '항상', usedFor: '통계청 비교 문구·배지 게이트' },
      ],
      reuse: [
        { feature: '통계청 비교', rule: '저장 직후 지출·자산 비교 잠금이 풀립니다. 소득 비교는 해당 카드를 처음 열 때만 “가구 전체 수입 기록 여부”와 “실수령액 여부”를 추가로 확인합니다.' },
        { feature: '카테고리 추천', rule: '같은 답으로 최초 추천 세트를 만듭니다. 사용자가 이미 고친 카테고리를 자동으로 초기화하지 않고, 새 기준 추천을 다시 볼지만 제안합니다.' },
        { feature: '커뮤니티 또래', rule: '값을 다시 묻지 않고 저장된 정보를 확인·수정만 합니다. 또래와 생활 라벨(예: 맞벌이 · 3인 가구 · 자녀양육기)은 이 기준을 쓰고, 연령대는 자동 공개하지 않습니다. 글별 추가 공개는 작성 때 따로 고릅니다.' },
      ],
      optional: ['생활 특징은 모두 선택·복수 선택·건너뛰기가 가능합니다: 반려동물 · 자동차 이용 · 자영업·프리랜서 · 재테크 관심 · 기부·종교 지출 · 은퇴 생활.', '가입 때 받은 생년월일은 만 14세 확인에만 쓰고 즉시 폐기합니다. 여기서 연령대를 자동으로 만들지 않고 사용자가 직접 고릅니다.'],
      notAsked: ['정확한 나이와 생년월일 원문', '정확한 소득·자산, 소득 구간', '커뮤니티 공개 의사 — 생활 프로필 저장과 공개 동의는 별개'],
      skipped: ['설정을 닫아도 일반 가계부·자산·커뮤니티 열람은 그대로 가능합니다.', '개인화 통계·맞춤 카테고리·또래 기능만 잠깁니다. 통계 화면에는 가짜 숫자를 흐리게 보여주지 않습니다.', '셋 중 하나에서 완료하면 나머지 두 기능은 다시 묻지 않고 같은 프로필을 통과시킵니다.'],
      updates: ['통계청 비교: 다음 조회부터 새 기준을 바로 적용', '카테고리: 기존에 사용자가 편집한 분류는 유지', '커뮤니티: 현재 또래 그룹·카드 라벨만 갱신하고, 과거 발행 글의 라벨 스냅샷은 유지'],
    },
  },
  {
    id: 'household', icon: '👥', area: '시작·공통', title: '공동가계부·구성원',
    summary: '부부 등 여러 구성원이 하나의 생활 장부를 함께 사용하는 권한 구조', status: 'design', product: '핵심 동의 규칙 확정', scope: '정식 출시', owners: ['대표', '개발자', '법무'], next: '공동 자료 공개·철회 흐름 구현 범위 확인', updated: '08.25',
    decisions: ['가구 합류 수락 시 구성원별 1회 동의', '한 명이 철회하면 공동 공개 기능은 즉시 중단', '공동 자료가 들어간 게시글은 요청 즉시 임시 비공개'],
    excluded: ['24시간 공개 유예', '운영자의 공동 금융정보 임의 열람'], doc: '가계뷰 최종규칙 v2.2.1 · 공통생활프로필 델타',
  },
  {
    id: 'notification-settings', icon: '🔔', area: '시작·공통', title: '알림·설정·탈퇴',
    summary: '알림센터, 개인정보 설정, 계정 관리와 탈퇴 후 데이터 처리', status: 'qa', product: '기본 정책 확정', scope: '9월 베타', owners: ['대표', '개발자', '법무'], next: '딥링크·차단·탈퇴 예외 시나리오 검수', updated: '08.24',
    decisions: ['알림은 누르면 정확한 글·기능으로 이동', '잦은 반응은 묶어서 안내', '탈퇴 시 민감정보는 제거하고 커뮤니티 글 보존 여부는 사용자가 선택'],
    excluded: ['운영자가 AI 채팅 원문을 임의로 보는 기능'], doc: '약관 5종 v1.4 · 가계뷰 문제상황 S9',
  },
  {
    id: 'home-briefing', icon: '☀️', area: '홈', title: '홈 브리핑',
    summary: '급한 일→이번 달 상태→코칭→참고 순서로 오늘 할 일을 정리하는 첫 화면', status: 'design', product: '브리핑형 방향 확정', scope: '베타 이후 반영', owners: ['대표', '아내', '개발자'], next: '최종 화면 우선순위와 카드 수 확정', updated: '07.24',
    decisions: ['정보 나열보다 오늘 필요한 행동을 먼저 보여줌', '미확인 기록과 목표 진행을 상단에 배치', 'AI 인사이트는 가계부 상태와 연결'],
    excluded: ['카드가 끝없이 쌓이는 뉴스피드형 홈'], doc: '모이딧 앱 기능 전수 지도 · 홈 v2 브리핑형',
  },
  {
    id: 'unconfirmed', icon: '🧾', area: '홈', title: '미확인 거래',
    summary: '자동으로 들어온 거래를 빠르게 확인·수정·저장하는 핵심 반복 화면', status: 'qa', product: '기본 흐름 확정', scope: '9월 베타', owners: ['대표', '아내', '개발자'], next: '일괄 확인과 수정 팝업 실기기 검수', updated: '08.18',
    decisions: ['가장 자주 쓰는 화면으로 진입 단계를 최소화', '원본과 수정값을 같이 보며 고침', '분류 결과가 불확실하면 미확인으로 남김'],
    excluded: ['불확실한 거래를 자동 확정'], doc: '화면구성 v8.1 · 실기기 검수 체크리스트',
  },
  {
    id: 'home-insights', icon: '💡', area: '홈', title: '인사이트·말풍선',
    summary: '사용자의 이번 달 변화를 짧게 설명하고 관련 행동으로 연결하는 카드', status: 'handoff', product: '카피·노출 원칙 확정', scope: '9월 베타', owners: ['대표', '아내', 'AI', '개발자'], next: '상황별 노출 조건과 CTA 연결 검증', updated: '08.25',
    decisions: ['숫자 설명에서 끝내지 않고 다음 행동 버튼을 제공', '같은 메시지 반복을 피하도록 노출 조건 관리', '사용자 데이터를 근거로 말하며 없는 사실은 만들지 않음'],
    excluded: ['공포를 자극하는 경고 문구', '근거 없는 AI 자유생성'], doc: '04_홈인사이트카드 · 말풍선 카피·노출카탈로그 v1.0',
  },
  {
    id: 'transaction-input', icon: '✍️', area: '가계부', title: '거래 입력·수정',
    summary: '지출·수입·저축·이체를 직접 넣고 수정하거나 삭제하는 기본 기능', status: 'qa', product: '입력 유형 확정', scope: '9월 베타', owners: ['대표', '아내', '개발자'], next: '유형별 입력값 보존·삭제 예외 확인', updated: '08.18',
    decisions: ['지출·수입·이체를 구분해 입력하고 저축은 받는 자산 성격으로 판정', '수정 시 기존 잔액 효과를 되돌린 뒤 변경값을 한 번만 반영', '이체·입금 개인명은 서버에 저장하지 않음'],
    excluded: ['운영자에게 알림 원문 제공'], doc: '거래입력 2026-05-22 · 기록화면 2026-05-27 · 추가검수 2026-06-08', url: 'https://koowwook.github.io/moidit-product-control/checklists/ledger-tab-260828.html', webLabel: '가계부 탭 92개 점검표 열기 ↗',
  },
  {
    id: 'calendar-list', icon: '📅', area: '가계부', title: '달력·거래 목록',
    summary: '날짜별 기록과 월간 흐름을 오가며 거래 내역을 확인하는 화면', status: 'ready', product: '1차 구현 완료', scope: '9월 베타', owners: ['아내', '개발자'], next: '빈 상태·긴 목록 성능만 베타 확인', updated: '08.18',
    decisions: ['달력과 목록을 같은 거래 데이터로 연결', '날짜·카테고리·결제수단으로 탐색', '데이터가 없을 때 첫 기록 행동을 안내'],
    excluded: [], doc: '기록화면 토스형 달력리스트 프로토타입 · 화면구성 v8.1', url: 'https://koowwook.github.io/moidit-product-control/checklists/ledger-tab-260828.html', webLabel: '가계부 탭 92개 점검표 열기 ↗',
  },
  {
    id: 'budget', icon: '🎯', area: '가계부', title: '지출 예산·목표',
    summary: '이번 달 남은 예산과 남은 날 하루 사용 가능 금액을 보여주는 목표 기능', status: 'ready', product: '1차 구현 완료', scope: '9월 베타', owners: ['대표', '개발자'], next: '월경계·예산 누락일 계산 검수', updated: '08.24',
    decisions: ['카테고리별 진행률과 전체 남은 금액 제공', '예산이 없는 날은 분모에서 제외하고 나중에 입력하면 재계산', '미래 날짜는 오늘의 사용 가능 금액 계산에서 제외'],
    excluded: ['과소비 사용자를 비난하는 문구'], doc: '가계뷰 집계 인수 시나리오 A · 화면구성 v8.1',
  },
  {
    id: 'fixed-cost', icon: '📌', area: '가계부', title: '고정비·할부·일정',
    summary: '반복되는 지출과 예정된 납부를 등록하고 월별 부담을 관리', status: 'qa', product: '기본 화면 구현', scope: '9월 베타', owners: ['대표', '개발자'], next: '반복 종료·할부 편집·일정 중복 검수', updated: '08.18',
    decisions: ['고정비·할부·일정은 서로 다른 성격으로 관리', '월간 통계와 예산에 연결', '편집 시 이미 생성된 기록과 미래 예정분을 구분'],
    excluded: [], doc: '실기기 검수 캡처 · 마이그레이션 phase4 fixed costs',
  },
  {
    id: 'purpose-account', icon: '🏦', area: '가계부', title: '목적통장',
    summary: '여행비·비상금처럼 목적이 있는 저축을 별도 목표로 쌓아가는 기능', status: 'handoff', product: '자산 v4 규칙 확정', scope: '9월 베타', owners: ['대표', '아내', '개발자'], next: '기존 asset_goals 재사용 구현 확인', updated: '08.08',
    decisions: ['KRW 목적·저축통장에 목표를 연결', '통장당 활성 목표는 1개', '현재 잔액 포함 기본값은 전액'],
    excluded: ['별도 중복 목표 테이블 생성'], doc: '자산개편 수정사항 명세 v4',
  },
  {
    id: 'import', icon: '📥', area: '가계부', title: '다른 가계부 가져오기',
    summary: '기존 사용자가 금융사·타 가계부 파일을 가져와 시작 장벽을 낮추는 기능', status: 'design', product: '가져오기 정본 존재', scope: '정식 출시', owners: ['대표', '개발자'], next: '지원 형식과 오류 복구 범위 결정', updated: '07.31',
    decisions: ['금융사별 입력 형식을 공통 거래 구조로 변환', '가상·비식별 샘플로 검증', '가져오기 전 사용자에게 결과 미리보기 제공'],
    excluded: ['식별 가능한 실제 고객 파일을 테스트 자료로 사용'], doc: '06_마이그레이션/금융사_엑셀가져오기_개발정본_v1',
  },
  {
    id: 'category-setting', icon: '🗂', area: '가계부', title: '카테고리 설정',
    summary: '지출·수입·저축 카테고리를 추가하고 생활 방식에 맞게 정리', status: 'handoff', product: '통합안 전달', scope: '9월 베타', owners: ['대표', '아내', '개발자'], next: '공통 생활 프로필과 이동 마이그레이션 연결', updated: '08.21',
    decisions: ['지출·수입·저축 3그룹을 분리', '생애주기 프리셋은 시작점이며 사용자가 바꿀 수 있음', '기존 거래가 있는 카테고리 이동 규칙을 보존'],
    excluded: ['소득구간으로 카테고리 강제 결정'], doc: '13_카테고리_온보딩 · 공통생활프로필 카테고리이동',
  },
  {
    id: 'auto-classification', icon: '✨', area: '자동분류', title: '거래 자동분류',
    summary: '거래 문구·가맹점·업종어를 읽어 가장 알맞은 카테고리를 추천', status: 'dev', product: 'v2 결정 계약 확정', scope: '9월 베타', owners: ['대표', '개발자', 'AI'], next: 'GitLab 마무리 이슈 반영 및 회귀 결과 회신', updated: '08.26',
    decisions: ['정확히 아는 거래만 자동 확정하고 애매하면 미확인', '가맹점→별칭→업종어→AI 순으로 안전하게 판정', '공통명사는 오분류 위험을 검수한 승인본만 사용'],
    excluded: ['키워드 하나만 보고 무조건 분류', '사용자별 민감 원문 서버 보관'], doc: '자동분류 v2 개발정본 · GitLab이슈 자동분류마무리 260826', url: 'https://koowwook.github.io/moidit-product-control/briefs/classification.html', webLabel: '자동분류 지도 열기 ↗',
  },
  {
    id: 'classification-learning', icon: '🧠', area: '자동분류', title: '수정 학습·별칭',
    summary: '사용자가 고친 결과와 지점·브랜드 별칭을 다음 분류에 안전하게 활용', status: 'dev', product: '3상태 별칭 규칙 확정', scope: '9월 베타', owners: ['대표', '개발자', 'AI'], next: '별칭·PG 적재 및 사용자 링크 회귀 테스트', updated: '08.26',
    decisions: ['브랜드·지점·결제대행 문구를 구분', '사용자 수정은 개인 규칙과 공통 후보를 분리', '공통 승격 전 검수 단계를 둠'],
    excluded: ['한 사용자의 수정이 즉시 전체 사용자에게 적용'], doc: '자동분류 커버리지회복 v2 · 별칭 지점3상태 교정본', url: 'https://koowwook.github.io/moidit-product-control/briefs/classification.html', webLabel: '자동분류 지도 열기 ↗',
  },
  {
    id: 'classification-admin', icon: '🔬', area: '자동분류', title: '분류 품질 관제',
    summary: '자동분류 성공률과 오분류를 운영자가 확인하고 안전하게 교정', status: 'handoff', product: '관리자 요건 확정', scope: '베타 운영', owners: ['대표', '개발자'], next: '검수 대시보드·회신 항목 구현 확인', updated: '08.26',
    decisions: ['정확도뿐 아니라 미확인 전환과 입력 경로별 실패를 봄', '교정 전후를 회귀 테스트로 비교', '운영자도 개인정보 원문은 볼 수 없음'],
    excluded: ['민감 거래 원문 임의 열람'], doc: '자동분류 검수대시보드 v2 · 관리자관제 요건', url: 'https://koowwook.github.io/moidit-product-control/briefs/classification.html', webLabel: '자동분류 지도 열기 ↗',
  },
  {
    id: 'stats', icon: '📊', area: '통계·리포트', title: '지출·수입·저축 통계',
    summary: '월별 돈의 흐름과 카테고리 변화를 이해하기 쉽게 보여주는 기본 통계', status: 'qa', product: '1차 구현·추가 검수', scope: '9월 베타', owners: ['대표', '아내', '개발자'], next: '8월 통계 검수 이슈 반영 확인', updated: '08.19',
    decisions: ['지출·수입·저축을 각각 분리해 분석', '전체→대분류→소분류로 내려감', '가계부 숫자와 커뮤니티 공개 통계 계산을 일치'],
    excluded: ['불완전한 데이터로 단정적 평가'], doc: '10_검수/_issues/통계_2026-08-19.md',
  },
  {
    id: 'monthly-report', icon: '📕', area: '통계·리포트', title: '월간 리포트',
    summary: '한 달의 변화와 원인을 정리해 다음 달 행동으로 연결하는 유료 핵심 결과물', status: 'design', product: '기본 구조 존재', scope: '정식 출시', owners: ['대표', '아내', 'AI', '개발자'], next: '요금제 개편과 열람 권한 동기화', updated: '08.25',
    decisions: ['단순 표가 아니라 변화·원인·다음 행동으로 구성', 'PDF 내보내기 지원', 'AI 설명은 실제 집계값만 근거로 사용'],
    excluded: ['결산 뒤 별도 AI 코칭 기능은 가계뷰에서 폐기'], doc: '03_월간리포트/README · 월간PDF 개발전달',
  },
  {
    id: 'stats-compare', icon: '👨‍👩‍👧', area: '통계·리포트', title: '통계청 또래 비교',
    summary: '비슷한 가구의 공식 통계와 내 지출·자산 위치를 안전하게 비교', status: 'handoff', product: 'v1.1 개발 준비', scope: '가계뷰 연동', owners: ['대표', '개발자', 'AI'], next: '개발자 인수인계 및 DB 적재 순서 실행', updated: '08.25',
    decisions: ['통계청 2025년 가계동향조사를 출처와 함께 표시', '정수 퍼센트와 표본 오차를 같이 안내', '표본·커버리지가 부족하면 배지를 보여주지 않음'],
    excluded: ['앱이 임의로 만든 또래 평균', '소득 비교 필터로 커뮤니티 노출 결정'], doc: '14_통계청비교/02_구현명세_v1.1_260807.md',
  },
  {
    id: 'export', icon: '↗️', area: '통계·리포트', title: 'PDF·SNS 내보내기',
    summary: '결산을 PDF·인스타 피드·블로그 형식으로 안전하게 재구성', status: 'design', product: '가계뷰 1차 범위 확정', scope: '정식 출시', owners: ['대표', '아내', '개발자'], next: '클라이언트 재렌더 화면 시안 제작', updated: '08.24',
    decisions: ['인스타 피드 최대 10장과 블로그 2형식', '사용자가 고른 공개 정보만 다시 그림', '서버 API 없이 앱에서 재렌더'],
    excluded: ['인스타 스토리 형식', '공개 동의하지 않은 숫자 자동 포함'], doc: '가계뷰 최종규칙 §내보내기 · 월간PDF',
  },
  {
    id: 'asset-hub', icon: '💰', area: '자산', title: '자산 허브·현황',
    summary: '흩어진 자산을 종류별로 모으고 전체 규모와 목표를 보는 중심 화면', status: 'dev', product: 'v4 이후 추가 수정', scope: '9월 베타', owners: ['대표', '아내', '개발자'], next: '260825 통합전달 화면과 실제 구현 대조', updated: '08.25',
    decisions: ['자산 종류는 10종을 성격별로 묶음', '입출금과 현금은 화면에서 하나로 통합하되 내부 유형 유지', '실사용자 보호를 위해 데이터 스냅샷 초기화하지 않음'],
    excluded: ['부채 입력·원금/이자 상환 계산', '기존 사용자 데이터 초기화'], doc: '12_자산개편/자산화면_통합전달_260825.html', url: 'https://koowwook.github.io/moidit-product-control/briefs/assets.html', webLabel: '자산 개편 지도 열기 ↗',
  },
  {
    id: 'asset-entry', icon: '🏷️', area: '자산', title: '자산 종류별 등록·수정',
    summary: '입출금·카드·투자·연금 등 자산 성격에 맞는 입력 폼', status: 'qa', product: '보정지시 전달', scope: '9월 베타', owners: ['대표', '아내', '개발자'], next: '카드 3종 폼 분기와 수정 시 필드 보존 확인', updated: '08.25',
    decisions: ['자산 종류별 필요한 필드만 노출', '계좌 수정 시 관계없는 필드가 삭제되지 않아야 함', '금액 나중에를 언제든 해제 가능'],
    excluded: ['모든 자산에 같은 입력폼 사용'], doc: '자산개편 보정지시 v1 · 자산 수정요청 260823', url: 'https://koowwook.github.io/moidit-product-control/briefs/assets.html', webLabel: '자산 개편 지도 열기 ↗',
  },
  {
    id: 'asset-goal', icon: '🎯', area: '자산', title: '저축·자산 목표',
    summary: '통장 잔액과 목표를 연결해 목적별 진행률을 보여주는 기능', status: 'dev', product: 'v4 규칙 확정', scope: '9월 베타', owners: ['대표', '개발자'], next: '목표 포함액 0원 문제 수정 확인', updated: '08.25',
    decisions: ['기존 asset_goals를 재사용', '통장당 활성 목표 1개', '현재 잔액을 목표에 얼마나 포함할지 사용자가 조정'],
    excluded: ['같은 통장에 활성 목표 여러 개'], doc: '자산개편 v4 · GitLab이슈 자산개편 260825', url: 'https://koowwook.github.io/moidit-product-control/briefs/assets.html', webLabel: '자산 개편 지도 열기 ↗',
  },
  {
    id: 'asset-currency', icon: '🌍', area: '자산', title: '외화·환율·자산 통계',
    summary: '다른 통화의 자산을 원화 기준으로 비교하고 변화를 추적', status: 'decision', product: '운영 준비 확인 필요', scope: '정식 출시', owners: ['대표', '개발자'], next: '운영 DB 환율 API 키·갱신 주기 확인', updated: '08.18',
    decisions: ['자산에는 통화 속성을 둠', '원화 환산값과 원통화 값을 구분', '환율 실패 시 마지막 정상값과 기준시각 표시'],
    excluded: ['실시간 투자 매매', '금융상품 맞춤 추천'], doc: '자산개편 v4 개발자 회신 3건', url: 'https://koowwook.github.io/moidit-product-control/briefs/assets.html', webLabel: '자산 개편 지도 열기 ↗',
  },
  {
    id: 'ai-chat', icon: '🤖', area: 'AI 머니코치', title: 'AI 채팅',
    summary: '가계부 데이터를 이해하고 질문에 답하며 다음 행동까지 안내하는 돈 코치', status: 'handoff', product: 'v3.2 추가 전달', scope: '9월 베타', owners: ['대표', 'AI', '개발자'], next: 'v3.2 인텐트 적용 회신과 회귀 테스트', updated: '08.25',
    decisions: ['일상 질문은 빠른 답변, 복잡한 분석은 심층 답변으로 분기', '개인 이름을 제거한 뒤 필요한 금융 맥락만 전달', '답변의 버튼은 앱 안의 실제 기능으로 이동'],
    excluded: ['금융상품 개인 맞춤 추천', '운영자의 채팅 원문 임의 열람'], doc: 'AI채팅_개발전달_260825/00_먼저읽기.md', url: 'https://koowwook.github.io/moidit-product-control/briefs/ai-coach.html', webLabel: 'AI 머니코치 지도 열기 ↗',
  },
  {
    id: 'ai-intent', icon: '🧭', area: 'AI 머니코치', title: '질문 의도·답변 분기',
    summary: '사용자 질문을 유형별로 구분해 알맞은 데이터와 답변 방식을 고르는 엔진', status: 'handoff', product: '인텐트 v3.2 확정', scope: '9월 베타', owners: ['대표', 'AI', '개발자'], next: '대표 질문 회귀팩 전수 실행', updated: '08.25',
    decisions: ['인텐트·톤·태그·행동 버튼을 구조화', '모호하면 안전한 일반 답변으로 폴백', '고위험 질문은 별도 안전 분기'],
    excluded: ['모든 질문을 하나의 프롬프트로 처리'], doc: 'intents_v3_2.json · 변경로그 v3_1_to_v3_2', url: 'https://koowwook.github.io/moidit-product-control/briefs/ai-coach.html', webLabel: 'AI 머니코치 지도 열기 ↗',
  },
  {
    id: 'ai-context', icon: '🔗', area: 'AI 머니코치', title: '데이터 연결·인사이트',
    summary: '질문에 필요한 가계부·목표·자산 맥락만 선별해 AI 답변에 연결', status: 'dev', product: 'T1~T3 설계 전달', scope: '9월 베타', owners: ['대표', 'AI', '개발자'], next: '플래그→데이터 주입→인사이트 엔진 연결 확인', updated: '08.25',
    decisions: ['질문과 무관한 데이터는 보내지 않음', '날짜 기준과 집계 결과를 답변에 함께 제공', '서버 미저장 대상은 제거 후 전달'],
    excluded: ['알림 원문과 개인명을 OpenAI로 전송'], doc: 'AI채팅 개발전달 260718 · 컨텍스트주입 수정', url: 'https://koowwook.github.io/moidit-product-control/briefs/ai-coach.html', webLabel: 'AI 머니코치 지도 열기 ↗',
  },
  {
    id: 'ai-safety', icon: '🛡️', area: 'AI 머니코치', title: '안전 답변·피드백',
    summary: '위험한 단정과 금융상품 권유를 막고 답변 품질 신호를 수집', status: 'design', product: '정책·피드백 장치 확정', scope: '9월 베타', owners: ['대표', 'AI', '법무', '개발자'], next: '👍·👎와 동의 원문 90일 파기 구현 확인', updated: '08.18',
    decisions: ['AI는 전문 재무 자문이 아님을 상황에 맞게 안내', '👎는 집계하고 동의한 경우에만 원문을 90일 보관', '자체 ML 학습은 학습한다고 정직하게 고지'],
    excluded: ['안전 연락처를 사용자 답변에 노출', '수익 보장·종목 추천'], doc: 'AI답변 정책 정본 · 베타 계측 피드백장치', url: 'https://koowwook.github.io/moidit-product-control/briefs/ai-coach.html', webLabel: 'AI 머니코치 지도 열기 ↗',
  },
  {
    id: 'coach-program', icon: '🗓️', area: 'AI 머니코치', title: '8주 코치 프로그램',
    summary: '구독과 별도로 56일 동안 구체적 행동 변화를 돕는 단품 프로그램', status: 'decision', product: '가격만 확정', scope: '정식 출시', owners: ['대표', '아내', 'AI'], next: '결과 중심 프로그램 내용·환불·노출 방식 결정', updated: '08.18',
    decisions: ['월 구독 애드온을 폐기하고 8주 단품으로 전환', '가격은 19,900원으로 확정', '일반 구독과 권한·성과를 구분'],
    excluded: ['월 10,000원 코치팩 애드온', '단순 AI 채팅 횟수 묶음'], doc: '수익구조 정본 · BM 정책', url: 'https://koowwook.github.io/moidit-product-control/briefs/pricing.html', webLabel: '상품·결제 지도 열기 ↗',
  },
  {
    id: 'household-view', icon: '🏘️', area: '커뮤니티', title: '가계뷰',
    summary: '비슷한 생활 조건의 이웃과 결산·시행착오·방법을 나누는 커뮤니티', status: 'design', product: 'v2.4 결정 완료', scope: '정식 출시', owners: ['대표', '아내', '보라', '개발자'], next: '깨끗한 테스트 DB에서 최종 패키지 실행', updated: '08.25',
    decisions: ['사용자 여정 8단계·화면 9개·인수 시나리오 80건', '모이딧 픽 5칸과 최근 4주 아카이브', '결산 열람은 공개 글 또는 유료 권한과 연결'],
    excluded: ['AI 결산 코칭', '지역·연속기록 라벨', '사진 자동 모자이크'], doc: '가계뷰 화면·정책 검수 지도 v2.4', url: 'https://hubdesign-nine.vercel.app/screens/community-review-map.html', webLabel: '가계뷰 기획 지도 열기 ↗',
  },
  {
    id: 'household-on', icon: '⚡', area: '커뮤니티', title: '가계on·또래 카드',
    summary: '내 가계부 최신 상태를 이웃에게 카드로 공개하고 또래의 흐름을 보는 기능', status: 'design', product: '공개·잠김 규칙 확정', scope: '정식 출시', owners: ['대표', '아내', '보라', '개발자'], next: '공개 동의·잠김·휴면 시나리오 구현', updated: '08.25',
    decisions: ['가계on과 게시글은 완전히 별개', '요약은 누구나 보고 깊은 정보는 공개 조건에 따라 열림', '생활 라벨은 커뮤니티 공개 시 항상 표시'],
    excluded: ['가계on을 끄면 기존 게시글도 내려가는 방식'], doc: '가계뷰 최종규칙 v2.2.1 · 인수 시나리오 B/C', url: 'https://hubdesign-nine.vercel.app/screens/community-review-map.html', webLabel: '가계뷰 기획 지도 열기 ↗',
  },
  {
    id: 'community-post', icon: '📝', area: '커뮤니티', title: '게시글·데이터 카드',
    summary: '글·사진·가계부 통계 카드를 조합하고 실제 공개 모습을 확인한 뒤 발행', status: 'design', product: '14개 데이터 카드 확정', scope: '정식 출시', owners: ['대표', '아내', '보라', '개발자'], next: '변호사 자산·수입 카드 1문항 회신 후 착수', updated: '08.25',
    decisions: ['종류→범위→기간 3단계로 카드를 선택', '발행 전 공개 미리보기는 건너뛸 수 없음', '숫자 가리기·사진 EXIF 제거·사진 최대 20장'],
    excluded: ['선택하지 않은 통계 자동 삽입', '앱이 개인정보를 자동 탐지한다고 오인시키는 문구'], doc: '가계뷰 데이터 카드 14묶음 · 화면 S5', url: 'https://hubdesign-nine.vercel.app/screens/community-review-map.html', webLabel: '가계뷰 기획 지도 열기 ↗',
  },
  {
    id: 'community-reaction', icon: '❤️', area: '커뮤니티', title: '반응·팔로우·안전',
    summary: '댓글·하트·팔로우로 관계를 만들고 차단·신고·제재로 안전을 지킴', status: 'design', product: '공통 규칙 확정', scope: '정식 출시', owners: ['대표', '보라', '개발자'], next: '이용규칙·신고 문구와 앱 화면 동기화', updated: '08.25',
    decisions: ['댓글 답글은 1단까지', '차단은 목록·댓글·알림·프로필에서 양방향 적용', '신고·제재 기준은 운영자 명세 v2.0이 정본'],
    excluded: ['운영자가 개인 금융내용을 직접 심사', '좋아요 수만으로 픽 자동 선정'], doc: '운영자페이지 구현명세 v2.0 §3 · 보라 이용규칙 초안', url: 'https://hubdesign-nine.vercel.app/screens/community-review-map.html', webLabel: '가계뷰 기획 지도 열기 ↗',
  },
  {
    id: 'challenge', icon: '🏆', area: '챌린지', title: '자동 인증 챌린지 2종',
    summary: '가계부 기록과 소비 행동을 별도 인증 없이 연결하는 베타 실험', status: 'decision', product: 'MVP 축소 결정', scope: '베타 제한 테스트', owners: ['대표', '보라', '개발자'], next: '베타에서 시험할 최종 2종과 성공 기준 재확인', updated: '08.18',
    decisions: ['챌린지는 베타에서 숨기고 2종만 제한 테스트', '참가비를 걷어 나눠주는 방식은 영구 금지', '가계부 데이터로 자동 인증하고 페널티는 없음'],
    excluded: ['참가비 상금 분배', '금융상품 가입 미션', '전체 챌린지 공개 출시'], doc: '보라 초안_베타_챌린지_2종 · 커뮤니티 vFinal', url: 'https://koowwook.github.io/moidit-product-control/briefs/beta-ops.html', webLabel: '베타·운영 지도 열기 ↗',
  },
  {
    id: 'challenge-lounge', icon: '💬', area: '챌린지', title: '라운지·배지·보상',
    summary: '참여자끼리 경험을 나누고 완주 결과를 프로필에 남기는 보조 기능', status: 'decision', product: '도움방 OFF 파급 미결', scope: '베타 제외 가능', owners: ['대표', '보라', '개발자'], next: '이웃 탭 구성과 도움메이트 배지 유지 여부 결정', updated: '08.18',
    decisions: ['라운지는 참여 중인 챌린지만 접근', '완주 배지와 생활 페르소나 라벨을 구분', '상품은 조건 충족자 중 무작위 추첨'],
    excluded: ['실시간 채팅', '경쟁 순위를 과도하게 강조'], doc: '커뮤니티챌린지 vFinal · 보라 운영 초안', url: 'https://koowwook.github.io/moidit-product-control/briefs/beta-ops.html', webLabel: '베타·운영 지도 열기 ↗',
  },
  {
    id: 'pricing', icon: '💳', area: '사업·운영', title: '요금제·이용권한',
    summary: '무료와 유료 사용자가 어떤 결과와 기능을 이용할 수 있는지 정하는 상품 구조', status: 'decision', product: '정본 충돌 확인 필요', scope: '결제 개발 전', owners: ['대표', '아내', '개발자', '법무'], next: '3단과 2단 중 최신 결정을 대표가 확인해 전 문서 동기화', updated: '08.25',
    decisions: ['AI 횟수만으로 상위 상품을 판매하지 않음', '커뮤니티 결산 열람권이 최근 유료 혜택으로 연결됨', '8주 코치 프로그램은 구독과 별도'],
    excluded: ['Pro Max', '월 10,000원 코치팩'], doc: '관제탑 브리핑 vs 가계뷰 v2.4 · 수익구조 정본', url: 'https://koowwook.github.io/moidit-product-control/briefs/pricing.html', webLabel: '상품·결제 지도 열기 ↗',
  },
  {
    id: 'payment', icon: '🧾', area: '사업·운영', title: '웹결제·환불·약관',
    summary: '토스 결제, 구독 권한, 환불과 약관 동의를 하나의 흐름으로 관리', status: 'design', product: '심사 자료·약관 존재', scope: '정식 출시', owners: ['대표', '개발자', '법무'], next: '최신 요금제 확정 후 결제·환불·약관 일괄 수정', updated: '08.24',
    decisions: ['웹 결제 경로와 성공·실패·환불 화면 분리', '스토어 환불과 서버 권한을 동기화', '약관 5종 v1.4에 최신 커뮤니티·개인정보 규칙 반영'],
    excluded: ['미확정 요금제로 결제 화면 먼저 확정'], doc: '11_웹결제_홈페이지 · 약관 5종 v1.4', url: 'https://koowwook.github.io/moidit-product-control/briefs/pricing.html', webLabel: '상품·결제 지도 열기 ↗',
  },
  {
    id: 'admin-beta', icon: '🎛️', area: '사업·운영', title: '운영자·베타 관제',
    summary: 'AI·분류·커뮤니티 품질과 베타 성적표를 운영자가 확인하는 내부 도구', status: 'design', product: 'P0 명세 확정·회신 대기', scope: '9월 베타 선행', owners: ['대표', '보라', '개발자', 'AI'], next: '공수·2FA·질문로그·환불 동기화 등 회신 5건 수령', updated: '08.18',
    decisions: ['AI·분류·만족도 3대 품질 루프', '운영자도 민감정보와 AI 채팅 원문을 임의로 볼 수 없음', '베타 합격선은 크래시 99%·핵심완료 80%·7일 재방문 25%'],
    excluded: ['민감정보 DB 탐색기 노출', '관리자 마음대로 추첨 결과 변경'], doc: '운영자페이지 구현명세 v2.0 · 베타 운영계획 v1.1', url: 'https://koowwook.github.io/moidit-product-control/briefs/beta-ops.html', webLabel: '베타·운영 지도 열기 ↗',
  },
];

const areas = ['전체', ...Array.from(new Set(features.map((feature) => feature.area)))];
const roles = ['전체', '대표', '아내', '보라', '개발자'];

const decisions = [
  { level: '긴급', title: '요금제가 3단과 2단으로 충돌', body: '관제탑 브리핑은 Free·Basic·Pro, 8/25 가계뷰는 무료·모이딧 플러스로 기록돼 있습니다.', action: '대표가 최신안을 확인하면 수익구조·약관·결제·화면을 한 번에 맞춥니다.' },
  { level: '결정', title: '도움방 OFF의 파급 범위', body: '베타에서 도움방을 끄기로 했지만 이웃 탭 구성과 도움메이트 배지를 어떻게 처리할지 남았습니다.', action: '보라 운영안과 앱 노출 범위를 함께 결정해야 합니다.' },
  { level: '상품', title: '유료 상품의 결과 중심 혜택', body: 'AI 채팅 횟수만으로 상위 요금제를 판매하지 않는다는 원칙은 확정됐습니다.', action: '사용자가 돈을 낸 뒤 얻는 결과를 한 문장으로 확정해야 합니다.' },
  { level: '게이트', title: '법무·운영 환경 회신', body: '가계뷰 자산·수입 카드, 서버 미저장 검증, 테스트 DB와 운영 환경 확인이 착수 조건입니다.', action: '결정이 아니라 외부 회신이 필요한 항목으로 별도 추적합니다.' },
];

const decisionMaps: DecisionMap[] = [
  {
    id: 'community', icon: '🏘️', title: '가계뷰·공동가계부', short: '개인 가계부를 안전하게 나누는 규칙', areas: ['커뮤니티', '시작·공통', '통계·리포트'],
    why: '모이딧의 커뮤니티는 일상을 소비하는 피드가 아니라, 비슷한 생활 조건의 사람들이 결산과 방법을 나누는 공간입니다. 그래서 “무엇을 공개할지”와 “공동 가계부를 누가 동의하는지”가 화면보다 먼저 결정돼야 합니다.',
    decisions: ['가계뷰는 8단계 사용자 여정과 9개 화면으로 설계하고, 결산·시행착오·방법을 중심으로 운영', '가계on(현재 상태 공개)과 게시글은 별개로 두며, 공개 범위는 사용자가 매번 확인', '공동 가계부는 구성원별 1회 동의가 필요하고, 한 명이 철회하면 공동 공개는 즉시 중단', '글 발행 전 공개 미리보기는 필수이며, 선택하지 않은 숫자는 자동으로 넣지 않음'],
    impacts: ['통계·내보내기·공동가계부가 같은 공개 규칙을 사용', '운영자는 민감 금융정보나 AI 채팅 원문을 임의로 볼 수 없음', '댓글·차단·신고 정책과 법무 검토가 개발 착수 조건'],
    open: '가계뷰 자산·수입 카드의 법무 확인과 깨끗한 테스트 DB 검증이 남아 있습니다.', source: '가계뷰 화면·정책 검수 지도 v2.4 · 가계뷰 최종규칙 v2.2.1',
  },
  {
    id: 'assets', icon: '💰', title: '자산 구조·목적통장', short: '실사용자 데이터를 지키며 자산 입력을 정리', areas: ['자산', '가계부'],
    why: '자산은 통장·카드·투자·연금처럼 성격이 달라 한 화면과 한 입력 방식으로 묶으면 오류가 생깁니다. 기존 사용자의 데이터를 지키면서도 처음 쓰는 사람이 헷갈리지 않게 만드는 것이 핵심입니다.',
    decisions: ['자산 종류는 10종을 성격별로 묶고, 입출금과 현금은 화면에서 하나로 보이되 내부 유형은 유지', '기존 사용자 보호를 위해 데이터 스냅샷 초기화는 하지 않음', '목적통장은 기존 asset_goals를 재사용하고 통장당 활성 목표는 1개', '자산별 입력폼을 나누고, 수정할 때 관계없는 필드가 지워지지 않게 함'],
    impacts: ['목적통장·저축 목표·자산 통계가 같은 잔액 규칙을 공유', '외화 환산은 환율 API와 운영 DB 준비가 필요', '부채 입력과 원금·이자 상환 계산은 이번 범위에서 제외'],
    open: '카드 3종 폼, 목표 포함액 0원 문제, 환율 운영 환경 회신을 확인해야 합니다.', source: '자산개편 통합전달 260825 · 자산개편 v4',
  },
  {
    id: 'ai', icon: '🤖', title: 'AI 머니코치', short: '답변 품질과 개인정보 보호를 함께 설계', areas: ['AI 머니코치'],
    why: 'AI가 답변을 잘하는 것만으로는 충분하지 않습니다. 가계부에서 필요한 정보만 가져오고, 모이딧 안에서 바로 행동할 수 있게 연결하며, 위험한 금융 조언은 막아야 합니다.',
    decisions: ['일상 질문은 빠른 답변, 복잡한 분석은 심층 답변으로 분기', '질문 의도·톤·데이터·행동 버튼을 구조화하고 모호한 질문은 안전하게 폴백', '이체·입금 개인명과 알림 원문은 서버에 저장하지 않고, AI 전달 전 제거', 'AI 답변의 👍·👎는 품질 신호로 쓰고 원문은 동의한 경우에만 90일 보관'],
    impacts: ['AI 버튼은 실제 앱 기능으로 이동해야 함', '운영자는 AI 채팅 원문을 임의로 열람할 수 없음', '금융상품 개인 맞춤 추천과 수익 보장은 제공하지 않음'],
    open: 'v3.2 인텐트 적용 회신과 대표 질문 회귀 테스트가 남아 있습니다.', source: 'AI채팅 개발전달 260825 · intents v3.2 · AI답변 정책 정본',
  },
  {
    id: 'classification', icon: '✨', title: '자동분류·품질 관제', short: '애매하면 멈추고, 고친 결과는 안전하게 학습', areas: ['자동분류', '가계부'],
    why: '자동분류는 편리하지만 틀린 결과를 조용히 확정하면 가계부 전체를 믿기 어려워집니다. 정확도를 높이는 것보다 “모를 때 멈추는 구조”와 교정 과정의 안전성이 먼저입니다.',
    decisions: ['확실한 거래만 자동 확정하고 애매하면 미확인으로 남김', '가맹점→별칭→업종어→AI 순으로 안전하게 판단', '사용자 수정은 개인 규칙과 공통 후보를 분리하고, 공통 적용 전 검수', '운영자는 성공률뿐 아니라 미확인 전환·입력 경로별 실패를 함께 확인'],
    impacts: ['미확인 거래 화면과 별칭 관리가 분류 엔진에 직접 연결', '한 사용자의 수정이 즉시 전체 사용자에게 적용되지 않음', '민감 거래 원문은 운영 관제 화면에도 노출하지 않음'],
    open: 'GitLab 마무리 이슈 반영과 별칭·PG 적재 회귀 테스트 회신이 필요합니다.', source: '자동분류 v2 개발정본 · 자동분류 검수대시보드 v2',
  },
  {
    id: 'business', icon: '💳', title: '요금제·결제·8주 프로그램', short: 'AI 횟수가 아닌 결과로 유료 가치를 설명', areas: ['사업·운영'],
    why: '가격표보다 먼저 “사용자가 결제 후 어떤 변화를 얻는가”를 정해야 합니다. AI 채팅 횟수만 늘리는 방식은 차별화가 약하다는 판단이 이미 내려졌습니다.',
    decisions: ['최신 관제탑 기준은 Free·Basic·Pro 3단이며 Pro Max는 폐기', '8주 코치 프로그램은 월 애드온이 아니라 19,900원 단품', 'AI 채팅 횟수만으로 상위 요금제를 판매하지 않음', '결제·환불·약관은 요금제가 확정된 뒤 한 번에 동기화'],
    impacts: ['월간 리포트·가계뷰 결산 열람권 등 결과물과 유료 혜택을 연결해야 함', '스토어 환불과 서버 권한이 일치해야 함', '예전 Pro Max·월 10,000원 코치팩 문서는 폐기 처리 대상'],
    open: 'Basic 대비 Pro의 결과 중심 혜택과, 일부 문서의 2단/3단 충돌을 대표가 확정해야 합니다.', source: '수익구조 정본 · 요금제 개편 결정 2026-07-10 · 약관 5종',
  },
  {
    id: 'beta', icon: '🎛️', title: '베타·운영자 관제', short: '100명 베타를 운영 가능한 품질 루프로 만들기', areas: ['챌린지', '사업·운영', '시작·공통'],
    why: '베타의 목적은 단순 배포가 아니라 실제 사용에서 깨지는 지점과 품질을 확인하는 것입니다. 그래서 참가자 구성, 합격선, 운영자 화면, 피드백 수집을 하나의 루프로 봅니다.',
    decisions: ['9월 베타는 100명·팬/일반 반반·안드로이드 70/iOS 30의 2층 구조', '합격선은 크래시 99%·핵심 완료 80%·7일 재방문 25%', '운영자는 AI·분류·만족도 3대 품질 루프를 보되 민감정보는 보지 못함', '챌린지는 베타에서 숨기고 2종만 제한 테스트하며 참가비 상금 방식은 영구 금지'],
    impacts: ['👍·👎, 문의·의견, 분류 실패, 코호트 태그가 베타 성적표로 모임', '보라의 이용규칙·신고 문구가 커뮤니티 화면과 일치해야 함', '서버 미저장 구현 검증은 법무 절차의 선행 조건'],
    open: '운영자 P0 회신 5건, 서버 미저장 구현 회신, 도움방 OFF의 화면 파급을 추적해야 합니다.', source: '베타 운영계획 v1.1 · 운영자페이지 구현명세 v2.0',
  },
];

const areaBackground: Record<string, string> = {
  '시작·공통': '사용자가 처음부터 안전하게 시작하고, 여러 기능이 같은 기본 정보를 쓰도록 정리하는 영역입니다.',
  '홈': '매일 반복해서 보는 첫 화면에서 사용자가 지금 할 일을 놓치지 않게 만드는 영역입니다.',
  '가계부': '기록의 정확성과 입력 부담을 함께 낮춰, 다른 분석 기능이 믿을 수 있는 데이터를 만드는 영역입니다.',
  '자동분류': '편리함보다 잘못 확정하지 않는 원칙을 우선해, 사용자의 수정이 안전하게 반영되도록 하는 영역입니다.',
  '통계·리포트': '숫자를 보여주는 데서 끝나지 않고 변화와 다음 행동까지 연결하는 영역입니다.',
  '자산': '서로 성격이 다른 자산을 구분하면서도 기존 사용자 데이터를 지키는 영역입니다.',
  'AI 머니코치': '개인정보를 최소로 사용하고 실제 앱 행동으로 이어지는 답변을 만드는 영역입니다.',
  '커뮤니티': '공개 범위를 사용자가 통제하면서 비슷한 생활의 시행착오를 나누는 영역입니다.',
  '챌린지': '경쟁보다 작은 행동 변화를 시험하고, 베타에서 효용을 검증하는 영역입니다.',
  '사업·운영': '사용자에게 약속하는 가치와 베타 운영의 기준을 하나로 맞추는 영역입니다.',
};

const mapForFeature = (feature: Feature) => decisionMaps.find((map) => map.areas.includes(feature.area));

export default function Home() {
  const [role, setRole] = useState('전체');
  const [area, setArea] = useState('전체');
  const [status, setStatus] = useState<StatusKey | 'all'>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Feature | null>(null);
  const [selectedMap, setSelectedMap] = useState<DecisionMap | null>(null);

  const counts = useMemo(() => {
    const map = { ready: 0, qa: 0, dev: 0, handoff: 0, design: 0, decision: 0 } as Record<StatusKey, number>;
    features.forEach((feature) => map[feature.status]++);
    return map;
  }, []);

  const filtered = useMemo(() => features.filter((feature) => {
    const roleMatch = role === '전체' || feature.owners.includes(role);
    const areaMatch = area === '전체' || feature.area === area;
    const statusMatch = status === 'all' || feature.status === status;
    const haystack = `${feature.title} ${feature.area} ${feature.summary} ${feature.next} ${feature.decisions.join(' ')}`.toLowerCase();
    return roleMatch && areaMatch && statusMatch && haystack.includes(query.trim().toLowerCase());
  }), [role, area, status, query]);

  const resetFilters = () => { setRole('전체'); setArea('전체'); setStatus('all'); setQuery(''); };

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="모이딧 제품 관제실 맨 위로">
          <span className="brand-mark">M</span><span><strong>모이딧</strong><small>제품 관제실</small></span>
        </a>
        <nav className="desktop-nav"><a href="#now">지금 볼 것</a><a href="#decisions">결정 지도</a><a href="#map">기능 지도</a><a href="#rules">보는 법</a></nav>
        <span className="updated">2026.08.26 기준</span>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow">MOIDIT PRODUCT COMMAND CENTER</div>
        <h1>우리가 무엇을 만들고 있고,<br/><em>지금 어디까지 왔는지</em> 한눈에.</h1>
        <p>대표의 결정, 아내의 화면 검토, 보라의 커뮤니티 운영, 개발자의 구현 상태를 한곳에서 연결합니다.</p>
        <div className="role-chips" aria-label="담당자별 보기">
          {roles.map((item) => <button key={item} onClick={() => setRole(item)} className={role === item ? 'active' : ''}>{item === '전체' ? '전체 보기' : item}</button>)}
        </div>
      </section>

      <section className="metrics" aria-label="전체 진행 현황">
        <button onClick={() => setStatus('all')} className={status === 'all' ? 'active' : ''}><span>전체 기능</span><strong>{features.length}</strong><small>관리하는 기능 묶음</small></button>
        {(Object.keys(statusMeta) as StatusKey[]).map((key) => <button key={key} onClick={() => setStatus(status === key ? 'all' : key)} className={`${key} ${status === key ? 'active' : ''}`}><span>{statusMeta[key].label}</span><strong>{counts[key]}</strong><small>{key === 'decision' ? '대표 판단 필요' : statusMeta[key].short}</small></button>)}
      </section>

      <section className="now-section" id="now">
        <div className="section-heading"><div><span className="section-kicker">NOW</span><h2>지금 먼저 볼 것</h2></div><p>결정과 회신이 멈추면 다음 단계도 멈춥니다.</p></div>
        <div className="decision-list">
          {decisions.map((item, index) => <article key={item.title} className={index === 0 ? 'critical' : ''}>
            <span className="decision-number">0{index + 1}</span>
            <div><span className="card-label">{item.level}</span><h3>{item.title}</h3><p>{item.body}</p><small>{item.action}</small></div>
          </article>)}
        </div>
      </section>

      <section className="decision-map-section" id="decisions">
        <div className="section-heading"><div><span className="section-kicker">DECISION MAPS</span><h2>먼저 이해할 6개의 큰 결정</h2></div><p>원문을 읽기 전에, 왜·무엇을·어디까지 정했는지 확인하세요.</p></div>
        <div className="decision-map-grid">
          {decisionMaps.map((item) => <button className="decision-map-card" key={item.id} onClick={() => setSelectedMap(item)}>
            <span className="map-icon">{item.icon}</span><div><small>결정 지도</small><h3>{item.title}</h3><p>{item.short}</p></div><strong>핵심 보기 →</strong>
          </button>)}
        </div>
      </section>

      <section className="map-section" id="map">
        <div className="section-heading"><div><span className="section-kicker">PRODUCT MAP</span><h2>전체 기능 지도</h2></div><p>카드를 누르면 배경·확정 결정·제외 범위·다음 할 일이 열립니다.</p></div>

        <div className="filter-panel">
          <label className="search-field"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="AI 채팅, 자동분류, 요금제처럼 검색" aria-label="기능 검색" />{query && <button onClick={() => setQuery('')} aria-label="검색어 지우기">×</button>}</label>
          <div className="area-chips" aria-label="기능 영역 필터">{areas.map((item) => <button key={item} className={area === item ? 'active' : ''} onClick={() => setArea(item)}>{item}</button>)}</div>
          <div className="filter-summary"><strong>{filtered.length}개</strong> 기능 표시 중 <button onClick={resetFilters}>필터 초기화</button></div>
        </div>

        <div className="area-groups">
          {areas.slice(1).map((groupArea) => {
            const groupFeatures = filtered.filter((feature) => feature.area === groupArea);
            if (!groupFeatures.length) return null;
            return <section className="area-group" key={groupArea}>
              <div className="area-title"><h3>{groupArea}</h3><span>{groupFeatures.length}</span></div>
              <div className="feature-grid">
                {groupFeatures.map((feature) => <button className={`feature-card status-${feature.status}`} key={feature.id} onClick={() => setSelected(feature)}>
                  <div className="feature-head"><span className="feature-icon">{feature.icon}</span><span className={`stage ${feature.status}`}>{statusMeta[feature.status].short}</span></div>
                  <small>{feature.scope}</small><h4>{feature.title}</h4><p>{feature.summary}</p>
                  <dl><div><dt>결정</dt><dd>{feature.product}</dd></div><div><dt>다음</dt><dd>{feature.next}</dd></div></dl>
                  <div className="card-foot"><span>{feature.spec ? '운영 명세 포함' : feature.owners.join(' · ')}</span><strong>상세 보기 →</strong></div>
                </button>)}
              </div>
            </section>;
          })}
          {!filtered.length && <div className="empty-state"><span>🔍</span><h3>조건에 맞는 기능이 없습니다</h3><p>검색어를 줄이거나 필터를 초기화해 보세요.</p><button onClick={resetFilters}>전체 기능 보기</button></div>}
        </div>
      </section>

      <section className="rules-section" id="rules">
        <div className="section-heading"><div><span className="section-kicker">HOW TO READ</span><h2>이 관제실을 보는 법</h2></div></div>
        <div className="rules-grid">
          <article><span>1</span><h3>제품 결정과 개발 상태를 분리</h3><p>결정이 끝나도 개발 전일 수 있고, 구현됐어도 검수가 남을 수 있습니다.</p></article>
          <article><span>2</span><h3>폐기한 안도 기록</h3><p>옛 문서가 다시 살아나지 않도록 하지 않는 것과 이유를 함께 남깁니다.</p></article>
          <article><span>3</span><h3>다음 행동은 한 문장</h3><p>누가 무엇을 끝내야 다음 단계로 넘어가는지 구체적으로 씁니다.</p></article>
          <article><span>4</span><h3>2주가 지나면 다시 확인</h3><p>최근 확인일이 오래된 기능은 실제 상태와 다른지 우선 점검합니다.</p></article>
        </div>
      </section>

      <footer><div><strong>모이딧 제품 관제실</strong><p>결정 · 개발 · 다음 할 일을 한곳에서</p></div><span>정본은 로컬 문서와 최신 대표 결정을 기준으로 갱신합니다.</span></footer>

      {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setSelected(null); }}>
        <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
          <button className="modal-close" onClick={() => setSelected(null)} aria-label="닫기">×</button>
          <div className="modal-top"><span className="modal-icon">{selected.icon}</span><div><small>{selected.area} · {selected.scope}</small><h2 id="detail-title">{selected.title}</h2></div><span className={`stage ${selected.status}`}>{statusMeta[selected.status].short}</span></div>
          <p className="modal-summary">{selected.summary}</p>
          <div className="why-box"><span>왜 이 결정을 하나요?</span><p>{areaBackground[selected.area]}</p>{mapForFeature(selected) && <button onClick={() => { setSelected(null); setSelectedMap(mapForFeature(selected)!); }}>관련 결정 지도 보기 →</button>}</div>
          {selected.spec && <section className="operation-spec" aria-label={`${selected.title} 운영 명세`}>
            <div className="spec-intro"><span>FUNCTION BRIEF</span><h3>{selected.spec.title}</h3><p>{selected.spec.purpose}</p></div>
            <div className="spec-flow"><div className="spec-flow-label">처음 열리는 곳</div>{selected.spec.entryPoints.map((item, index) => <div className="flow-step" key={item}><b>0{index + 1}</b><span>{item}</span></div>)}<div className="flow-result"><b>✓</b><span>셋 중 한 곳에서 완료하면<br/>같은 프로필을 세 기능이 재사용</span></div></div>
            <div className="spec-block"><h3>질문지와 조건</h3><div className="question-table"><div className="question-head"><span>사용자에게 묻는 말</span><span>선택지</span><span>언제 묻나</span><span>어디에 쓰나</span></div>{selected.spec.questions.map((item) => <div className="question-row" key={item.question}><strong>{item.question}</strong><span>{item.answer}</span><span>{item.condition}</span><span>{item.usedFor}</span></div>)}</div></div>
            <div className="spec-block"><h3>세 기능은 같은 답을 이렇게 씁니다</h3><div className="reuse-grid">{selected.spec.reuse.map((item) => <article key={item.feature}><strong>{item.feature}</strong><p>{item.rule}</p></article>)}</div></div>
            <div className="spec-columns"><div><h3>선택으로 묻는 것</h3><ul>{selected.spec.optional.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="not-asked"><h3>묻지 않는 것</h3><ul>{selected.spec.notAsked.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
            <div className="spec-columns"><div className="skip-box"><h3>건너뛰어도 되는 범위</h3><ul>{selected.spec.skipped.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="update-box"><h3>나중에 수정하면</h3><ul>{selected.spec.updates.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
          </section>}
          <div className="status-strip"><div><span>제품 결정</span><strong>{selected.product}</strong></div><div><span>개발 단계</span><strong>{statusMeta[selected.status].label}</strong></div><div><span>최근 확인</span><strong>2026.{selected.updated}</strong></div></div>
          <div className="modal-columns">
            <div><h3>✅ 확정된 결정</h3><ul>{selected.decisions.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div className="excluded"><h3>🚫 하지 않는 것</h3>{selected.excluded.length ? <ul>{selected.excluded.map((item) => <li key={item}>{item}</li>)}</ul> : <p>별도로 폐기된 항목이 없습니다.</p>}</div>
          </div>
          <div className="next-box"><span>다음 행동</span><strong>{selected.next}</strong><small>담당 · {selected.owners.join(' · ')}</small></div>
          <div className="doc-box"><span>원문 위치</span><code>{selected.doc}</code>{selected.url && <a href={selected.url} target="_blank" rel="noreferrer">{selected.webLabel ?? '상세 웹 문서 열기 ↗'}</a>}<small>정확한 문구·세부 명세를 확인할 때만 원문을 봅니다.</small></div>
        </section>
      </div>}

      {selectedMap && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setSelectedMap(null); }}>
        <section className="detail-modal decision-map-modal" role="dialog" aria-modal="true" aria-labelledby="map-title">
          <button className="modal-close" onClick={() => setSelectedMap(null)} aria-label="닫기">×</button>
          <div className="modal-top"><span className="modal-icon">{selectedMap.icon}</span><div><small>결정 지도 · {selectedMap.areas.join(' · ')}</small><h2 id="map-title">{selectedMap.title}</h2></div><span className="stage design">큰 방향 확정</span></div>
          <div className="map-why"><span>왜 이 결정을 하나요?</span><p>{selectedMap.why}</p></div>
          <div className="map-detail-grid"><div><h3>✅ 확정된 큰 결정</h3><ul>{selectedMap.decisions.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h3>↔ 이 결정이 바꾸는 것</h3><ul>{selectedMap.impacts.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
          <div className="next-box"><span>아직 남은 것</span><strong>{selectedMap.open}</strong></div>
          <div className="doc-box"><span>근거 원문</span><code>{selectedMap.source}</code><small>이 지도는 새 참여자를 위한 요약이며, 세부 규칙은 원문이 기준입니다.</small></div>
        </section>
      </div>}
    </main>
  );
}
