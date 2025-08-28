import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "../shared/schema";
import { users, categories, posts, comments } from "../shared/schema";

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });

async function seedProduction() {
  console.log("🌱 Starting production database seeding...");

  try {
    // Check if data already exists
    const existingPosts = await db.select().from(posts).limit(1);
    if (existingPosts.length > 0) {
      console.log("✅ Production database already has data, skipping seed");
      return;
    }

    // 1. Create sample users
    const sampleUsers = [
      {
        id: "user_001",
        email: "ceo1@shopmaster.kr",
        firstName: "김",
        lastName: "대표",
        profileImageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
        createdAt: new Date("2025-07-28T07:15:54.685Z"),
        updatedAt: new Date("2025-08-27T07:15:54.685Z"),
      },
      {
        id: "user_002",
        email: "founder@techstart.kr",
        firstName: "이",
        lastName: "대표",
        profileImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
        createdAt: new Date("2025-08-05T07:15:54.685Z"),
        updatedAt: new Date("2025-08-27T07:15:54.685Z"),
      },
      {
        id: "user_003",
        email: "ceo@foodtech.kr",
        firstName: "박",
        lastName: "대표",
        profileImageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b6f5?w=100&h=100&fit=crop&crop=face",
        createdAt: new Date("2025-08-10T07:15:54.685Z"),
        updatedAt: new Date("2025-08-27T07:15:54.685Z"),
      },
      {
        id: "user_004",
        email: "founder@innovate.kr",
        firstName: "최",
        lastName: "대표",
        profileImageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face",
        createdAt: new Date("2025-08-12T07:15:54.685Z"),
        updatedAt: new Date("2025-08-27T07:15:54.685Z"),
      },
      {
        id: "user_005",
        email: "ceo@fashiontech.kr",
        firstName: "정",
        lastName: "대표",
        profileImageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
        createdAt: new Date("2025-08-17T07:15:54.685Z"),
        updatedAt: new Date("2025-08-27T07:15:54.685Z"),
      }
    ];

    // Insert users
    for (const user of sampleUsers) {
      await db.insert(users).values(user).onConflictDoNothing();
    }

    // 2. Get categories
    const allCategories = await db.select().from(categories);
    const categoryMap = Object.fromEntries(allCategories.map(c => [c.slug, c.id]));

    // 3. Create sample posts
    const samplePosts = [
      {
        id: "c3e2fca0-e386-4c0c-a567-ddc5c9f0b485",
        title: "[공지] 12월 이달의 우수 사업자 시상식 안내",
        content: `안녕하세요, 대표님닷컴 운영진입니다.

매월 진행하는 이달의 우수 사업자 시상식을 다음과 같이 진행합니다.

📅 일시: 12월 30일 (토) 오후 2시
📍 장소: 강남구 테헤란로 삼성동 코엑스
🏆 시상 내용:
- 매출 성장률 1위: 300만원 상당 마케팅 패키지
- 커뮤니티 기여도 1위: 200만원 상상 교육 프로그램
- 신규 사업자 우수상: 100만원 상당 컨설팅 바우처

참가 신청은 12월 25일까지 받습니다.
많은 관심과 참여 부탁드립니다!`,
        categoryId: categoryMap["information"],
        authorId: "user_001",
        isAnonymous: false,
        isNotice: true,
        viewCount: 3456,
        commentCount: 0,
        likeCount: 0,
        createdAt: new Date("2025-08-26T07:17:37.241Z"),
        updatedAt: new Date("2025-08-27T07:17:37.241Z"),
      },
      {
        id: "74ef1fc2-4278-4883-8bed-fb546bcb49c1",
        title: "인스타그램 광고비 하루 10만원인데 효과가 없어요ㅠㅠ",
        content: `인스타그램 광고를 한 달째 돌리고 있는데 매출이 거의 없습니다.

현재 상황:
- 하루 광고비: 10만원
- 타겟: 20-40대 여성
- 상품: 여성 의류
- 클릭률: 1.2%
- 전환율: 0.3%

어디서 문제인지 모르겠어요. 광고 소재가 문제인지, 타겟팅이 잘못된 건지...

성공하신 분들 조언 부탁드립니다!`,
        categoryId: categoryMap["qna"],
        authorId: "user_004",
        isAnonymous: false,
        isNotice: false,
        viewCount: 678,
        commentCount: 2,
        likeCount: 0,
        createdAt: new Date("2025-08-27T02:16:51.062Z"),
        updatedAt: new Date("2025-08-27T07:16:51.062Z"),
      },
      {
        id: "b435ea17-bcfc-4b47-ba00-c85a87cdbf05",
        title: "오프라인 매장을 온라인으로 전환한 완벽 가이드",
        content: `코로나를 계기로 20년 된 오프라인 의류매장을 온라인으로 전환했습니다.

전환 과정:
1단계: 현황 분석과 목표 설정
- 기존 고객 분석
- 온라인 진출 목표 수립
- 예산 계획 (총 3000만원)

2단계: 기술 인프라 구축
- 쇼핑몰 플랫폼 선택 (카페24)
- 결제 시스템 연동 (이니시스)
- 재고 관리 시스템 도입
- 배송 업체 계약

3단계: 콘텐츠 제작
- 상품 사진 전문 촬영
- 상세페이지 제작
- 브랜드 스토리 작성
- SNS 계정 개설

4단계: 마케팅 전략
- 네이버 쇼핑 입점
- 인스타그램 마케팅
- 기존 고객 온라인 유도
- 온라인 전용 이벤트

결과 (1년 후):
- 온라인 매출: 월 5000만원
- 전체 매출 70% 증가
- 고객층 20-30대로 확장
- 전국 배송으로 시장 확대

가장 중요한 건 단계적 접근과 기존 고객 관계 유지였어요.`,
        categoryId: categoryMap["digital-transformation"],
        authorId: "user_005",
        isAnonymous: false,
        isNotice: false,
        viewCount: 3456,
        commentCount: 0,
        likeCount: 0,
        createdAt: new Date("2025-08-26T07:48:41.133Z"),
        updatedAt: new Date("2025-08-27T07:48:41.133Z"),
      },
      {
        id: "a1b2c3d4-e5f6-7890-1234-567890abcdef",
        title: "ChatGPT로 고객 상담 자동화했더니 매출이 30% 증가!",
        content: `작은 온라인쇼핑몰 운영하는데 직원 한 명이 24시간 상담하기엔 한계가 있었어요.

그래서 ChatGPT API를 활용해서 1차 상담을 자동화했습니다.

구현 방법:
1. 자주 묻는 질문 500개 정리
2. ChatGPT에게 우리 브랜드 톤앤매너 학습시킴
3. 웹사이트에 챗봇 연동
4. 복잡한 문의는 직원에게 연결

결과:
- 상담 응답 시간: 24시간 → 즉시
- 고객 만족도: 85% → 94%
- 매출: 월 3000만원 → 4000만원
- 직원 업무 효율성 60% 향상

초기 구축비: 200만원
월 운영비: 30만원

투자 대비 효과가 정말 좋았어요!`,
        categoryId: categoryMap["ai-utilization"],
        authorId: "user_002",
        isAnonymous: false,
        isNotice: false,
        viewCount: 1234,
        commentCount: 5,
        likeCount: 23,
        createdAt: new Date("2025-08-25T09:30:15.123Z"),
        updatedAt: new Date("2025-08-27T09:30:15.123Z"),
      },
      {
        id: "f9e8d7c6-b5a4-9382-7160-549382716048",
        title: "네이버 스마트스토어 vs 쿠팡 파트너스 실제 수익 비교",
        content: `동일한 상품으로 두 플랫폼을 6개월간 운영한 결과를 공유합니다.

상품: 프리미엄 화장품 세트 (정가 15만원)

네이버 스마트스토어:
- 월 평균 판매량: 80개
- 수수료율: 5.5%
- 광고비: 월 150만원
- 순이익: 월 680만원

쿠팡 파트너스:
- 월 평균 판매량: 120개
- 수수료율: 8.5%
- 광고비: 월 80만원
- 순이익: 월 920만원

의외로 쿠팡이 더 수익성이 좋았어요!

이유:
1. 쿠팡의 빠른 배송으로 고객 만족도 높음
2. 네이버 대비 광고 경쟁이 덜 치열
3. 쿠팡 로켓배송 효과

하지만 네이버는 브랜드 인지도 구축에 더 유리하더라고요.`,
        categoryId: categoryMap["marketing"],
        authorId: "user_003",
        isAnonymous: false,
        isNotice: false,
        viewCount: 2341,
        commentCount: 8,
        likeCount: 45,
        createdAt: new Date("2025-08-24T14:22:33.456Z"),
        updatedAt: new Date("2025-08-27T14:22:33.456Z"),
      }
    ];

    // Insert posts
    for (const post of samplePosts) {
      await db.insert(posts).values(post).onConflictDoNothing();
    }

    console.log("✅ Production database seeded successfully!");
    console.log(`📊 Created ${sampleUsers.length} users and ${samplePosts.length} posts`);

  } catch (error) {
    console.error("❌ Error seeding production database:", error);
    throw error;
  }
}

// Run seeding
seedProduction()
  .then(() => {
    console.log("🎉 Seeding complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Seeding failed:", error);
    process.exit(1);
  });

export { seedProduction };