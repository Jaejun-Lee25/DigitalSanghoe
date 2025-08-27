import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, MessageSquare, Heart, ArrowRight, Users, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export default function Preview() {
  const [, setLocation] = useLocation();

  const { data: categories = [] } = useQuery<Array<{ id: string; name: string; slug: string; color?: string; postCount?: number }>>({
    queryKey: ["/api/categories"],
  });

  const { data: postsData } = useQuery({
    queryKey: ["/api/posts", { page: 1, limit: 10 }],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append("page", "1");
      params.append("limit", "10");
      return fetch(`/api/posts?${params}`).then(res => res.json());
    },
  });

  const { data: stats } = useQuery<{ totalUsers: number; todayVisits: number; newPosts: number }>({
    queryKey: ["/api/stats"],
  });

  const posts = postsData?.posts || [];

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
                data-testid="button-login-preview"
              >
                로그인하고 참여하기
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 커뮤니티 소개 */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            디지털 상공인들의 생생한 이야기
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            실제 사업을 운영하는 대표님들이 공유하는 노하우와 경험담을 미리 둘러보세요.
          </p>
          
          {/* 통계 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto mb-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <Users className="w-6 h-6 text-primary mr-2" />
                  <span className="text-2xl font-bold text-foreground" data-testid="preview-total-users">
                    {stats?.totalUsers?.toLocaleString() || 0}명
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">활동 회원</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="w-6 h-6 text-primary mr-2" />
                  <span className="text-2xl font-bold text-foreground" data-testid="preview-today-visits">
                    {stats?.todayVisits?.toLocaleString() || 0}명
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">오늘 방문</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-2">
                  <MessageSquare className="w-6 h-6 text-primary mr-2" />
                  <span className="text-2xl font-bold text-foreground" data-testid="preview-new-posts">
                    {stats?.newPosts?.toLocaleString() || 0}개
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">오늘 새 글</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* 사이드바 */}
          <div className="lg:col-span-1 space-y-6">
            {/* 카테고리 목록 */}
            <Card>
              <CardHeader>
                <CardTitle>게시판 카테고리</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent transition-colors"
                      data-testid={`preview-category-${category.slug}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color || '#6b7280' }}
                        />
                        <span className="font-medium text-foreground">{category.name}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {category.postCount || 0}
                      </span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6">
                  <Button 
                    onClick={() => window.location.href = '/api/login'}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-join-from-categories"
                  >
                    <ArrowRight className="w-4 h-4 mr-2" />
                    로그인하고 참여하기
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 이달의 우수 사업자 랭킹 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <span>이달의 우수 사업자</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-yellow-100 to-yellow-50 rounded-lg border border-yellow-200">
                    <div className="w-8 h-8 bg-yellow-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      👑
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-foreground">김대표님</div>
                      <div className="text-xs text-muted-foreground">패션테크 · 월매출 +847%</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-gray-100 to-gray-50 rounded-lg border border-gray-200">
                    <div className="w-8 h-8 bg-gray-400 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      2
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-foreground">박실장님</div>
                      <div className="text-xs text-muted-foreground">IT스타트업 · 월매출 +523%</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-orange-100 to-orange-50 rounded-lg border border-orange-200">
                    <div className="w-8 h-8 bg-orange-400 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      3
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-foreground">이팀장님</div>
                      <div className="text-xs text-muted-foreground">마케팅대행 · 월매출 +389%</div>
                    </div>
                  </div>
                  
                  <div className="text-center text-xs text-muted-foreground pt-2 border-t border-border">
                    📊 매월 마지막 주 발표
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 핫한 게시판 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span className="text-red-500">🔥</span>
                  <span>지금 핫한 게시판</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-2 rounded hover:bg-accent transition-colors">
                    <div className="flex items-center space-x-2">
                      <span className="text-red-500">🔥</span>
                      <span className="font-medium text-sm">마케팅팁</span>
                    </div>
                    <span className="text-xs text-muted-foreground">+156 today</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-2 rounded hover:bg-accent transition-colors">
                    <div className="flex items-center space-x-2">
                      <span className="text-orange-500">🔥</span>
                      <span className="font-medium text-sm">창업후기</span>
                    </div>
                    <span className="text-xs text-muted-foreground">+98 today</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-2 rounded hover:bg-accent transition-colors">
                    <div className="flex items-center space-x-2">
                      <span className="text-yellow-500">🔥</span>
                      <span className="font-medium text-sm">질문/답변</span>
                    </div>
                    <span className="text-xs text-muted-foreground">+73 today</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 메인 콘텐츠 */}
          <div className="lg:col-span-3 space-y-6">
            {/* 실시간 HOT 게시글 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span className="text-red-500">🔥</span>
                  <span>실시간 HOT 게시글</span>
                  <Badge className="bg-red-500 text-white text-xs">LIVE</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div 
                    className="p-4 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                    onClick={() => {
                      // 실제 데이터에서 첫 번째 마케팅 게시글 찾기
                      const marketingPost = posts.find((p: any) => p.category?.slug === 'marketing');
                      if (marketingPost) {
                        setLocation(`/preview/post/${marketingPost.id}`);
                      } else {
                        window.location.href = '/api/login';
                      }
                    }}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge className="bg-red-500 text-white text-xs">HOT</Badge>
                      <Badge style={{ backgroundColor: '#f59e0b' }} className="text-white text-xs">마케팅팁</Badge>
                    </div>
                    <h3 className="font-semibold text-sm text-foreground mb-1">쿠팡 파트너스로 월 2천만원 수익내는 블로거의 비밀</h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>박실장님</span>
                      <div className="flex items-center space-x-2">
                        <span>👀 5,847</span>
                        <span>❤️ 312</span>
                      </div>
                    </div>
                  </div>
                  
                  <div 
                    className="p-4 border border-orange-200 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors cursor-pointer"
                    onClick={() => {
                      // 실제 데이터에서 첫 번째 정보 게시글 찾기
                      const infoPost = posts.find((p: any) => p.category?.slug === 'information');
                      if (infoPost) {
                        setLocation(`/preview/post/${infoPost.id}`);
                      } else {
                        window.location.href = '/api/login';
                      }
                    }}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge className="bg-orange-500 text-white text-xs">HOT</Badge>
                      <Badge style={{ backgroundColor: '#2563eb' }} className="text-white text-xs">정보</Badge>
                    </div>
                    <h3 className="font-semibold text-sm text-foreground mb-1">네이버페이 vs 카카오페이 vs 토스페이 비교분석</h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>최대표님</span>
                      <div className="flex items-center space-x-2">
                        <span>👀 4,123</span>
                        <span>❤️ 287</span>
                      </div>
                    </div>
                  </div>
                  
                  <div 
                    className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors cursor-pointer"
                    onClick={() => {
                      // 실제 데이터에서 첫 번째 질문/답변 게시글 찾기
                      const qnaPost = posts.find((p: any) => p.category?.slug === 'qna');
                      if (qnaPost) {
                        setLocation(`/preview/post/${qnaPost.id}`);
                      } else {
                        window.location.href = '/api/login';
                      }
                    }}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge className="bg-yellow-500 text-white text-xs">HOT</Badge>
                      <Badge style={{ backgroundColor: '#3b82f6' }} className="text-white text-xs">질문/답변</Badge>
                    </div>
                    <h3 className="font-semibold text-sm text-foreground mb-1">배달앱 수수료 20% vs 자체 앱 개발 어떤게 유리할까요?</h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>김대표님</span>
                      <div className="flex items-center space-x-2">
                        <span>👀 2,934</span>
                        <span>❤️ 156</span>
                      </div>
                    </div>
                  </div>
                  
                  <div 
                    className="p-4 border border-green-200 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer"
                    onClick={() => {
                      // 실제 데이터에서 첫 번째 창업후기 게시글 찾기
                      const startupPost = posts.find((p: any) => p.category?.slug === 'startup-review');
                      if (startupPost) {
                        setLocation(`/preview/post/${startupPost.id}`);
                      } else {
                        window.location.href = '/api/login';
                      }
                    }}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge className="bg-green-500 text-white text-xs">HOT</Badge>
                      <Badge style={{ backgroundColor: '#10b981' }} className="text-white text-xs">창업후기</Badge>
                    </div>
                    <h3 className="font-semibold text-sm text-foreground mb-1">30대 직장인, 퇴사하고 1년만에 연매출 5억 달성</h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>강이사님</span>
                      <div className="flex items-center space-x-2">
                        <span>👀 1,834</span>
                        <span>❤️ 198</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 최신 게시글 미리보기 */}
            <Card>
              <CardHeader>
                <CardTitle>최신 게시글 미리보기</CardTitle>
                <p className="text-sm text-muted-foreground">
                  회원들이 공유하는 생생한 정보들을 확인해보세요
                </p>
              </CardHeader>
              <CardContent>
                {posts.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground" data-testid="preview-no-posts">
                      아직 게시글이 없습니다.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {posts.map((post: any) => (
                      <div
                        key={post.id}
                        className="border border-border rounded-lg p-4 hover:bg-accent transition-colors cursor-pointer"
                        data-testid={`preview-post-${post.id}`}
                        onClick={() => setLocation(`/preview/post/${post.id}`)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            {post.isNotice && (
                              <Badge className="bg-red-500 text-white text-xs">공지</Badge>
                            )}
                            {post.category && (
                              <Badge 
                                style={{ backgroundColor: post.category.color || '#6b7280' }}
                                className="text-white text-xs"
                              >
                                {post.category.name}
                              </Badge>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(post.createdAt), "MM-dd HH:mm", { locale: ko })}
                          </span>
                        </div>
                        
                        <h3 className="font-medium text-foreground mb-2 line-clamp-2">
                          {post.title}
                        </h3>
                        
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {post.content.replace(/<[^>]*>/g, '').substring(0, 100)}...
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>
                            작성자: {post.isAnonymous ? "익명" : post.author?.firstName || "알 수 없음"}
                          </span>
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <Eye className="w-3 h-3" />
                              <span>{post.viewCount}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <MessageSquare className="w-3 h-3" />
                              <span>{post.commentCount}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Heart className="w-3 h-3" />
                              <span>{post.likeCount}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="mt-8 text-center">
                  <div className="bg-muted/50 border border-border rounded-lg p-8">
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      더 많은 정보를 보려면 로그인하세요
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      전체 게시글, 댓글 작성, 좋아요 등 모든 기능을 이용할 수 있습니다.
                    </p>
                    <Button 
                      onClick={() => window.location.href = '/api/login'}
                      size="lg"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      data-testid="button-login-from-posts"
                    >
                      로그인하고 참여하기
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}