import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { BlogPost } from "@/types/blog";

/**
 * Leitura do blog no SERVIDOR. Antes o navegador consultava o Neon direto com a URL
 * do banco embutida no bundle (VITE_NEON_DATABASE_URL) — qualquer visitante tinha acesso total.
 */
export const listarPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<BlogPost[]> => {
    const { getSql } = await import("./neon.server");
    const sql = getSql();
    const rows = await sql`
    SELECT id, title, slug, excerpt, content, cover_image, category,
           author, published, published_at, created_at, updated_at
    FROM blog_posts
    WHERE published = true
    ORDER BY published_at DESC
    LIMIT 200
  `;
    return rows as BlogPost[];
  },
);

export const buscarPostPorSlug = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().trim().min(1).max(300) }))
  .handler(async ({ data }): Promise<BlogPost | null> => {
    const { getSql } = await import("./neon.server");
    const sql = getSql();
    const rows = await sql`
      SELECT id, title, slug, excerpt, content, cover_image, category,
             author, published, published_at, created_at, updated_at
      FROM blog_posts
      WHERE slug = ${data.slug} AND published = true
      LIMIT 1
    `;
    return (rows[0] as BlogPost) ?? null;
  });
