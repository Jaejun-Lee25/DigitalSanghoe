import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Send, Plus, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";

export default function Messages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [newRecipient, setNewRecipient] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [isNewMessageDialogOpen, setIsNewMessageDialogOpen] = useState(false);

  // Get conversations data  
  const { data: conversations = [] } = useQuery({
    queryKey: ["/api/messages"],
    queryFn: () => Promise.resolve([
      {
        id: "1",
        participantId: "user123",
        participantName: "김사장",
        lastMessage: "안녕하세요! 마케팅 관련해서 문의드리고 싶은 게 있습니다.",
        lastMessageTime: new Date().toISOString(),
        unreadCount: 2
      },
      {
        id: "2", 
        participantId: "user456",
        participantName: "이대표",
        lastMessage: "네트워킹 이벤트 참석하실 건가요?",
        lastMessageTime: new Date(Date.now() - 3600000).toISOString(),
        unreadCount: 0
      }
    ])
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["/api/messages", selectedConversation],
    enabled: !!selectedConversation,
    queryFn: () => Promise.resolve([
      {
        id: "1",
        senderId: "user123",
        content: "안녕하세요! 마케팅 관련해서 문의드리고 싶은 게 있습니다.",
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        isRead: true
      },
      {
        id: "2",
        senderId: user?.id || "",
        content: "네, 안녕하세요! 어떤 내용인지 궁금하네요.",
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        isRead: true
      },
      {
        id: "3",
        senderId: "user123", 
        content: "SNS 광고 운영에 대해 조언을 구하고 싶습니다.",
        createdAt: new Date(Date.now() - 1800000).toISOString(),
        isRead: false
      }
    ])
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { recipientId: string; content: string }) => {
      await apiRequest("POST", "/api/messages", data);
    },
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      toast({
        title: "메시지가 전송되었습니다",
        description: "메시지가 성공적으로 전송되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "메시지 전송 실패",
        description: "메시지 전송 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  });

  const newMessageMutation = useMutation({
    mutationFn: async (data: { recipientEmail: string; content: string }) => {
      await apiRequest("POST", "/api/messages/new", data);
    },
    onSuccess: () => {
      setIsNewMessageDialogOpen(false);
      setNewRecipient("");
      setMessageContent("");
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      toast({
        title: "새 메시지가 전송되었습니다",
        description: "메시지가 성공적으로 전송되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "메시지 전송 실패",
        description: "메시지 전송 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold">메시지</h1>
              <Dialog open={isNewMessageDialogOpen} onOpenChange={setIsNewMessageDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-new-message">
                    <Plus className="w-4 h-4 mr-2" />
                    새 메시지
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>새 메시지 보내기</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">받는 사람</label>
                      <Input
                        placeholder="이메일 주소를 입력하세요"
                        value={newRecipient}
                        onChange={(e) => setNewRecipient(e.target.value)}
                        data-testid="input-recipient"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">메시지</label>
                      <Textarea
                        placeholder="메시지를 입력하세요..."
                        value={messageContent}
                        onChange={(e) => setMessageContent(e.target.value)}
                        data-testid="textarea-message-content"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsNewMessageDialogOpen(false)}>
                        취소
                      </Button>
                      <Button
                        onClick={() => newMessageMutation.mutate({ recipientEmail: newRecipient, content: messageContent })}
                        disabled={!newRecipient || !messageContent.trim() || newMessageMutation.isPending}
                        data-testid="button-send-new-message"
                      >
                        전송
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 대화 목록 */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>대화</CardTitle>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                    <Input 
                      placeholder="대화 검색..."
                      className="pl-10"
                      data-testid="input-search-conversations"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="space-y-1">
                    {conversations.map((conversation: any) => (
                      <div
                        key={conversation.id}
                        onClick={() => setSelectedConversation(conversation.id)}
                        className={`p-4 cursor-pointer hover:bg-muted transition-colors ${
                          selectedConversation === conversation.id ? "bg-muted" : ""
                        }`}
                        data-testid={`conversation-${conversation.id}`}
                      >
                        <div className="flex items-start space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback>
                              {conversation.participantName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-medium truncate">
                                {conversation.participantName}
                              </h4>
                              {conversation.unreadCount > 0 && (
                                <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                                  {conversation.unreadCount}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground truncate">
                              {conversation.lastMessage}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(conversation.lastMessageTime), "MM/dd HH:mm", { locale: ko })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 메시지 창 */}
              <Card className="lg:col-span-2">
                {selectedConversation ? (
                  <>
                    <CardHeader>
                      <CardTitle>
                        {conversations.find(c => c.id === selectedConversation)?.participantName}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
                        {messages.map((message: any) => (
                          <div
                            key={message.id}
                            className={`flex ${message.senderId === user?.id ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                message.senderId === user?.id
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted"
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                              <p className="text-xs opacity-70 mt-1">
                                {format(new Date(message.createdAt), "HH:mm", { locale: ko })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex space-x-2">
                        <Input
                          placeholder="메시지를 입력하세요..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              if (newMessage.trim()) {
                                sendMessageMutation.mutate({
                                  recipientId: conversations.find(c => c.id === selectedConversation)?.participantId || "",
                                  content: newMessage
                                });
                              }
                            }
                          }}
                          data-testid="input-new-message"
                        />
                        <Button
                          onClick={() => {
                            if (newMessage.trim()) {
                              sendMessageMutation.mutate({
                                recipientId: conversations.find(c => c.id === selectedConversation)?.participantId || "",
                                content: newMessage
                              });
                            }
                          }}
                          disabled={!newMessage.trim() || sendMessageMutation.isPending}
                          data-testid="button-send-message"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </>
                ) : (
                  <CardContent className="flex items-center justify-center h-96">
                    <p className="text-muted-foreground">대화를 선택하세요</p>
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