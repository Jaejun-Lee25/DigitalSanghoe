import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Eye, MessageSquare, Heart, Lock } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export default function PreviewPost() {
  const { postId } = useParams<{ postId: string }>();
  const [, setLocation] = useLocation();

  const { data: post, isLoading } = useQuery<any>({
    queryKey: ["/api/posts", postId],
    enabled: !!postId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-primary">대표님닷컴</h1>
                <p className="text-xs text-muted-foreground">디지털 상공인 커뮤니티</p>
              </div>
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => window.location.href = '/api/login'}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  로그인하고 참여하기
                </Button>
              </div>
            </div>
          </div>
        </header>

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
        {/* Header */}
        <header className="border-b border-border bg-card shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-primary">대표님닷컴</h1>
                <p className="text-xs text-muted-foreground">디지털 상공인 커뮤니티</p>
              </div>
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => window.location.href = '/api/login'}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  로그인하고 참여하기
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">게시글을 찾을 수 없습니다</h1>
            <Button onClick={() => setLocation("/preview")} data-testid="button-back-preview">
              미리보기로 돌아가기
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 게시글 내용을 미리보기용으로 잘라내기 (처음 500자만)
  const previewContent = post.content.substring(0, 500);
  const isContentTruncated = post.content.length > 500;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-primary">대표님닷컴</h1>
              <p className="text-xs text-muted-foreground">디지털 상공인 커뮤니티</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-login-preview-post"
              >
                로그인하고 참여하기
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Navigation */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/preview")}
              className="flex items-center space-x-2"
              data-testid="button-back-preview"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>미리보기로 돌아가기</span>
            </Button>
          </div>

          {/* Post Preview */}
          <Card>
            <CardHeader>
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
            </CardHeader>
            <CardContent>
              <div 
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: previewContent.replace(/\n/g, '<br>') }}
                data-testid="text-post-content-preview"
              />
              
              {isContentTruncated && (
                <div className="mt-4 p-4 bg-muted/50 rounded-lg border border-border">
                  <div className="flex items-center space-x-2 text-muted-foreground mb-2">
                    <Lock className="w-4 h-4" />
                    <span className="text-sm font-medium">더 많은 내용이 있습니다</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    전체 글을 보려면 로그인이 필요합니다.
                  </p>
                  <Button 
                    onClick={() => window.location.href = '/api/login'}
                    size="sm"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-login-for-full-content"
                  >
                    로그인하고 전체 글 보기
                  </Button>
                </div>
              )}
              
              <Separator className="my-6" />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Heart className="w-4 h-4" />
                    <span>좋아요 {post.likeCount}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MessageSquare className="w-4 h-4" />
                    <span>댓글 {post.commentCount}</span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => window.location.href = '/api/login'}
                  className="flex items-center space-x-2"
                  data-testid="button-login-to-interact"
                >
                  <Lock className="w-4 h-4" />
                  <span>로그인하고 참여하기</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Comments Preview */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">댓글 {post.commentCount}</h3>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 bg-muted/30 rounded-lg border-2 border-dashed border-border">
                <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  댓글을 보려면 로그인하세요
                </h3>
                <p className="text-muted-foreground mb-4">
                  실제 사업자들의 생생한 댓글과 조언을 확인할 수 있습니다.
                </p>
                <Button 
                  onClick={() => window.location.href = '/api/login'}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-login-for-comments"
                >
                  로그인하고 댓글 보기
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Call to Action */}
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="text-center py-8">
              <h3 className="text-xl font-bold text-foreground mb-2">
                🚀 지금 가입하고 더 많은 정보를 확인하세요!
              </h3>
              <p className="text-muted-foreground mb-6">
                실제 사업자들의 생생한 경험담과 검증된 노하우를 무제한으로 이용할 수 있습니다.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={() => window.location.href = '/api/login'}
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-main-signup"
                >
                  무료로 시작하기
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setLocation("/preview")}
                  size="lg"
                  data-testid="button-continue-preview"
                >
                  더 많은 글 미리보기
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}