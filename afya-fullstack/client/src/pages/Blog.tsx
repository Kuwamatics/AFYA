import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Search, Calendar, User, Eye } from "lucide-react";

export default function Blog() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const [page, setPage] = useState(0);
  const limit = 9;

  // Fetch blog posts
  const { data: posts, isLoading } = trpc.blog.listPublished.useQuery({
    search: search || undefined,
    category: category || undefined,
    limit,
    offset: page * limit,
  });

  // Fetch categories
  const { data: categories } = trpc.blog.getCategories.useQuery();

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleCategoryFilter = (cat: string | undefined) => {
    setCategory(cat);
    setPage(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">AFYA Blog</h1>
          <p className="text-teal-100 text-lg max-w-2xl">
            Discover insights, tips, and resources for mental health and wellness
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Search and Filter */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Search blog posts..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10 py-2 h-10"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={category === undefined ? "default" : "outline"}
              onClick={() => handleCategoryFilter(undefined)}
              size="sm"
            >
              All Posts
            </Button>
            {categories?.map((cat) => (
              <Button
                key={cat}
                variant={category === cat ? "default" : "outline"}
                onClick={() => handleCategoryFilter(cat)}
                size="sm"
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center min-h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
          </div>
        )}

        {/* Blog Posts Grid */}
        {!isLoading && posts && posts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {posts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
                    {post.featuredImageUrl && (
                      <div className="h-48 bg-gradient-to-br from-teal-400 to-teal-600 overflow-hidden">
                        <img
                          src={post.featuredImageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        {post.category && (
                          <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-2 py-1 rounded">
                            {post.category.toUpperCase()}
                          </span>
                        )}
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Eye className="w-3 h-3" />
                          {post.viewCount || 0}
                        </div>
                      </div>
                      <CardTitle className="text-lg line-clamp-2">{post.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-slate-600 line-clamp-3">
                        {post.excerpt || post.title}
                      </p>

                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{post.author?.name || "Anonymous"}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>
                            {post.publishedAt
                              ? new Date(post.publishedAt).toLocaleDateString()
                              : ""}
                          </span>
                        </div>
                      </div>

                      {post.tags && (
                        <div className="flex flex-wrap gap-1">
                          {JSON.parse(post.tags as string).map((tag: string) => (
                            <span
                              key={tag}
                              className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
              >
                Previous
              </Button>
              <span className="text-sm text-slate-600">Page {page + 1}</span>
              <Button
                variant="outline"
                onClick={() => setPage(page + 1)}
                disabled={posts.length < limit}
              >
                Next
              </Button>
            </div>
          </>
        ) : !isLoading ? (
          <div className="text-center py-12">
            <p className="text-slate-600 text-lg">No blog posts found</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
