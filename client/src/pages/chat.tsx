import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Send, Users, Settings, Plus, Hash } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";

export default function Chat() {
  const { roomId } = useParams<{ roomId?: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomDescription, setNewRoomDescription] = useState("");
  const [isNewRoomDialogOpen, setIsNewRoomDialogOpen] = useState(false);

  // Get chat rooms data (사전 정의된 방들로 임시 사용)
  const { data: chatRooms = [] } = useQuery<Array<{
    id: string;
    name: string;
    description: string;
    memberCount: number;
    isActive: boolean;
    lastActivity: string;
  }>>({
    queryKey: ["/api/chat/rooms"],
    queryFn: () => {
      // 실제 API가 구현될 때까지 기본 채팅방들 제공
      return Promise.resolve([
        {
          id: "general",
          name: "일반",
          description: "모든 멤버가 참여할 수 있는 일반 채팅방",
          memberCount: 127,
          isActive: true,
          lastActivity: new Date().toISOString()
        },
        {
          id: "startup", 
          name: "스타트업",
          description: "스타트업 관련 정보 공유",
          memberCount: 85,
          isActive: true,
          lastActivity: new Date(Date.now() - 300000).toISOString()
        },
        {
          id: "marketing",
          name: "마케팅",
          description: "마케팅 전략과 노하우 공유",
          memberCount: 62,
          isActive: true,
          lastActivity: new Date(Date.now() - 900000).toISOString()
        },
        {
          id: "legal",
          name: "법무/세무",
          description: "법무, 세무 관련 질의응답",
          memberCount: 43,
          isActive: true,
          lastActivity: new Date(Date.now() - 1800000).toISOString()
        }
      ]);
    },
    enabled: !!user,
  });

  const selectedRoom = chatRooms.find((room: any) => room.id === roomId);

  // Mock chat messages with auto-refresh
  const { data: messages = [], refetch: refetchMessages } = useQuery({
    queryKey: ["/api/chat/rooms", roomId, "messages"],
    enabled: !!roomId,
    refetchInterval: 3000, // 3초마다 자동 새로고침
    queryFn: () => Promise.resolve([
      {
        id: "1",
        senderId: "user123",
        senderName: "김대표",
        content: "안녕하세요! 새로 가입한 김대표입니다.",
        createdAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: "2",
        senderId: "user456", 
        senderName: "이사장",
        content: "안녕하세요! 환영합니다 👋",
        createdAt: new Date(Date.now() - 3000000).toISOString()
      },
      {
        id: "3",
        senderId: user?.id,
        senderName: user?.firstName || "나",
        content: "반갑습니다!",
        createdAt: new Date(Date.now() - 1800000).toISOString()
      }
    ])
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { roomId: string; content: string }) => {
      await apiRequest("POST", `/api/chat/rooms/${data.roomId}/messages`, {
        content: data.content
      });
    },
    onSuccess: () => {
      setMessage("");
      // 즉시 메시지 목록 새로고침
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["/api/chat/rooms", roomId, "messages"] });
    },
    onError: () => {
      toast({
        title: "메시지 전송 실패",
        description: "메시지 전송 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  });

  const createRoomMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      await apiRequest("POST", "/api/chat/rooms", data);
    },
    onSuccess: () => {
      setIsNewRoomDialogOpen(false);
      setNewRoomName("");
      setNewRoomDescription("");
      queryClient.invalidateQueries({ queryKey: ["/api/chat/rooms"] });
      toast({
        title: "채팅방이 생성되었습니다",
        description: "새로운 채팅방이 성공적으로 생성되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "채팅방 생성 실패",
        description: "채팅방 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  });

  const handleSendMessage = () => {
    if (!message.trim() || !roomId) return;
    
    sendMessageMutation.mutate({
      roomId,
      content: message
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold">그룹 채팅</h1>
              <Dialog open={isNewRoomDialogOpen} onOpenChange={setIsNewRoomDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-new-room">
                    <Plus className="w-4 h-4 mr-2" />
                    새 채팅방
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>새 채팅방 만들기</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">채팅방 이름</label>
                      <Input
                        placeholder="채팅방 이름을 입력하세요"
                        value={newRoomName}
                        onChange={(e) => setNewRoomName(e.target.value)}
                        data-testid="input-room-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">설명</label>
                      <Input
                        placeholder="채팅방 설명을 입력하세요"
                        value={newRoomDescription}
                        onChange={(e) => setNewRoomDescription(e.target.value)}
                        data-testid="input-room-description"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsNewRoomDialogOpen(false)}>
                        취소
                      </Button>
                      <Button
                        onClick={() => createRoomMutation.mutate({ name: newRoomName, description: newRoomDescription })}
                        disabled={!newRoomName.trim() || createRoomMutation.isPending}
                        data-testid="button-create-room"
                      >
                        만들기
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* 채팅방 목록 */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>채팅방 목록</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="space-y-1">
                    {chatRooms.map((room: any) => (
                      <div
                        key={room.id}
                        onClick={() => window.location.href = `/chat/${room.id}`}
                        className={`p-4 cursor-pointer hover:bg-muted transition-colors ${
                          roomId === room.id ? "bg-muted" : ""
                        }`}
                        data-testid={`room-${room.id}`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Hash className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium">{room.name}</h4>
                            <p className="text-xs text-muted-foreground truncate">
                              {room.description}
                            </p>
                            <div className="flex items-center justify-between mt-1">
                              <div className="flex items-center text-xs text-muted-foreground">
                                <Users className="w-3 h-3 mr-1" />
                                {room.memberCount}
                              </div>
                              {room.isActive && (
                                <Badge variant="secondary" className="text-xs">
                                  활성
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 채팅 메시지 */}
              <Card className="lg:col-span-3">
                {selectedRoom ? (
                  <>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center">
                            <Hash className="w-5 h-5 mr-2" />
                            {selectedRoom.name}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            {selectedRoom.description}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Users className="w-4 h-4" />
                          <span>{selectedRoom.memberCount}명</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
                        {messages.map((msg: any) => (
                          <div key={msg.id} className="flex items-start space-x-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback>
                                {msg.senderName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="text-sm font-medium">{msg.senderName}</span>
                                <span className="text-xs text-muted-foreground">
                                  {format(new Date(msg.createdAt), "HH:mm", { locale: ko })}
                                </span>
                              </div>
                              <p className="text-sm">{msg.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex space-x-2">
                        <Input
                          placeholder={`#${selectedRoom.name}에 메시지 보내기...`}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handleSendMessage();
                            }
                          }}
                          data-testid="input-chat-message"
                        />
                        <Button
                          onClick={handleSendMessage}
                          disabled={!message.trim() || sendMessageMutation.isPending}
                          data-testid="button-send-chat-message"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </>
                ) : (
                  <CardContent className="flex items-center justify-center h-96">
                    <div className="text-center">
                      <Hash className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">채팅방을 선택하세요</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        왼쪽 목록에서 참여하고 싶은 채팅방을 선택해주세요
                      </p>
                    </div>
                  </CardContent>
                )}
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}