import { useParams } from "wouter";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import PostList from "@/components/post-list";

export default function Board() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Sidebar />
          
          <div className="lg:col-span-3">
            <PostList categorySlug={categorySlug} />
          </div>
        </div>
      </div>
    </div>
  );
}
