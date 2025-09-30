import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Users, FileText, MessageSquare, AlertTriangle, Activity, Database } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface AdminStats {
  totalUsers: number;
  totalPosts: number;
  totalComments: number;
  totalReports: number;
  newUsersToday: number;
  newPostsToday: number;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  nickname: string;
  phone?: string;
  birthYear?: number;
  gender?: string;
  isAdmin: boolean;
  isVerified: boolean;
  isBanned: boolean;
  activityScore: number;
  createdAt: string;
  lastActiveAt: string;
}

interface PostReport {
  id: string;
  reason: string;
  description: string;
  status: string;
  createdAt: string;
  post: {
    id: string;
    title: string;
    author: {
      nickname: string;
    }
  };
  reporter: {
    nickname: string;
  };
}

export default function AdminPage() {
  const [location] = useLocation();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const { toast } = useToast();
  
  // 관리자 통계 조회
  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
  });

  // 사용자 목록 조회
  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
  });

  // 신고 목록 조회
  const { data: reports, isLoading: reportsLoading } = useQuery<PostReport[]>({
    queryKey: ['/api/admin/reports'],
  });

  // 사용자 인증 부여
  const verifyUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest('POST', `/api/admin/users/${userId}/verify`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setIsUserDialogOpen(false);
      toast({
        title: '인증 완료',
        description: '사용자 인증이 완료되었습니다.',
      });
    },
    onError: () => {
      toast({
        title: '인증 실패',
        description: '사용자 인증에 실패했습니다.',
        variant: 'destructive',
      });
    },
  });

  // 사용자 차단
  const banUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest('POST', `/api/admin/users/${userId}/ban`, {
        reason: '관리자에 의해 차단됨',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setIsUserDialogOpen(false);
      toast({
        title: '차단 완료',
        description: '사용자가 차단되었습니다.',
      });
    },
    onError: () => {
      toast({
        title: '차단 실패',
        description: '사용자 차단에 실패했습니다.',
        variant: 'destructive',
      });
    },
  });

  // 사용자 차단 해제
  const unbanUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest('POST', `/api/admin/users/${userId}/unban`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setIsUserDialogOpen(false);
      toast({
        title: '차단 해제 완료',
        description: '사용자 차단이 해제되었습니다.',
      });
    },
    onError: () => {
      toast({
        title: '차단 해제 실패',
        description: '사용자 차단 해제에 실패했습니다.',
        variant: 'destructive',
      });
    },
  });

  // 비밀번호 초기화
  const resetPasswordMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest('POST', `/api/admin/users/${userId}/reset-password`, {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setIsUserDialogOpen(false);
      toast({
        title: '비밀번호 초기화 완료',
        description: `임시 비밀번호: ${data.tempPassword}`,
      });
    },
    onError: () => {
      toast({
        title: '초기화 실패',
        description: '비밀번호 초기화에 실패했습니다.',
        variant: 'destructive',
      });
    },
  });

  if (statsLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Activity className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p>관리자 정보를 불러오는 중...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="heading-admin-dashboard">
          관리자 대시보드
        </h1>
        <p className="text-muted-foreground">
          대표님닷컴 전체 시스템을 관리하고 모니터링할 수 있습니다
        </p>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">전체 사용자</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-users">
              {stats?.totalUsers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              오늘 +{stats?.newUsersToday || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">전체 게시글</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-posts">
              {stats?.totalPosts || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              오늘 +{stats?.newPostsToday || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">전체 댓글</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-comments">
              {stats?.totalComments || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">신고 건수</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="stat-total-reports">
              {stats?.totalReports || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">DB 상태</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold text-green-600">정상</div>
            <p className="text-xs text-muted-foreground">PostgreSQL</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">서버 상태</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold text-green-600">운영 중</div>
            <p className="text-xs text-muted-foreground">Node.js</p>
          </CardContent>
        </Card>
      </div>

      {/* 관리 탭 */}
      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users" data-testid="tab-users">사용자 관리</TabsTrigger>
          <TabsTrigger value="reports" data-testid="tab-reports">신고 관리</TabsTrigger>
          <TabsTrigger value="database" data-testid="tab-database">DB 관리</TabsTrigger>
        </TabsList>

        {/* 사용자 관리 탭 */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>사용자 목록</CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="text-center py-8">로딩 중...</div>
              ) : (
                <div className="space-y-4">
                  {users?.slice(0, 10).map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium" data-testid={`user-email-${user.id}`}>
                            {user.email}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {user.firstName} {user.lastName} • @{user.nickname}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            활동온도: {user.activityScore / 100}°C
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {user.isAdmin && <Badge variant="destructive">관리자</Badge>}
                        {user.isVerified && <Badge variant="secondary">인증됨</Badge>}
                        {user.isBanned && <Badge variant="outline">차단됨</Badge>}
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => {
                            setSelectedUser(user);
                            setIsUserDialogOpen(true);
                          }}
                          data-testid={`button-manage-user-${user.id}`}
                        >
                          관리
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 신고 관리 탭 */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>신고 목록</CardTitle>
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <div className="text-center py-8">로딩 중...</div>
              ) : reports && reports.length > 0 ? (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div key={report.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <p className="font-medium">
                            게시글: {report.post?.title || '삭제된 게시글'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            신고 사유: <Badge variant="outline">{report.reason}</Badge>
                          </p>
                          {report.description && (
                            <p className="text-sm">{report.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            신고자: {report.reporter?.nickname} • 
                            작성자: {report.post?.author?.nickname}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            variant={report.status === 'pending' ? 'destructive' : 'secondary'}
                          >
                            {report.status === 'pending' ? '처리대기' : 
                             report.status === 'resolved' ? '처리완료' : '기각'}
                          </Badge>
                          <Button size="sm" variant="outline" data-testid={`button-handle-report-${report.id}`}>
                            처리
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  처리할 신고가 없습니다
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 사용자 정보 Dialog */}
        <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>사용자 상세 정보</DialogTitle>
            </DialogHeader>
            {selectedUser && (
              <div className="space-y-6">
                {/* 기본 정보 */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">기본 정보</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">이메일</p>
                      <p className="font-medium" data-testid="dialog-user-email">{selectedUser.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">이름</p>
                      <p className="font-medium" data-testid="dialog-user-name">
                        {selectedUser.firstName} {selectedUser.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">닉네임</p>
                      <p className="font-medium" data-testid="dialog-user-nickname">@{selectedUser.nickname || '미설정'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">전화번호</p>
                      <p className="font-medium" data-testid="dialog-user-phone">{selectedUser.phone || '미등록'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">생년월일</p>
                      <p className="font-medium" data-testid="dialog-user-birth">{selectedUser.birthYear || '미등록'}년생</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">성별</p>
                      <p className="font-medium" data-testid="dialog-user-gender">
                        {selectedUser.gender === 'male' ? '남성' : selectedUser.gender === 'female' ? '여성' : '미등록'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 활동 정보 */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">활동 정보</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">활동 온도</p>
                      <p className="font-medium text-lg" data-testid="dialog-user-score">
                        {selectedUser.activityScore / 100}°C
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">가입일</p>
                      <p className="font-medium" data-testid="dialog-user-created">
                        {format(new Date(selectedUser.createdAt), 'yyyy년 MM월 dd일', { locale: ko })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">마지막 활동</p>
                      <p className="font-medium" data-testid="dialog-user-active">
                        {format(new Date(selectedUser.lastActiveAt), 'yyyy년 MM월 dd일 HH:mm', { locale: ko })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">계정 상태</p>
                      <div className="flex gap-2 flex-wrap">
                        {selectedUser.isAdmin && <Badge variant="destructive">관리자</Badge>}
                        {selectedUser.isVerified && <Badge variant="secondary">인증됨</Badge>}
                        {selectedUser.isBanned && <Badge variant="outline">차단됨</Badge>}
                        {!selectedUser.isAdmin && !selectedUser.isVerified && !selectedUser.isBanned && (
                          <Badge>일반회원</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 관리 작업 */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">관리 작업</h3>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => selectedUser && verifyUserMutation.mutate(selectedUser.id)}
                      disabled={verifyUserMutation.isPending || selectedUser?.isVerified}
                      data-testid="button-verify-user"
                    >
                      {selectedUser?.isVerified ? '이미 인증됨' : '인증 부여'}
                    </Button>
                    {selectedUser?.isBanned ? (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => selectedUser && unbanUserMutation.mutate(selectedUser.id)}
                        disabled={unbanUserMutation.isPending}
                        data-testid="button-unban-user"
                      >
                        차단 해제
                      </Button>
                    ) : (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => selectedUser && banUserMutation.mutate(selectedUser.id)}
                        disabled={banUserMutation.isPending}
                        data-testid="button-ban-user"
                      >
                        계정 차단
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => selectedUser && resetPasswordMutation.mutate(selectedUser.id)}
                      disabled={resetPasswordMutation.isPending}
                      data-testid="button-reset-password"
                    >
                      비밀번호 초기화
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* 데이터베이스 관리 탭 */}
        <TabsContent value="database" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>데이터베이스 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>데이터베이스 유형:</span>
                  <Badge>PostgreSQL</Badge>
                </div>
                <div className="flex justify-between">
                  <span>연결 상태:</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    정상 연결
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>총 사용자:</span>
                  <span className="font-medium">{stats?.totalUsers || 0}명</span>
                </div>
                <div className="flex justify-between">
                  <span>총 게시글:</span>
                  <span className="font-medium">{stats?.totalPosts || 0}개</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>관리 작업</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    data-testid="button-backup-database"
                  >
                    <Database className="w-4 h-4 mr-2" />
                    데이터베이스 백업
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    data-testid="button-cleanup-database"
                  >
                    <Activity className="w-4 h-4 mr-2" />
                    정리 작업 실행
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    data-testid="button-export-data"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    데이터 내보내기
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}