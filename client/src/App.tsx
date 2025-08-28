import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Preview from "@/pages/preview";
import PreviewPost from "@/pages/preview-post";
import Home from "@/pages/home";
import Board from "@/pages/board";
import PostDetail from "@/pages/post-detail";
import WritePost from "@/pages/write-post";
import Profile from "@/pages/profile";
import Messages from "@/pages/messages";
import Chat from "@/pages/chat";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/preview" component={Preview} />
          <Route path="/preview/post/:postId" component={PreviewPost} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/board/:categorySlug?" component={Board} />
          <Route path="/post/:postId" component={PostDetail} />
          <Route path="/write" component={WritePost} />
          <Route path="/profile/:userId" component={Profile} />
          <Route path="/messages" component={Messages} />
          <Route path="/chat/:roomId?" component={Chat} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
