import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Sidebar() {
  const [location, setLocation] = useLocation();
  
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: stats } = useQuery<{ totalUsers: number; todayVisits: number; newPosts: number }>({
    queryKey: ["/api/stats"],
  });

  const categoryItems = [
    { name: "전체게시판", slug: "", isActive: location === "/" || location === "/board" },
    { name: "익명게시판", slug: "anonymous", isActive: location === "/board/anonymous" },
    { name: "정보게시판", slug: "information", isActive: location === "/board/information" },
    { name: "질문/답변", slug: "qna", isActive: location === "/board/qna" },
    { name: "창업후기", slug: "startup-review", isActive: location === "/board/startup-review" },
    { name: "마케팅팁", slug: "marketing", isActive: location === "/board/marketing" },
    { name: "AI 활용", slug: "ai-utilization", isActive: location === "/board/ai-utilization" },
    { name: "디지털 전환", slug: "digital-transformation", isActive: location === "/board/digital-transformation" },
    { name: "세무/법무", slug: "legal", isActive: location === "/board/legal" },
    { name: "자유게시판", slug: "free", isActive: location === "/board/free" },
  ];

  return (
    <div className="lg:col-span-1 space-y-6">
      {/* Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">게시판 카테고리</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {categoryItems.map((item) => (
              <li key={item.slug}>
                <button
                  onClick={() => setLocation(item.slug ? `/board/${item.slug}` : "/")}
                  className={`w-full text-left block px-3 py-2 rounded text-sm transition-colors ${
                    item.isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent"
                  }`}
                  data-testid={`category-${item.slug || "all"}`}
                >
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Popular Tags */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">인기 태그</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Badge 
              variant="secondary" 
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => setLocation("/board?search=온라인쇼핑몰")}
              data-testid="tag-online-shop"
            >
              #온라인쇼핑몰
            </Badge>
            <Badge 
              variant="secondary" 
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => setLocation("/board/marketing")}
              data-testid="tag-marketing"
            >
              #마케팅
            </Badge>
            <Badge 
              variant="secondary" 
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => setLocation("/board/startup-review")}
              data-testid="tag-startup"
            >
              #창업
            </Badge>
            <Badge 
              variant="secondary" 
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => setLocation("/board?search=네이버")}
              data-testid="tag-naver"
            >
              #네이버
            </Badge>
            <Badge 
              variant="secondary" 
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => setLocation("/board?search=SNS")}
              data-testid="tag-sns"
            >
              #SNS
            </Badge>
            <Badge 
              variant="secondary" 
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => setLocation("/board/legal")}
              data-testid="tag-tax"
            >
              #세금
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">오늘의 통계</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">전체 회원</span>
              <span className="font-medium" data-testid="stat-total-users">
                {stats?.totalUsers?.toLocaleString() || 0}명
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">오늘 방문</span>
              <span className="font-medium" data-testid="stat-today-visits">
                {stats?.todayVisits?.toLocaleString() || 0}명
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">새 글</span>
              <span className="font-medium" data-testid="stat-new-posts">
                {stats?.newPosts?.toLocaleString() || 0}개
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
