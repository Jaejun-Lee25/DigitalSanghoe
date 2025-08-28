# Overview

This is a Korean business community forum application called "대표님닷컴" (CEOs.com) - a comprehensive digital platform for business owners and entrepreneurs to share information and grow together. The application has evolved into a full-featured social community platform with advanced Korean-specific features including post reporting, user activity scoring (similar to Carrot Market), private messaging, and group chat functionality.

# Recent Changes

## January 28, 2025
- ✅ **게시글 신고 기능 완료**: 스팸, 부적절한 내용, 혐오 발언 등 다양한 신고 사유 선택 가능
- ✅ **사용자 프로필 및 활동 점수 시스템**: 당근마켓 스타일의 온도 시스템으로 커뮤니티 참여도 측정  
- ✅ **개인 메시지 시스템**: 1:1 개인 메시지 기능으로 직접 소통 가능
- ✅ **그룹 채팅 기능**: 주제별 실시간 그룹 채팅방 (일반, 스타트업, 마케팅, 법무/세무)
- ✅ **확장된 데이터베이스 스키마**: 신고, 프로필, 메시징, 채팅룸 등 모든 고급 기능 지원
- ✅ **완전한 한국어 지원**: Noto Sans KR 폰트 적용으로 최적화된 한국어 표시

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite for development and production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth with OpenID Connect integration
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful API endpoints with proper error handling

## Database Design
- **Database**: PostgreSQL via Neon serverless
- **Schema**: Comprehensive schema with tables for users, posts, comments, categories, likes, and sessions
- **Relationships**: Proper foreign key relationships between entities
- **Features**: UUID primary keys, timestamps, and optimized indexes

## Authentication & Authorization
- **Provider**: Replit Auth using OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions with connect-pg-simple
- **Security**: HTTPS-only cookies, proper CORS handling
- **User Management**: Automatic user creation/updates on authentication

## Key Features
- **Multi-category Forum**: Organized discussion boards (anonymous, information, Q&A, startup reviews, marketing, legal, general)
- **Advanced Community Features**: Post reporting system with multiple report categories
- **User Profile & Activity Scoring**: Carrot Market-style temperature system for community engagement
- **Private Messaging**: 1:1 direct messaging between users
- **Group Chat System**: Real-time group chat rooms for different business topics
- **Post Management**: Create, read, update, delete posts with rich content
- **Comment System**: Threaded commenting on posts
- **Like System**: User engagement through post likes
- **Search Functionality**: Full-text search across posts and categories
- **Anonymous Posting**: Optional anonymous post creation
- **Responsive Design**: Mobile-first responsive UI
- **Real-time Updates**: Optimistic updates with React Query
- **Korean Language Optimization**: Complete Korean language support with proper fonts

## Development Architecture
- **Monorepo Structure**: Shared schema and types between frontend and backend
- **Hot Reloading**: Vite HMR for rapid development
- **Type Safety**: End-to-end TypeScript with shared validation schemas
- **Code Organization**: Feature-based component structure with UI component library

# External Dependencies

## Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL database hosting
- **Replit Environment**: Development and deployment platform with integrated auth

## UI & Styling
- **Radix UI**: Headless UI component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Noto Sans KR for Korean language support

## Backend Services
- **Neon Serverless**: PostgreSQL driver optimized for serverless environments
- **WebSocket Support**: ws library for Neon database connections
- **OpenID Client**: Authentication protocol implementation

## Development Tools
- **Drizzle Kit**: Database migration and schema management
- **React Query Devtools**: Development debugging tools
- **Vite Plugins**: Development enhancers including error overlay and cartographer

## Form & Validation
- **Zod**: Runtime type validation and schema parsing
- **React Hook Form**: Performant form library with validation
- **Date-fns**: Date manipulation and formatting utilities

The application follows modern web development best practices with a focus on type safety, performance, and user experience, specifically tailored for Korean business community needs.