import { db } from "./db";
import { users, categories, posts } from "@shared/schema";
import { eq } from "drizzle-orm";

export async function seedProductionData() {
  try {
    console.log("🌱 Checking if production data needs seeding...");

    // Always ensure admin user exists first
    const adminEmail = 'rcif@kookmin.ac.kr';
    const existingAdmin = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);
    
    if (existingAdmin.length === 0) {
      console.log("👑 Creating admin user...");
      await db.insert(users).values({
        id: '03e59f4c-a048-40a9-866b-abb559a11c75',
        email: adminEmail,
        firstName: '시스템',
        lastName: '관리자',
        nickname: 'SuperAdmin',
        phone: '010-0000-0000',
        password: '$2b$12$umuj5VsBFC6P7Y0FqoOpzOo8K2Lv1RagvT540Ddx7xQYzPXv1Y2/e',
        isAdmin: true,
        activityScore: 50000,
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastActiveAt: new Date(),
      }).onConflictDoNothing();
      console.log("✅ Admin user created");
    }

    // Always ensure categories exist with exact IDs from dev
    const existingCategories = await db.select().from(categories).limit(1);
    if (existingCategories.length === 0) {
      console.log("📝 Creating categories...");
      
      const categoryData = [
        { id: "109a6ede-2a28-457b-837b-a9f5283f42da", name: "익명게시판", slug: "anonymous", description: "익명으로 소통하는 자유로운 공간", color: "#8b5cf6" },
        { id: "5188da94-9f5c-415b-9616-851772ceafb1", name: "정보게시판", slug: "information", description: "유용한 비즈니스 정보를 공유하는 공간", color: "#2563eb" },
        { id: "709feaa9-d0ce-4928-91b6-e27546dbc4c0", name: "질문/답변", slug: "qna", description: "궁금한 것을 묻고 답하는 공간", color: "#3b82f6" },
        { id: "a7db6895-6e96-4acc-99ed-a8022e9e1de4", name: "창업후기", slug: "startup-review", description: "창업 경험담을 나누는 공간", color: "#10b981" },
        { id: "7c0e477a-13d3-4526-a9f9-da17f83ee181", name: "마케팅팁", slug: "marketing", description: "마케팅 노하우를 공유하는 공간", color: "#f59e0b" },
        { id: "4d7bbe2c-956f-493f-b933-db181b9e5524", name: "세무/법무", slug: "legal", description: "세무와 법무 관련 정보를 다루는 공간", color: "#ef4444" },
        { id: "d92c92e6-6e88-421d-89fd-03e621790668", name: "자유게시판", slug: "free", description: "자유롭게 소통하는 공간", color: "#6b7280" },
        { id: "026ccf09-8438-4c86-a70e-33a58ba25907", name: "AI 활용", slug: "ai-utilization", description: "ChatGPT, 클로드, 미드저니 등 AI 도구를 활용한 비즈니스 사례와 노하우를 공유하는 게시판입니다.", color: "#6B7280" },
        { id: "f7c8b298-0746-4afd-a1cf-5de1fd1a98cc", name: "디지털 전환", slug: "digital-transformation", description: "아날로그에서 디지털로의 전환, 온라인 진출, 시스템 구축 경험을 나누는 게시판입니다.", color: "#6B7280" },
      ];

      for (const category of categoryData) {
        try {
          await db.insert(categories).values(category).onConflictDoNothing();
        } catch (error) {
          // Ignore category insertion errors
        }
      }
      console.log("✅ Categories created");
    }

    // Check if we already have posts
    const existingPosts = await db.select().from(posts).limit(1);
    if (existingPosts.length > 0) {
      console.log("✅ Production data already exists, skipping post seed");
      return;
    }

    console.log("📝 Seeding production data...");

    // Create sample users first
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
      },
    ];

    // Insert users
    for (const user of sampleUsers) {
      try {
        await db.insert(users).values(user).onConflictDoNothing();
      } catch (error) {
        // Ignore user insertion errors
      }
    }

    // Use exact category IDs from dev database
    const categoryIds = {
      anonymous: "109a6ede-2a28-457b-837b-a9f5283f42da",
      information: "5188da94-9f5c-415b-9616-851772ceafb1",
      qna: "709feaa9-d0ce-4928-91b6-e27546dbc4c0",
      "startup-review": "a7db6895-6e96-4acc-99ed-a8022e9e1de4",
      marketing: "7c0e477a-13d3-4526-a9f9-da17f83ee181",
      legal: "4d7bbe2c-956f-493f-b933-db181b9e5524",
      free: "d92c92e6-6e88-421d-89fd-03e621790668",
      "ai-utilization": "026ccf09-8438-4c86-a70e-33a58ba25907",
      "digital-transformation": "f7c8b298-0746-4afd-a1cf-5de1fd1a98cc",
    };

    // Create sample posts with exact IDs
    const samplePosts = [
      {
        id: "c3e2fca0-e386-4c0c-a567-ddc5c9f0b485",
        title: "[공지] 12월 이달의 우수 사업자 시상식 안내",
        content: "안녕하세요, 대표님닷컴 운영진입니다.\n\n매월 진행하는 이달의 우수 사업자 시상식을 다음과 같이 진행합니다.\n\n📅 일시: 12월 30일 (토) 오후 2시\n📍 장소: 강남구 테헤란로 삼성동 코엑스\n🏆 시상 내용:\n- 매출 성장률 1위: 300만원 상당 마케팅 패키지\n- 커뮤니티 기여도 1위: 200만원 상상 교육 프로그램\n- 신규 사업자 우수상: 100만원 상당 컨설팅 바우처\n\n참가 신청은 12월 25일까지 받습니다.\n많은 관심과 참여 부탁드립니다!",
        categoryId: categoryIds.information,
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
        content: "인스타그램 광고를 한 달째 돌리고 있는데 매출이 거의 없습니다.\n\n현재 상황:\n- 하루 광고비: 10만원\n- 타겟: 20-40대 여성\n- 상품: 여성 의류\n- 클릭률: 1.2%\n- 전환율: 0.3%\n\n어디서 문제인지 모르겠어요. 광고 소재가 문제인지, 타겟팅이 잘못된 건지...\n\n성공하신 분들 조언 부탁드립니다!",
        categoryId: categoryIds.qna,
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
        content: "코로나를 계기로 20년 된 오프라인 의류매장을 온라인으로 전환했습니다.\n\n전환 과정:\n1단계: 현황 분석과 목표 설정\n- 기존 고객 분석\n- 온라인 진출 목표 수립\n- 예산 계획 (총 3000만원)\n\n2단계: 기술 인프라 구축\n- 쇼핑몰 플랫폼 선택 (카페24)\n- 결제 시스템 연동 (이니시스)\n- 재고 관리 시스템 도입\n- 배송 업체 계약\n\n3단계: 콘텐츠 제작\n- 상품 사진 전문 촬영\n- 상세페이지 제작\n- 브랜드 스토리 작성\n- SNS 계정 개설\n\n4단계: 마케팅 전략\n- 네이버 쇼핑 입점\n- 인스타그램 마케팅\n- 기존 고객 온라인 유도\n- 온라인 전용 이벤트\n\n결과 (1년 후):\n- 온라인 매출: 월 5000만원\n- 전체 매출 70% 증가\n- 고객층 20-30대로 확장\n- 전국 배송으로 시장 확대\n\n가장 중요한 건 단계적 접근과 기존 고객 관계 유지였어요.",
        categoryId: categoryIds["digital-transformation"],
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
        content: "작은 온라인쇼핑몰 운영하는데 직원 한 명이 24시간 상담하기엔 한계가 있었어요.\n\n그래서 ChatGPT API를 활용해서 1차 상담을 자동화했습니다.\n\n구현 방법:\n1. 자주 묻는 질문 500개 정리\n2. ChatGPT에게 우리 브랜드 톤앤매너 학습시킴\n3. 웹사이트에 챗봇 연동\n4. 복잡한 문의는 직원에게 연결\n\n결과:\n- 상담 응답 시간: 24시간 → 즉시\n- 고객 만족도: 85% → 94%\n- 매출: 월 3000만원 → 4000만원\n- 직원 업무 효율성 60% 향상\n\n초기 구축비: 200만원\n월 운영비: 30만원\n\n투자 대비 효과가 정말 좋았어요!",
        categoryId: categoryIds["ai-utilization"],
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
        content: "동일한 상품으로 두 플랫폼을 6개월간 운영한 결과를 공유합니다.\n\n상품: 프리미엄 화장품 세트 (정가 15만원)\n\n네이버 스마트스토어:\n- 월 평균 판매량: 80개\n- 수수료율: 5.5%\n- 광고비: 월 150만원\n- 순이익: 월 680만원\n\n쿠팡 파트너스:\n- 월 평균 판매량: 120개\n- 수수료율: 8.5%\n- 광고비: 월 80만원\n- 순이익: 월 920만원\n\n의외로 쿠팡이 더 수익성이 좋았어요!\n\n이유:\n1. 쿠팡의 빠른 배송으로 고객 만족도 높음\n2. 네이버 대비 광고 경쟁이 덜 치열\n3. 쿠팡 로켓배송 효과\n\n하지만 네이버는 브랜드 인지도 구축에 더 유리하더라고요.",
        categoryId: categoryIds.marketing,
        authorId: "user_003",
        isAnonymous: false,
        isNotice: false,
        viewCount: 2341,
        commentCount: 8,
        likeCount: 45,
        createdAt: new Date("2025-08-24T14:22:33.456Z"),
        updatedAt: new Date("2025-08-27T14:22:33.456Z"),
      },
    ];

    // Insert posts
    for (const post of samplePosts) {
      try {
        await db.insert(posts).values(post).onConflictDoNothing();
      } catch (error) {
        console.log(`Skipping post ${post.title} - may already exist or have constraint issues`);
      }
    }

    console.log(`✅ Production seeding completed! Created ${samplePosts.length} sample posts`);

  } catch (error) {
    console.log("Warning: Production seeding failed, but server will continue:", error);
  }
}