import React, { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Eye, EyeOff, Users, Shield, Zap } from "lucide-react";

const registerSchema = z.object({
  email: z.string().email("올바른 이메일을 입력해주세요"),
  password: z.string().min(6, "비밀번호는 최소 6자 이상이어야 합니다"),
  firstName: z.string().min(1, "이름을 입력해주세요"),
  lastName: z.string().optional(),
  nickname: z.string().min(2, "닉네임은 최소 2자 이상이어야 합니다").max(20, "닉네임은 20자 이하로 입력해주세요"),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email("올바른 이메일을 입력해주세요"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
});

export default function Auth() {
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      nickname: "",
      phone: "",
    },
    mode: "onChange", // 실시간 검증으로 변경
  });



  const loginMutation = useMutation({
    mutationFn: async (data: z.infer<typeof loginSchema>) => {
      await apiRequest("POST", "/api/auth/login", data);
    },
    onSuccess: () => {
      toast({
        title: "로그인 성공",
        description: "환영합니다!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "로그인 실패",
        description: error.message || "로그인 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  // Simple register form state
  const [registerData, setRegisterData] = useState({
    firstName: "",
    lastName: "",
    nickname: "",
    email: "",
    password: "",
    phone: "",
  });

  const registerMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/auth/register", data);
    },
    onSuccess: () => {
      toast({
        title: "회원가입 성공",
        description: "환영합니다! 로그인이 완료되었습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "회원가입 실패",
        description: error.message || "회원가입 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const onLoginSubmit = (data: z.infer<typeof loginSchema>) => {
    loginMutation.mutate(data);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("🚀 회원가입 제출:", registerData);
    
    // Basic validation
    if (!registerData.firstName || !registerData.nickname || !registerData.email || !registerData.password) {
      toast({
        title: "입력 오류",
        description: "필수 필드를 모두 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (registerData.nickname.length < 2) {
      toast({
        title: "닉네임 오류",
        description: "닉네임은 최소 2자 이상이어야 합니다.",
        variant: "destructive",
      });
      return;
    }

    registerMutation.mutate(registerData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-screen">
          <div className="w-full max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              
              {/* 좌측 - 브랜드 소개 */}
              <div className="text-center lg:text-left space-y-8">
                <div>
                  <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4">
                    대표님닷컴
                  </h1>
                  <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
                    디지털 상공인 커뮤니티
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-500 p-3 rounded-full">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        실제 사업자들의 커뮤니티
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        검증된 사업자들과 경험을 공유하고 네트워킹하세요
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="bg-green-500 p-3 rounded-full">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        신뢰할 수 있는 정보
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        실전 경험을 바탕으로 한 검증된 비즈니스 정보
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="bg-purple-500 p-3 rounded-full">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        빠른 성장과 학습
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        업계 선배들의 노하우로 더 빠른 성장을 경험하세요
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 우측 - 로그인/회원가입 폼 */}
              <div className="w-full max-w-md mx-auto">
                <Card>
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">
                      {isLogin ? "로그인" : "회원가입"}
                    </CardTitle>
                    <p className="text-muted-foreground">
                      {isLogin 
                        ? "계정에 로그인하여 커뮤니티에 참여하세요" 
                        : "새 계정을 만들어 커뮤니티에 참여하세요"
                      }
                    </p>
                  </CardHeader>
                  <CardContent>
                    {isLogin ? (
                      <Form {...loginForm}>
                        <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                          <FormField
                            control={loginForm.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>이메일</FormLabel>
                                <FormControl>
                                  <Input
                                    type="email"
                                    placeholder="your@email.com"
                                    {...field}
                                    data-testid="input-login-email"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={loginForm.control}
                            name="password"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>비밀번호</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Input
                                      type={showPassword ? "text" : "password"}
                                      placeholder="비밀번호를 입력하세요"
                                      {...field}
                                      data-testid="input-login-password"
                                    />
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                      onClick={() => setShowPassword(!showPassword)}
                                    >
                                      {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                      ) : (
                                        <Eye className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <Button
                            type="submit"
                            className="w-full"
                            disabled={loginMutation.isPending}
                            data-testid="button-login-submit"
                          >
                            {loginMutation.isPending ? "로그인 중..." : "로그인"}
                          </Button>
                        </form>
                      </Form>
                    ) : (
                        <form onSubmit={handleRegisterSubmit} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">이름</label>
                              <input
                                type="text"
                                placeholder="홍길동"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={registerData.firstName}
                                onChange={(e) => setRegisterData(prev => ({ ...prev, firstName: e.target.value }))}
                                data-testid="input-register-firstName"
                                required
                              />
                            </div>
                            
                            <div>
                              <label className="text-sm font-medium">성 (선택)</label>
                              <input
                                type="text"
                                placeholder="홍"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={registerData.lastName}
                                onChange={(e) => setRegisterData(prev => ({ ...prev, lastName: e.target.value }))}
                                data-testid="input-register-lastName"
                              />
                            </div>
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">닉네임</label>
                            <input
                              type="text"
                              placeholder="사용할 닉네임을 입력하세요"
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              value={registerData.nickname}
                              onChange={(e) => {
                                console.log("📝 닉네임 입력:", e.target.value);
                                setRegisterData(prev => ({ ...prev, nickname: e.target.value }));
                              }}
                              data-testid="input-register-nickname"
                              required
                            />
                            {registerData.nickname && registerData.nickname.length < 2 && (
                              <p className="text-sm text-red-600 mt-1">닉네임은 최소 2자 이상이어야 합니다</p>
                            )}
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">이메일</label>
                            <input
                              type="email"
                              placeholder="your@email.com"
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              value={registerData.email}
                              onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                              data-testid="input-register-email"
                              required
                            />
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">비밀번호</label>
                            <div className="relative">
                              <input
                                type={showPassword ? "text" : "password"}
                                placeholder="최소 6자 이상 입력하세요"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={registerData.password}
                                onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                                data-testid="input-register-password"
                                required
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">전화번호 (선택)</label>
                            <input
                              type="tel"
                              placeholder="010-1234-5678"
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              value={registerData.phone}
                              onChange={(e) => setRegisterData(prev => ({ ...prev, phone: e.target.value }))}
                              data-testid="input-register-phone"
                            />
                          </div>
                          
                          <Button
                            type="submit"
                            className="w-full"
                            disabled={registerMutation.isPending}
                            data-testid="button-register-submit"
                          >
                            {registerMutation.isPending ? "가입 중..." : "회원가입"}
                          </Button>
                        </form>
                    )}
                    
                    <div className="mt-6 text-center">
                      <Button
                        variant="link"
                        onClick={() => setIsLogin(!isLogin)}
                        data-testid="button-toggle-form"
                      >
                        {isLogin
                          ? "계정이 없으신가요? 회원가입"
                          : "이미 계정이 있으신가요? 로그인"
                        }
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}