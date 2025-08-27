import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPostSchema } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { useEffect } from "react";

const writePostSchema = insertPostSchema.extend({
  title: z.string().min(1, "제목을 입력해주세요").max(500, "제목은 500자 이내로 입력해주세요"),
  content: z.string().min(1, "내용을 입력해주세요"),
  categoryId: z.string().min(1, "카테고리를 선택해주세요"),
});

export default function WritePost() {
  const [, setLocation] = useLocation();
  const editPostId = new URLSearchParams(window.location.search).get("edit");
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "로그인이 필요합니다",
        description: "글 작성을 위해 로그인해주세요.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, toast]);

  const { data: categories = [] } = useQuery<Array<{ id: string; name: string; slug: string }>>({
    queryKey: ["/api/categories"],
  });

  const { data: editPost } = useQuery<any>({
    queryKey: ["/api/posts", editPostId],
    enabled: !!editPostId,
  });

  const form = useForm<z.infer<typeof writePostSchema>>({
    resolver: zodResolver(writePostSchema),
    defaultValues: {
      title: "",
      content: "",
      categoryId: "",
      isAnonymous: false,
    },
  });

  // Set form values when editing
  useEffect(() => {
    if (editPost) {
      form.reset({
        title: editPost.title,
        content: editPost.content,
        categoryId: editPost.categoryId || "",
        isAnonymous: editPost.isAnonymous,
      });
    }
  }, [editPost, form]);

  const mutation = useMutation({
    mutationFn: async (data: z.infer<typeof writePostSchema>) => {
      if (editPostId) {
        await apiRequest("PUT", `/api/posts/${editPostId}`, data);
      } else {
        await apiRequest("POST", "/api/posts", data);
      }
    },
    onSuccess: () => {
      toast({
        title: editPostId ? "게시글이 수정되었습니다" : "게시글이 작성되었습니다",
        description: editPostId ? "게시글이 성공적으로 수정되었습니다." : "게시글이 성공적으로 작성되었습니다.",
      });
      setLocation("/");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "로그인이 필요합니다",
          description: "로그인 후 게시글을 작성할 수 있습니다.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "게시글 작성 실패",
        description: "게시글 작성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof writePostSchema>) => {
    mutation.mutate(data);
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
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

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>
                {editPostId ? "게시글 수정" : "새 게시글 작성"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>카테고리</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} data-testid="select-category">
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="카테고리를 선택하세요" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>제목</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="제목을 입력하세요"
                            {...field}
                            data-testid="input-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>내용</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="내용을 입력하세요"
                            className="min-h-[300px]"
                            {...field}
                            data-testid="textarea-content"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isAnonymous"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value || false}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-anonymous"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>익명으로 작성</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            익명으로 작성하면 작성자 이름이 표시되지 않습니다.
                          </p>
                        </div>
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLocation("/")}
                      data-testid="button-cancel"
                    >
                      취소
                    </Button>
                    <Button
                      type="submit"
                      disabled={mutation.isPending}
                      data-testid="button-submit"
                    >
                      {mutation.isPending ? "작성 중..." : (editPostId ? "수정하기" : "작성하기")}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
