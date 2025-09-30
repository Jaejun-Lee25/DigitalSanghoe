import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { requireAuth as requireAuthCustom, getCurrentUser, hashPassword, validatePassword } from "./auth";
import { insertPostSchema, insertCommentSchema, insertCategorySchema, insertPostReportSchema, insertPrivateMessageSchema, insertChatRoomSchema, insertChatMessageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth (keep for existing users)
  await setupAuth(app);
  
  // Apply getCurrentUser middleware globally
  app.use(getCurrentUser);

  // Custom Auth Routes
  const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    firstName: z.string().min(1),
    lastName: z.string().optional(),
    nickname: z.string().min(2),
    phone: z.string().optional(),
  });

  const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      console.log("🔥 회원가입 요청 받음:", req.body);
      const userData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }

      // Create new user
      const hashedPassword = await hashPassword(userData.password);
      const newUser = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      console.log("✅ 새 사용자 생성 성공:", newUser.email, "ID:", newUser.id);

      // Set session
      req.session!.userId = newUser.id;
      console.log("🍪 세션 설정됨:", req.session.userId);
      
      // Explicitly save session to ensure cookie is set
      req.session.save((err: any) => {
        if (err) {
          console.error("❌ 세션 저장 실패:", err);
        } else {
          console.log("✅ 세션 저장 성공");
        }
      });
      
      // Don't send password back
      const { password, ...userWithoutPassword } = newUser;
      console.log("📤 회원가입 응답 전송 중");
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("❌ Registration error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.validateUser(email, password);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // Set session
      req.session!.userId = user.id;
      console.log("🍪 로그인 세션 설정됨:", req.session.userId);
      
      // Explicitly save session to ensure cookie is set
      req.session.save((err: any) => {
        if (err) {
          console.error("❌ 로그인 세션 저장 실패:", err);
          return res.status(500).json({ error: "Failed to save session" });
        }
        
        console.log("✅ 로그인 세션 저장 성공");
        
        // Don't send password back
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session?.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.clearCookie('connect.sid');
      res.json({ message: "Logged out successfully" });
    });
  });

  // Auth routes (support both Replit and custom auth)
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      let user = null;
      
      // Try custom auth first (session-based)
      if (req.session?.userId) {
        user = await storage.getUser(req.session.userId);
      }
      // Fallback to Replit auth for existing users
      else if (req.user && req.isAuthenticated()) {
        const userId = req.user?.id || 'anonymous';
        user = await storage.getUser(userId);
      }
      
      if (!user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      // Don't send password back
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Category routes
  app.get('/api/categories', async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post('/api/categories', async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(400).json({ message: "Failed to create category" });
    }
  });

  // Post routes
  app.get('/api/posts', async (req, res) => {
    try {
      const categoryId = req.query.categoryId as string;
      const search = req.query.search as string;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const result = await storage.getPosts(categoryId, search, page, limit);
      res.json(result);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.get('/api/posts/:id', async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      // Increment view count
      await storage.incrementViewCount(req.params.id);
      
      res.json(post);
    } catch (error) {
      console.error("Error fetching post:", error);
      res.status(500).json({ message: "Failed to fetch post" });
    }
  });

  app.post('/api/posts', async (req: any, res) => {
    try {
      const userId = req.user?.id || 'anonymous';
      const postData = insertPostSchema.parse({
        ...req.body,
        authorId: userId
      });
      
      const post = await storage.createPost(postData);
      res.json(post);
    } catch (error) {
      console.error("Error creating post:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid post data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.put('/api/posts/:id', async (req: any, res) => {
    try {
      const userId = req.user?.id || 'anonymous';
      const post = await storage.getPost(req.params.id);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      if (post.authorId !== userId) {
        return res.status(403).json({ message: "Not authorized to edit this post" });
      }
      
      const updates = insertPostSchema.partial().parse(req.body);
      const updatedPost = await storage.updatePost(req.params.id, updates);
      
      res.json(updatedPost);
    } catch (error) {
      console.error("Error updating post:", error);
      res.status(500).json({ message: "Failed to update post" });
    }
  });

  app.delete('/api/posts/:id', async (req: any, res) => {
    try {
      const userId = req.user?.id || 'anonymous';
      const post = await storage.getPost(req.params.id);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      if (post.authorId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this post" });
      }
      
      const deleted = await storage.deletePost(req.params.id);
      
      if (deleted) {
        res.json({ message: "Post deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete post" });
      }
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Failed to delete post" });
    }
  });

  // Comment routes
  app.post('/api/posts/:id/comments', async (req: any, res) => {
    try {
      const userId = req.user?.id || 'anonymous';
      const commentData = insertCommentSchema.parse({
        ...req.body,
        postId: req.params.id,
        authorId: userId
      });
      
      const comment = await storage.createComment(commentData);
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Like routes
  app.post('/api/posts/:id/like', async (req: any, res) => {
    try {
      const userId = req.user?.id || 'anonymous';
      const liked = await storage.toggleLike(req.params.id, userId);
      res.json({ liked });
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  app.get('/api/user/likes', async (req: any, res) => {
    try {
      const userId = req.user?.id || 'anonymous';
      const likes = await storage.getUserLikes(userId);
      res.json(likes);
    } catch (error) {
      console.error("Error fetching user likes:", error);
      res.status(500).json({ message: "Failed to fetch user likes" });
    }
  });

  // Report routes
  app.post('/api/posts/:id/report', async (req: any, res) => {
    try {
      const userId = req.user?.id || 'anonymous';
      const reportData = insertPostReportSchema.parse({
        ...req.body,
        postId: req.params.id,
        reporterId: userId
      });
      
      const report = await storage.createPostReport(reportData);
      res.json(report);
    } catch (error) {
      console.error("Error creating report:", error);
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  // User profile routes
  app.get('/api/users/:userId', async (req, res) => {
    try {
      const profile = await storage.getUserProfile(req.params.userId);
      if (!profile) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  // Message routes
  app.get('/api/messages', requireAuthCustom, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const conversations = await storage.getUserMessages(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get('/api/messages/conversations/:participantId', requireAuthCustom, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const participantId = req.params.participantId;
      
      const messages = await storage.getConversationMessages(userId, participantId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching conversation messages:", error);
      res.status(500).json({ message: "Failed to fetch conversation messages" });
    }
  });

  app.post('/api/messages', requireAuthCustom, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const messageData = insertPrivateMessageSchema.parse({
        ...req.body,
        senderId: userId
      });
      
      const message = await storage.sendMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.post('/api/messages/new', requireAuthCustom, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { recipientEmail, content } = req.body;
      
      // Find recipient by email
      const recipient = await storage.getUserByEmail(recipientEmail);
      if (!recipient) {
        return res.status(404).json({ message: "사용자를 찾을 수 없습니다" });
      }
      
      const messageData = insertPrivateMessageSchema.parse({
        senderId: userId,
        receiverId: recipient.id,
        content
      });
      
      const message = await storage.sendMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error sending new message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Chat room routes
  app.get('/api/chat/rooms', requireAuthCustom, async (req: any, res) => {
    try {
      const rooms = await storage.getChatRooms();
      res.json(rooms);
    } catch (error) {
      console.error("Error fetching chat rooms:", error);
      res.status(500).json({ message: "Failed to fetch chat rooms" });
    }
  });

  app.post('/api/chat/rooms', requireAuthCustom, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const roomData = insertChatRoomSchema.parse({
        ...req.body,
        creatorId: userId
      });
      const room = await storage.createChatRoom(roomData);
      res.json(room);
    } catch (error) {
      console.error("Error creating chat room:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid room data" });
      }
      res.status(500).json({ message: "Failed to create chat room" });
    }
  });

  app.get('/api/chat/rooms/search', requireAuthCustom, async (req: any, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "검색어를 입력해주세요" });
      }
      const rooms = await storage.searchChatRooms(query);
      res.json(rooms);
    } catch (error) {
      console.error("Error searching chat rooms:", error);
      res.status(500).json({ message: "Failed to search chat rooms" });
    }
  });

  app.patch('/api/chat/rooms/:roomId/tags', requireAuthCustom, async (req: any, res) => {
    try {
      const { tags } = req.body;
      if (!Array.isArray(tags)) {
        return res.status(400).json({ message: "태그는 배열이어야 합니다" });
      }
      const room = await storage.updateChatRoomTags(req.params.roomId, tags);
      res.json(room);
    } catch (error) {
      console.error("Error updating chat room tags:", error);
      res.status(500).json({ message: "Failed to update chat room tags" });
    }
  });

  app.get('/api/chat/rooms/:roomId/messages', requireAuthCustom, async (req: any, res) => {
    try {
      const userId = req.user.id;
      // Check if user is a member of the room
      const isMember = await storage.isRoomMember(req.params.roomId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "채팅방 멤버만 메시지를 볼 수 있습니다" });
      }
      
      const messages = await storage.getChatMessages(req.params.roomId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.post('/api/chat/rooms/:roomId/messages', requireAuthCustom, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user is a member of the room
      const isMember = await storage.isRoomMember(req.params.roomId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "채팅방 멤버만 메시지를 보낼 수 있습니다" });
      }
      
      const messageData = insertChatMessageSchema.parse({
        chatRoomId: req.params.roomId,
        senderId: userId,
        content: req.body.content
      });
      
      const message = await storage.sendChatMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error sending chat message:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data" });
      }
      res.status(500).json({ message: "Failed to send chat message" });
    }
  });

  app.post('/api/chat/rooms/:roomId/join', requireAuthCustom, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const roomId = req.params.roomId;
      
      // Check if room exists and get room info
      const room = await storage.getChatRoom(roomId);
      if (!room) {
        return res.status(404).json({ message: "채팅방을 찾을 수 없습니다" });
      }
      
      // For now, allow joining all rooms (private room protection can be added later)
      await storage.joinChatRoom(roomId, userId);
      res.json({ message: "채팅방에 참여했습니다" });
    } catch (error) {
      console.error("Error joining chat room:", error);
      res.status(500).json({ message: "Failed to join chat room" });
    }
  });

  // Stats route
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Admin routes (관리자 전용)
  
  // 관리자 권한 확인 미들웨어
  function requireAdmin(req: any, res: Response, next: NextFunction) {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ error: "관리자 권한이 필요합니다" });
    }
    next();
  }

  // 관리자 통계
  app.get('/api/admin/stats', requireAuthCustom, requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ error: "통계 조회에 실패했습니다" });
    }
  });

  // 사용자 목록 (관리자용)
  app.get('/api/admin/users', requireAuthCustom, requireAdmin, async (req, res) => {
    try {
      const { page = 1, limit = 20 } = req.query;
      const users = await storage.getAllUsers(Number(page), Number(limit));
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "사용자 목록 조회에 실패했습니다" });
    }
  });

  // 신고 목록 (관리자용)
  app.get('/api/admin/reports', requireAuthCustom, requireAdmin, async (req, res) => {
    try {
      const { status = 'all', page = 1, limit = 20 } = req.query;
      const reports = await storage.getReports(
        status as string, 
        Number(page), 
        Number(limit)
      );
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ error: "신고 목록 조회에 실패했습니다" });
    }
  });

  // 사용자 인증 부여
  app.post('/api/admin/users/:userId/verify', requireAuthCustom, requireAdmin, async (req, res) => {
    try {
      await storage.verifyUser(req.params.userId);
      res.json({ message: "사용자 인증이 완료되었습니다" });
    } catch (error) {
      console.error("Error verifying user:", error);
      res.status(500).json({ error: "사용자 인증에 실패했습니다" });
    }
  });

  // 사용자 차단
  app.post('/api/admin/users/:userId/ban', requireAuthCustom, requireAdmin, async (req, res) => {
    try {
      const { reason } = req.body;
      await storage.banUser(req.params.userId, reason || '관리자에 의해 차단됨');
      res.json({ message: "사용자가 차단되었습니다" });
    } catch (error) {
      console.error("Error banning user:", error);
      res.status(500).json({ error: "사용자 차단에 실패했습니다" });
    }
  });

  // 사용자 차단 해제
  app.post('/api/admin/users/:userId/unban', requireAuthCustom, requireAdmin, async (req, res) => {
    try {
      await storage.unbanUser(req.params.userId);
      res.json({ message: "사용자 차단이 해제되었습니다" });
    } catch (error) {
      console.error("Error unbanning user:", error);
      res.status(500).json({ error: "사용자 차단 해제에 실패했습니다" });
    }
  });

  // 비밀번호 초기화
  app.post('/api/admin/users/:userId/reset-password', requireAuthCustom, requireAdmin, async (req, res) => {
    try {
      const tempPassword = await storage.resetUserPassword(req.params.userId);
      res.json({ message: "비밀번호가 초기화되었습니다", tempPassword });
    } catch (error) {
      console.error("Error resetting password:", error);
      res.status(500).json({ error: "비밀번호 초기화에 실패했습니다" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
