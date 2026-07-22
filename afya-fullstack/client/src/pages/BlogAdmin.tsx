import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Edit2, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function BlogAdmin() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [featuredImageUrl, setFeaturedImageUrl] = useState("");

  // Fetch blog posts
  const { data: posts, isLoading, refetch } = trpc.blog.listPublished.useQuery({
    limit: 100,
  });

  // Create blog post mutation
  const createMutation = trpc.blog.create.useMutation({
    onSuccess: () => {
      toast.success("Blog post created successfully!");
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Update blog post mutation
  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: () => {
      toast.success("Blog post updated successfully!");
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Publish blog post mutation
  const publishMutation = trpc.blog.publish.useMutation({
    onSuccess: () => {
      toast.success("Blog post published!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Delete blog post mutation
  const deleteMutation = trpc.blog.delete.useMutation({
    onSuccess: () => {
      toast.success("Blog post deleted!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Check admin access
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-slate-600 mb-4">Access denied. Admin only.</p>
            <Button onClick={() => navigate("/")}>Go Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const resetForm = () => {
    setTitle("");
    setSlug("");
    setContent("");
    setExcerpt("");
    setCategory("");
    setTags("");
    setFeaturedImageUrl("");
    setIsCreating(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !slug.trim() || !content.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          title,
          slug,
          content,
          excerpt,
          category,
          tags: tags ? tags.split(",").map((t) => t.trim()) : [],
          featuredImageUrl,
        });
      } else {
        await createMutation.mutateAsync({
          title,
          slug,
          content,
          excerpt,
          category,
          tags: tags ? tags.split(",").map((t) => t.trim()) : [],
          featuredImageUrl,
        });
      }
    } catch (error) {
      // Error is handled by mutation callbacks
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this post?")) {
      try {
        await deleteMutation.mutateAsync({ id });
      } catch (error) {
        // Error is handled by mutation callbacks
      }
    }
  };

  const handlePublish = async (id: number) => {
    try {
      await publishMutation.mutateAsync({ id });
    } catch (error) {
      // Error is handled by mutation callbacks
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Blog Admin</h1>
          <p className="text-slate-600">Create, edit, and manage blog posts</p>
        </div>

        {/* Create/Edit Form */}
        {isCreating || editingId ? (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>
                {editingId ? "Edit Blog Post" : "Create New Blog Post"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1">
                      Title *
                    </label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Post title"
                      className="h-10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1">
                      Slug *
                    </label>
                    <Input
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="url-friendly-slug"
                      className="h-10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1">
                      Category
                    </label>
                    <Input
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g., wellness, tips"
                      className="h-10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1">
                      Tags (comma-separated)
                    </label>
                    <Input
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      placeholder="tag1, tag2, tag3"
                      className="h-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1">
                    Excerpt
                  </label>
                  <Input
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Short description"
                    className="h-10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1">
                    Featured Image URL
                  </label>
                  <Input
                    value={featuredImageUrl}
                    onChange={(e) => setFeaturedImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1">
                    Content (Markdown) *
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your content in Markdown..."
                    rows={8}
                    className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none font-mono text-sm"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editingId ? "Update Post" : "Create Post"}
                  </Button>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Button onClick={() => setIsCreating(true)} className="mb-8">
            <Plus className="w-4 h-4 mr-2" />
            New Blog Post
          </Button>
        )}

        {/* Posts List */}
        <Card>
          <CardHeader>
            <CardTitle>All Posts ({posts?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-2 px-2 font-semibold text-slate-600">Title</th>
                      <th className="text-left py-2 px-2 font-semibold text-slate-600">Category</th>
                      <th className="text-left py-2 px-2 font-semibold text-slate-600">Status</th>
                      <th className="text-left py-2 px-2 font-semibold text-slate-600">Views</th>
                      <th className="text-left py-2 px-2 font-semibold text-slate-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map((post) => (
                      <tr key={post.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-2">
                          <div>
                            <p className="font-semibold text-slate-900">{post.title}</p>
                            <p className="text-xs text-slate-500">{post.slug}</p>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-slate-700">
                          {post.category || "—"}
                        </td>
                        <td className="py-3 px-2">
                          <span
                            className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                              post.published
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {post.published ? "Published" : "Draft"}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-slate-700">{post.viewCount || 0}</td>
                        <td className="py-3 px-2">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditingId(post.id);
                                setTitle(post.title);
                                setSlug(post.slug);
                                setContent(post.content);
                                setExcerpt(post.excerpt || "");
                                setCategory(post.category || "");
                                setTags(
                                  post.tags
                                    ? JSON.parse(post.tags as string).join(", ")
                                    : ""
                                );
                                setFeaturedImageUrl(post.featuredImageUrl || "");
                              }}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            {!post.published && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handlePublish(post.id)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDelete(post.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-600">No blog posts yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
