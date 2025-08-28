import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Users, TrendingUp, Shield } from "lucide-react";

export default function Landing() {
  const [, setLocation] = useLocation();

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
            <div className="flex items-center space-x-3">
              <Button 
                variant="outline"
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login"
              >
                로그인
              </Button>
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-signup"
              >
                회원가입
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            디지털 상공인들의
            <br />
            <span className="text-primary">전문 커뮤니티</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            온라인 사업을 운영하는 대표님들이 모여 정보를 공유하고 함께 성장하는 공간입니다.
            창업부터 운영까지, 실무진들의 생생한 경험을 나눠보세요.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-join-community"
            >
              지금 회원가입하기
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => setLocation("/preview")}
              data-testid="button-learn-more"
            >
              더 알아보기
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              왜 대표님닷컴인가요?
            </h2>
            <p className="text-muted-foreground text-lg">
              디지털 상공인들만을 위한 전문 커뮤니티의 특별함
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center" data-testid="card-feature-discussions">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <MessageSquare className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>활발한 토론</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  실무진들의 생생한 경험담과 전문적인 조언을 실시간으로 나눠보세요.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-feature-community">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>검증된 커뮤니티</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  실제 사업을 운영하는 대표님들만이 참여하는 검증된 네트워크입니다.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-feature-growth">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>함께 성장</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  서로의 성공사례를 공유하며 함께 성장하는 상생의 커뮤니티입니다.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-feature-privacy">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>안전한 소통</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  익명 게시판을 통해 민감한 비즈니스 정보도 안전하게 공유할 수 있습니다.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Registration Benefits */}
      <section className="py-16 bg-primary/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              회원가입 혜택
            </h2>
            <p className="text-muted-foreground text-lg">
              대표님닷컴 회원이 되시면 다음과 같은 특별한 혜택을 받으실 수 있습니다
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-3">무제한 게시글 작성</h3>
              <p className="text-muted-foreground">
                모든 게시판에서 자유롭게 질문하고 정보를 공유하세요
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-3">1:1 개인 메시지</h3>
              <p className="text-muted-foreground">
                다른 대표님들과 직접 소통하며 네트워킹을 확장하세요
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-3">활동 점수 시스템</h3>
              <p className="text-muted-foreground">
                커뮤니티 참여도에 따른 레벨업과 특별 뱃지를 받아보세요
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-muted">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            지금 시작하세요
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            수천 명의 디지털 상공인들과 함께 더 나은 비즈니스를 만들어 가세요.
          </p>
          <div className="bg-primary/10 rounded-lg p-6 mb-8 max-w-md mx-auto">
            <p className="text-primary font-semibold text-lg mb-2">✨ 완전 무료!</p>
            <p className="text-muted-foreground text-sm">
              회원가입부터 모든 기능 이용까지<br/>
              영원히 무료로 제공됩니다
            </p>
          </div>
          <Button 
            size="lg" 
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-start-now"
          >
            무료로 회원가입하기
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold text-foreground mb-4">대표님닷컴</h3>
              <p className="text-muted-foreground text-sm mb-4">
                디지털 상공인들을 위한 전문 커뮤니티<br />
                함께 성장하는 비즈니스 네트워크
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-4">바로가기</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-muted-foreground hover:text-primary">이용약관</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary">개인정보처리방침</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary">운영정책</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary">고객센터</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-4">문의</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>이메일: contact@daepyonim.com</li>
                <li>전화: 1588-0000</li>
                <li>운영시간: 평일 09:00-18:00</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-6 text-center">
            <p className="text-muted-foreground text-sm">
              Copyright © 2024 대표님닷컴. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
