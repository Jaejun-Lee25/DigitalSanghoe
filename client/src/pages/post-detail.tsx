import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Eye, MessageSquare, Heart, Edit, Trash2, Flag, Mail } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export default function PostDetail() {
  const { postId } = useParams<{ postId: string }>();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [comment, setComment] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);

  const { data: post, isLoading } = useQuery<any>({
    queryKey: ["/api/posts", postId],
    queryFn: async () => {
      const response = await fetch(`/api/posts/${postId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch post");
      }
      return response.json();
    },
    enabled: !!postId,
  });

  const { data: userLikes = [] } = useQuery<string[]>({
    queryKey: ["/api/user/likes"],
    enabled: isAuthenticated,
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      await apiRequest("POST", `/api/posts/${postId}/comments`, { content });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/posts", postId] });
      await queryClient.refetchQueries({ queryKey: ["/api/posts", postId] });
      setComment("");
      toast({
        title: "댓글이 작성되었습니다",
        description: "댓글이 성공적으로 등록되었습니다.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "로그인이 필요합니다",
          description: "댓글 작성을 위해 로그인해주세요.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "댓글 작성 실패",
        description: "댓글 작성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/posts/${postId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/likes"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "로그인이 필요합니다",
          description: "좋아요를 위해 로그인해주세요.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "오류가 발생했습니다",
        description: "좋아요 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/posts/${postId}`, {});
    },
    onSuccess: () => {
      toast({
        title: "게시글이 삭제되었습니다",
        description: "게시글이 성공적으로 삭제되었습니다.",
      });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "삭제 실패",
        description: "게시글 삭제 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/posts/${postId}/report`, {
        reason: reportReason,
        description: reportDescription
      });
    },
    onSuccess: () => {
      setIsReportDialogOpen(false);
      setReportReason("");
      setReportDescription("");
      toast({
        title: "신고가 접수되었습니다",
        description: "관리자가 검토 후 조치하겠습니다.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "로그인이 필요합니다",
          description: "신고를 위해 로그인해주세요.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "신고 접수에 실패했습니다",
        description: "다시 시도해 주세요.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">게시글을 찾을 수 없습니다</h1>
            <Button onClick={() => setLocation("/")} data-testid="button-back-home">
              홈으로 돌아가기
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isLiked = userLikes.includes(postId!);
  const isAuthor = user?.id === post?.authorId;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Sidebar />
          
          <div className="lg:col-span-3 space-y-6">
            {/* Navigation */}
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => setLocation("/")}
                className="flex items-center space-x-2"
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>목록으로</span>
              </Button>
            </div>

            {/* Post */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      {post.isNotice && (
                        <Badge className="bg-red-500 text-white" data-testid="badge-notice">공지</Badge>
                      )}
                      {post.category && (
                        <Badge 
                          style={{ backgroundColor: post.category.color }}
                          className="text-white"
                          data-testid="badge-category"
                        >
                          {post.category.name}
                        </Badge>
                      )}
                    </div>
                    <h1 className="text-2xl font-bold text-foreground" data-testid="text-post-title">
                      {post.title}
                    </h1>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span data-testid="text-author">
                        {post.isAnonymous ? "익명" : post.author?.firstName || "알 수 없음"}
                      </span>
                      {!post.isAnonymous && !isAuthor && post.authorId && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setLocation(`/messages?recipientId=${encodeURIComponent(post.authorId)}&recipientName=${encodeURIComponent(post.author?.firstName || "사용자")}`)}
                          className="h-6 px-2"
                          data-testid="button-message-author"
                        >
                          <Mail className="w-3 h-3 mr-1" />
                          메시지
                        </Button>
                      )}
                      <span data-testid="text-created-at">
                        {format(new Date(post.createdAt), "yyyy-MM-dd HH:mm", { locale: ko })}
                      </span>
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span data-testid="text-view-count">{post.viewCount}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="w-4 h-4" />
                        <span data-testid="text-comment-count">{post.commentCount}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Heart className="w-4 h-4" />
                        <span data-testid="text-like-count">{post.likeCount}</span>
                      </div>
                    </div>
                  </div>
                  
                  {isAuthor && (
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLocation(`/write?edit=${postId}`)}
                        data-testid="button-edit-post"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        수정
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteMutation.mutate()}
                        disabled={deleteMutation.isPending}
                        data-testid="button-delete-post"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        삭제
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div 
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br>') }}
                  data-testid="text-post-content"
                />
                
                <Separator className="my-6" />
                
                <div className="flex items-center justify-between">
                  <Button
                    variant={isLiked ? "default" : "outline"}
                    onClick={() => likeMutation.mutate()}
                    disabled={likeMutation.isPending}
                    className="flex items-center space-x-2"
                    data-testid="button-like"
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
                    <span>좋아요 {post.likeCount}</span>
                  </Button>
                  
                  {isAuthenticated && !isAuthor && (
                    <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          data-testid="button-report-post"
                        >
                          <Flag className="w-4 h-4 mr-1" />
                          신고
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>게시글 신고</DialogTitle>
                          <DialogDescription>
                            부적절한 게시글을 신고해 주세요. 신고 내용은 관리자가 검토합니다.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">신고 사유</label>
                            <Select value={reportReason} onValueChange={setReportReason}>
                              <SelectTrigger>
                                <SelectValue placeholder="신고 사유를 선택해주세요" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="spam">스팸/도배</SelectItem>
                                <SelectItem value="inappropriate">부적절한 내용</SelectItem>
                                <SelectItem value="hate">혐오 발언</SelectItem>
                                <SelectItem value="copyright">저작권 침해</SelectItem>
                                <SelectItem value="personal_info">개인정보 노출</SelectItem>
                                <SelectItem value="other">기타</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-medium">신고 내용</label>
                            <Textarea
                              placeholder="신고하는 이유를 자세히 설명해 주세요..."
                              value={reportDescription}
                              onChange={(e) => setReportDescription(e.target.value)}
                              data-testid="textarea-report-description"
                            />
                          </div>
                          <div className="flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => setIsReportDialogOpen(false)}>
                              취소
                            </Button>
                            <Button
                              onClick={() => reportMutation.mutate()}
                              disabled={!reportReason || !reportDescription.trim() || reportMutation.isPending}
                              data-testid="button-submit-report"
                            >
                              신고 접수
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Comments */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">댓글 {post.commentCount}</h3>
              </CardHeader>
              <CardContent className="space-y-4">
                {isAuthenticated && (
                  <div className="space-y-4">
                    <Textarea
                      placeholder="댓글을 입력하세요..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      data-testid="textarea-comment"
                    />
                    <div className="flex justify-end">
                      <Button
                        onClick={() => commentMutation.mutate(comment)}
                        disabled={!comment.trim() || commentMutation.isPending}
                        data-testid="button-submit-comment"
                      >
                        댓글 작성
                      </Button>
                    </div>
                    <Separator />
                  </div>
                )}
                
                {post.comments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8" data-testid="text-no-comments">
                    아직 댓글이 없습니다.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {post.comments.map((comment: any) => (
                      <div key={comment.id} className="border-l-2 border-border pl-4">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
                          <span data-testid={`text-comment-author-${comment.id}`}>
                            {comment.isAnonymous ? "익명" : comment.author?.firstName || "알 수 없음"}
                          </span>
                          {!comment.isAnonymous && user?.id !== comment.authorId && comment.authorId && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setLocation(`/messages?recipientId=${encodeURIComponent(comment.authorId)}&recipientName=${encodeURIComponent(comment.author?.firstName || "사용자")}`)}
                              className="h-5 px-1 text-xs"
                              data-testid={`button-message-comment-author-${comment.id}`}
                            >
                              <Mail className="w-3 h-3 mr-1" />
                              메시지
                            </Button>
                          )}
                          <span data-testid={`text-comment-date-${comment.id}`}>
                            {format(new Date(comment.createdAt), "yyyy-MM-dd HH:mm", { locale: ko })}
                          </span>
                        </div>
                        <p 
                          className="text-foreground"
                          data-testid={`text-comment-content-${comment.id}`}
                        >
                          {comment.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
