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
import { ArrowLeft, Eye, MessageSquare, Heart, Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export default function PostDetail() {
  const { postId } = useParams<{ postId: string }>();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [comment, setComment] = useState("");

  const { data: post, isLoading } = useQuery<any>({
    queryKey: ["/api/posts", postId],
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId] });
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
          description: "로그인 후 댓글을 작성할 수 있습니다.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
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
          description: "로그인 후 좋아요를 누를 수 있습니다.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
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
