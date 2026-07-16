import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Calendar, User, MessageCircle, ArrowLeft } from "lucide-react";
import { Streamdown } from "streamdown";
import { toast } from "sonner";

export default function BlogPost() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slug = params.slug as string;

  // Fetch blog post
  const { data: post, isLoading, isError } = trpc.blog.getBySlug.useQuery({ slug });

  // Fetch comments
  const { data: comments, refetch: refetchComments } = trpc.blog.getComments.useQuery(
    { postId: post?.id || 0 },
    { enabled: !!post?.id }
  );

  // Add comment mutation
  const addCommentMutation = trpc.blog.addComment.useMutation({
    onSuccess: () => {
      setCommentText("");
      refetchComments();
      toast.success("Comment submitted for review");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmitComment = async () => {
    if (!commentText.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    if (!user) {
      toast.error("Please log in to comment");
      navigate("/custom-login");
      return;
    }

    setIsSubmitting(true);
    try {
      await addCommentMutation.mutateAsync({
        postId: post!.id,
        content: commentText,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Post not found</h1>
          <Button onClick={() => navigate("/blog")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4"
            onClick={() => navigate("/blog")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog
          </Button>
          {post.category && (
            <span className="inline-block text-xs font-semibold text-teal-100 bg-white/20 px-3 py-1 rounded mb-4">
              {post.category.toUpperCase()}
            </span>
          )}
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-teal-100">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>{post.author?.name || "Anonymous"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>
                {post.publishedAt
                  ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : ""}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Featured Image */}
        {post.featuredImageUrl && (
          <div className="mb-8 rounded-lg overflow-hidden shadow-lg">
            <img
              src={post.featuredImageUrl}
              alt={post.title}
              className="w-full h-96 object-cover"
            />
          </div>
        )}

        {/* Content */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="prose prose-sm md:prose-base max-w-none">
              <Streamdown>{post.content}</Streamdown>
            </div>
          </CardContent>
        </Card>

        {/* Tags */}
        {post.tags && (
          <div className="mb-8 flex flex-wrap gap-2">
            {JSON.parse(post.tags as string).map((tag: string) => (
              <span
                key={tag}
                className="text-sm bg-teal-100 text-teal-700 px-3 py-1 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Author Bio */}
        {post.author && (
          <Card className="mb-8 bg-slate-50">
            <CardHeader>
              <CardTitle className="text-lg">About the Author</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                {post.author.avatarUrl && (
                  <img
                    src={post.author.avatarUrl}
                    alt={post.author.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                )}
                <div>
                  <h3 className="font-semibold text-slate-900">{post.author.name}</h3>
                  <p className="text-sm text-slate-600">{post.author.bio || "AFYA contributor"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Comments Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Comments ({comments?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Add Comment Form */}
            {user ? (
              <div className="space-y-3 pb-6 border-b border-slate-200">
                <textarea
                  placeholder="Share your thoughts..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                  rows={3}
                />
                <Button
                  onClick={handleSubmitComment}
                  disabled={isSubmitting || !commentText.trim()}
                  className="w-full"
                >
                  {isSubmitting ? "Posting..." : "Post Comment"}
                </Button>
              </div>
            ) : (
              <div className="p-4 bg-blue-50 text-blue-800 rounded-lg mb-6">
                <p className="text-sm">
                  <Button
                    variant="link"
                    className="p-0 h-auto text-blue-600 underline"
                    onClick={() => navigate("/custom-login")}
                  >
                    Sign in
                  </Button>
                  {" "}to leave a comment
                </p>
              </div>
            )}

            {/* Comments List */}
            {comments && comments.length > 0 ? (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      {comment.user?.avatarUrl && (
                        <img
                          src={comment.user.avatarUrl}
                          alt={comment.user.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <p className="font-semibold text-sm text-slate-900">
                          {comment.user?.name || "Anonymous"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-slate-700 text-sm">{comment.content}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-slate-500 py-8">No comments yet. Be the first to comment!</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
