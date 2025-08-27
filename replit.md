# Overview

This is a Korean business community forum application called "대표님닷컴" (CEOs.com) - a digital platform for business owners and entrepreneurs to share information and grow together. The application is built as a full-stack web platform with React frontend and Express backend, featuring user authentication, post creation, commenting, categorization, and search functionality.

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
- **Post Management**: Create, read, update, delete posts with rich content
- **Comment System**: Threaded commenting on posts
- **Like System**: User engagement through post likes
- **Search Functionality**: Full-text search across posts and categories
- **Anonymous Posting**: Optional anonymous post creation
- **Responsive Design**: Mobile-first responsive UI
- **Real-time Updates**: Optimistic updates with React Query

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