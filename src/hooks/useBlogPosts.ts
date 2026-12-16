import { useQuery } from "@tanstack/react-query";
import { listarPosts, buscarPostPorSlug } from "@/functions/blog.functions";

export function useBlogPosts(limit?: number) {
  return useQuery({
    queryKey: ["blog-posts", limit],
    queryFn: async () => {
      const posts = await listarPosts();
      return limit ? posts.slice(0, limit) : posts;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useBlogPost(slug: string) {
  return useQuery({
    queryKey: ["blog-post", slug],
    queryFn: () => buscarPostPorSlug({ data: { slug } }),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
}
