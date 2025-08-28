import { useState } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { 
  User, 
  Calendar, 
  MessageCircle, 
  Heart, 
  Trophy,
  Activity,
  TrendingUp,
  Mail,
  Settings
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";

export default function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser, isAuthenticated } = useAuth();
  const isOwnProfile = currentUser && currentUser.id === userId;

  // Mock user profile data - 실제로는 API에서 가져올 데이터
  const { data: profileUser, isLoading } = useQuery({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
    // Mock data for now
    queryFn: () => Promise.resolve({
      id: userId,
      firstName: "김대표",
      lastName: "",
      email: "ceo@company.com",
      profileImageUrl: null,
      joinDate: "2024-01-15T00:00:00.000Z",
      activityScore: 87.3,
      level: "사업가",
      postCount: 42,
      commentCount: 156,
      likeCount: 89,
      reputation: 920,
      recentActivities: [
        { type: "post", title: "스타트업 초기 자금 조달 경험담", date: "2024-01-20", likes: 15 },
        { type: "comment", title: "세무 관련 질문에 답변", date: "2024-01-19", likes: 3 },
        { type: "like", title: "마케팅 전략 게시글에 좋아요", date: "2024-01-18", likes: 0 }
      ],
      badges: ["신뢰받는 멘토", "활발한 참여자", "도움주는 대표님"]
    })
  });

  // 활동 온도 계산 (당근마켓 스타일)
  const getTemperatureColor = (score: number) => {
    if (score >= 90) return "text-red-500";
    if (score >= 80) return "text-orange-500"; 
    if (score >= 70) return "text-yellow-500";
    if (score >= 60) return "text-blue-500";
    return "text-gray-500";
  };

  const getTemperatureLabel = (score: number) => {
    if (score >= 90) return "매우 활발함";
    if (score >= 80) return "활발함";
    if (score >= 70) return "보통";
    if (score >= 60) return "조용함";
    return "신규 회원";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <div className="animate-pulse space-y-6">
              <div className="h-32 bg-muted rounded-lg"></div>
              <div className="h-48 bg-muted rounded-lg"></div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <div className="text-center py-12">
              <h1 className="text-2xl font-bold mb-4">사용자를 찾을 수 없습니다</h1>
              <p className="text-muted-foreground">존재하지 않는 사용자입니다.</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 max-w-4xl mx-auto">
          {/* 프로필 헤더 */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-start space-x-6">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={profileUser.profileImageUrl || undefined} />
                  <AvatarFallback className="text-2xl">
                    {profileUser.firstName?.[0] || "대"}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold" data-testid="text-profile-name">
                      {profileUser.firstName || "대표님"}
                    </h1>
                    {isOwnProfile && (
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4 mr-2" />
                        프로필 수정
                      </Button>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-4 mb-4">
                    <Badge variant="secondary">{profileUser.level}</Badge>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-1" />
                      {format(new Date(profileUser.joinDate), "yyyy년 MM월 가입", { locale: ko })}
                    </div>
                  </div>

                  {/* 활동 온도 (당근마켓 스타일) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">커뮤니티 활동 온도</span>
                      <span className={`text-lg font-bold ${getTemperatureColor(profileUser.activityScore)}`}>
                        {profileUser.activityScore}°C
                      </span>
                    </div>
                    <Progress 
                      value={profileUser.activityScore} 
                      className="h-2"
                      data-testid="progress-activity-score"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>0°C</span>
                      <span className={getTemperatureColor(profileUser.activityScore)}>
                        {getTemperatureLabel(profileUser.activityScore)}
                      </span>
                      <span>100°C</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 활동 통계 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{profileUser.postCount}</div>
                <div className="text-sm text-muted-foreground">작성한 게시글</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{profileUser.commentCount}</div>
                <div className="text-sm text-muted-foreground">작성한 댓글</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{profileUser.likeCount}</div>
                <div className="text-sm text-muted-foreground">받은 좋아요</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{profileUser.reputation}</div>
                <div className="text-sm text-muted-foreground">평판 점수</div>
              </CardContent>
            </Card>
          </div>

          {/* 뱃지 */}
          {profileUser.badges.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="w-5 h-5 mr-2" />
                  획득한 뱃지
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {profileUser.badges.map((badge, index) => (
                    <Badge key={index} variant="outline" className="text-sm">
                      {badge}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* 최근 활동 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                최근 활동
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {profileUser.recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {activity.type === "post" && <MessageCircle className="w-4 h-4 text-blue-500" />}
                      {activity.type === "comment" && <MessageCircle className="w-4 h-4 text-green-500" />}
                      {activity.type === "like" && <Heart className="w-4 h-4 text-red-500" />}
                      <div>
                        <div className="font-medium">{activity.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {format(new Date(activity.date), "MM월 dd일", { locale: ko })}
                        </div>
                      </div>
                    </div>
                    {activity.likes > 0 && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Heart className="w-3 h-3 mr-1" />
                        {activity.likes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}