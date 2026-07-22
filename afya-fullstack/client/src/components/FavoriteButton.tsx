import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface FavoriteButtonProps {
  psychiatristId: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function FavoriteButton({ psychiatristId, className = "", size = "md" }: FavoriteButtonProps) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if provider is already favorited
  const { data: isFav } = trpc.psychiatrist.isFavorite.useQuery(
    { psychiatristId },
    { enabled: !!psychiatristId }
  );

  useEffect(() => {
    if (isFav !== undefined) {
      setIsFavorited(isFav);
    }
  }, [isFav]);

  const toggleMutation = trpc.psychiatrist.toggleFavorite.useMutation({
    onSuccess: (data) => {
      setIsFavorited(data.isFavorite);
      toast.success(data.isFavorite ? "Added to favorites!" : "Removed from favorites");
    },
    onError: () => {
      toast.error("Failed to update favorite");
    },
  });

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      await toggleMutation.mutateAsync({ psychiatristId });
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-10 h-10",
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      disabled={isLoading || toggleMutation.isPending}
      className={`${className} hover:bg-red-50`}
      title={isFavorited ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart
        className={`${sizeClasses[size]} transition-all ${
          isFavorited ? "fill-red-500 text-red-500" : "text-gray-400 hover:text-red-500"
        }`}
      />
    </Button>
  );
}
