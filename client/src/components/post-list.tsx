import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Eye, MessageSquare, Heart, TrendingUp, Search, PenTool } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface PostListProps {
  categorySlug?: string;
}

export default function PostList({ categorySlug }: PostListProps) {
  const [, setLocation] = useLocation();
  const initialSearch = new URLSearchParams(window.location.search).get("search") || "";
  
  const [searchType, setSearchType] = useState("all");
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [currentPage, setCurrentPage] = useState(1);

  const { data: categories = [] } = useQuery<Array<{ id: string; name: string; slug: string; color?: string }>>({
    queryKey: ["/api/categories"],
  });

  const category = categories.find(cat => cat.slug === categorySlug);
  const categoryId = category?.id;

  const { data: postsData, isLoading } = useQuery({
    queryKey: ["/api/posts", { categoryId, search: initialSearch, page: currentPage }],
    queryFn: () => {
      const params = new URLSearchParams();
      if (categoryId) params.append("categoryId", categoryId);
      if (initialSearch) params.append("search", initialSearch);
      params.append("page", currentPage.toString());
      params.append("limit", "20");
      return fetch(`/api/posts?${params}`).then(res => res.json());
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/board${categorySlug ? `/${categorySlug}` : ""}?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const posts = postsData?.posts || [];
  const totalPages = Math.ceil((postsData?.total || 0) / 20);

  const getCategoryColor = (categoryName: string) => {
    const colorMap: Record<string, string> = {
      "공지": "#ef4444",
      "정보": "#2563eb", 
      "질문": "#3b82f6",
      "후기": "#10b981",
      "익명": "#8b5cf6",
      "팁": "#f59e0b",
      "긴급": "#dc2626",
    };
    return colorMap[categoryName] || "#6b7280";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">
              {category ? category.name : "전체게시판"}
            </CardTitle>
            <Button
              onClick={() => setLocation("/write")}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-write-post"
            >
              <PenTool className="w-4 h-4 mr-2" />
              글쓰기
            </Button>
          </div>
          
          <div className="flex items-center space-x-4 mt-4">
            <Select value={searchType} onValueChange={setSearchType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="title">제목</SelectItem>
                <SelectItem value="content">내용</SelectItem>
                <SelectItem value="author">작성자</SelectItem>
              </SelectContent>
            </Select>
            
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="검색어를 입력하세요"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                  data-testid="input-search-posts"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary"
                  data-testid="button-search-posts"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </CardHeader>

        {/* Desktop Table Header */}
        <div className="hidden md:block">
          <div className="grid grid-cols-12 gap-4 p-4 bg-muted text-sm font-medium text-muted-foreground border-t border-border">
            <div className="col-span-1">번호</div>
            <div className="col-span-1">카테고리</div>
            <div className="col-span-6">제목</div>
            <div className="col-span-2">작성자</div>
            <div className="col-span-1">조회</div>
            <div className="col-span-1">날짜</div>
          </div>
        </div>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-4 p-4">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-12 bg-muted rounded"></div>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground" data-testid="text-no-posts">
                게시글이 없습니다.
              </p>
            </div>
          ) : (
            <div>
              {posts.map((post: any, index: number) => (
                <div
                  key={post.id}
                  className="border-b border-border hover:bg-accent transition-colors cursor-pointer"
                  onClick={() => setLocation(`/post/${post.id}`)}
                  data-testid={`post-row-${post.id}`}
                >
                  {/* Desktop Layout */}
                  <div className="hidden md:grid grid-cols-12 gap-4 p-4 text-sm">
                    <div className="col-span-1">
                      {post.isNotice ? (
                        <Badge className="bg-red-500 text-white text-xs">공지</Badge>
                      ) : (
                        <span className="text-muted-foreground">
                          {postsData.total - ((currentPage - 1) * 20) - index}
                        </span>
                      )}
                    </div>
                    <div className="col-span-1">
                      {post.category && (
                        <Badge 
                          style={{ backgroundColor: getCategoryColor(post.category.name) }}
                          className="text-white text-xs"
                        >
                          {post.category.name}
                        </Badge>
                      )}
                    </div>
                    <div className="col-span-6">
                      <div className="flex items-center space-x-2">
                        <span className="text-foreground hover:text-primary font-medium truncate">
                          {post.title}
                        </span>
                        {post.commentCount > 0 && (
                          <span className="text-red-500 text-xs">
                            [{post.commentCount}]
                          </span>
                        )}
                        {post.likeCount > 10 && (
                          <Badge variant="secondary" className="bg-primary text-primary-foreground text-xs">
                            HOT
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="col-span-2 text-muted-foreground truncate">
                      {post.isAnonymous ? "익명" : post.author?.firstName || "알 수 없음"}
                    </div>
                    <div className="col-span-1 text-muted-foreground">
                      {post.viewCount?.toLocaleString()}
                    </div>
                    <div className="col-span-1 text-muted-foreground">
                      {format(new Date(post.createdAt), "MM-dd", { locale: ko })}
                    </div>
                  </div>

                  {/* Mobile Layout */}
                  <div className="md:hidden p-4 space-y-2">
                    <div className="flex items-center space-x-2">
                      {post.isNotice ? (
                        <Badge className="bg-red-500 text-white text-xs">공지</Badge>
                      ) : post.category && (
                        <Badge 
                          style={{ backgroundColor: getCategoryColor(post.category.name) }}
                          className="text-white text-xs"
                        >
                          {post.category.name}
                        </Badge>
                      )}
                      {post.likeCount > 10 && (
                        <Badge variant="secondary" className="bg-primary text-primary-foreground text-xs">
                          HOT
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-foreground font-medium">
                      {post.title}
                      {post.commentCount > 0 && (
                        <span className="text-red-500 text-sm ml-1">
                          [{post.commentCount}]
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{post.isAnonymous ? "익명" : post.author?.firstName || "알 수 없음"}</span>
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>{post.viewCount}</span>
                        </div>
                        <span>{format(new Date(post.createdAt), "MM-dd", { locale: ko })}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border">
            <div className="flex items-center justify-center space-x-2">
              {currentPage > 1 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage - 1)}
                  data-testid="button-prev-page"
                >
                  이전
                </Button>
              )}
              
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const pageNum = i + 1;
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                    data-testid={`button-page-${pageNum}`}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              
              {totalPages > 5 && (
                <>
                  <span className="text-muted-foreground">...</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(totalPages)}
                    data-testid={`button-page-${totalPages}`}
                  >
                    {totalPages}
                  </Button>
                </>
              )}
              
              {currentPage < totalPages && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(currentPage + 1)}
                  data-testid="button-next-page"
                >
                  다음
                </Button>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Popular Posts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <TrendingUp className="w-5 h-5" />
            <span>인기글 TOP 5</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {posts.slice(0, 5).map((post: any, index: number) => (
              <div 
                key={post.id} 
                className="flex items-center space-x-3 cursor-pointer hover:text-primary"
                onClick={() => setLocation(`/post/${post.id}`)}
                data-testid={`popular-post-${index + 1}`}
              >
                <span 
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                    index === 0 ? "bg-red-500" : 
                    index === 1 ? "bg-orange-500" : 
                    index === 2 ? "bg-yellow-500" : 
                    index === 3 ? "bg-green-500" : "bg-blue-500"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="flex-1 text-sm truncate">{post.title}</span>
                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  <Heart className="w-3 h-3" />
                  <span>{post.likeCount}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
