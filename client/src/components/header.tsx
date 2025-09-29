import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Menu, PenTool, User, MessageCircle, Hash, Settings } from "lucide-react";

export default function Header() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/board?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header className="bg-card shadow-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div 
              className="flex-shrink-0 cursor-pointer"
              onClick={() => setLocation("/")}
              data-testid="link-home"
            >
              <h1 className="text-2xl font-bold text-primary">대표님닷컴</h1>
              <p className="text-xs text-muted-foreground">디지털 상공인 커뮤니티</p>
            </div>
            
            <nav className="hidden md:flex space-x-6">
              <button
                onClick={() => setLocation("/")}
                className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium"
                data-testid="nav-home"
              >
                홈
              </button>
              <button
                onClick={() => setLocation("/board")}
                className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium"
                data-testid="nav-board"
              >
                게시판
              </button>
              <button
                onClick={() => setLocation("/board/information")}
                className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium"
                data-testid="nav-info"
              >
                정보공유
              </button>
              <button
                onClick={() => setLocation("/chat")}
                className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium"
                data-testid="nav-networking"
              >
                채팅/네트워킹
              </button>
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="hidden md:block">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="검색어를 입력하세요..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-64 pr-10"
                  data-testid="input-search"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary"
                  data-testid="button-search"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <Button
                  onClick={() => setLocation("/write")}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-write"
                >
                  <PenTool className="w-4 h-4 mr-2" />
                  글쓰기
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setLocation("/messages")}
                  data-testid="button-messages"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  메시지
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setLocation("/chat")}
                  data-testid="button-chat"
                >
                  <Hash className="w-4 h-4 mr-2" />
                  채팅
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setLocation(`/profile/${user?.id}`)}
                  data-testid="button-profile"
                >
                  <User className="w-4 h-4 mr-2" />
                  프로필
                </Button>
                {user?.isAdmin && (
                  <Button
                    variant="outline"
                    onClick={() => setLocation("/admin")}
                    className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                    data-testid="button-admin"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    관리자
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      await fetch('/api/auth/logout', { method: 'POST' });
                      setLocation('/auth');
                    } catch (error) {
                      console.error('로그아웃 실패:', error);
                      setLocation('/auth');
                    }
                  }}
                  data-testid="button-logout"
                >
                  로그아웃
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setLocation('/auth')}
                  data-testid="button-login"
                >
                  로그인
                </Button>
                <Button
                  onClick={() => setLocation('/auth')}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-signup"
                >
                  회원가입
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
