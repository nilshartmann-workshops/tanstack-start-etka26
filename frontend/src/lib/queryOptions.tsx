import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { z } from "zod";

import { PostDetailCard } from "#/components/PostDetailCard";
import { OfferSchema, PostSchema } from "#/types.ts";

const BASE_URL = "http://localhost:7400";

export const getPostsQueryOptions = () =>
  queryOptions({
    queryKey: ["posts", "list"],
    async queryFn() {
      const res = await fetch(`${BASE_URL}/api/posts`);
      const body = await res.json();
      return PostSchema.array().parse(body);
    },
  });

// Zeigen:
// 🔎 Network-Tab → kein /api/posts/:id-Call mehr,
// stattdessen _server-Endpoint
// ⚠️ Achtung! Wenn initial Request, kommt die Seite
// fertig SSR'ed vom Server => kein _server-Endpoint call
const getPostServerFn = createServerFn()
  .inputValidator(z.string())
  .handler(async ({ data }) => {
    const res = await fetch(`${BASE_URL}/api/posts/${data}?slow=0`);
    const body = await res.json();
    const post = PostSchema.parse(body);
    // 🔎 Schon gesehen im vorherigen Beispiel:
    // Request liefert keine "Daten", sondern
    // RSC-Flight-Payload (encodiert in TanStack Start)
    return renderServerComponent(<PostDetailCard post={post} />);
  });

export const getPostQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: ["posts", "detail", postId],
    async queryFn() {
      return getPostServerFn({ data: postId });
    },
    // RSC-Werte im Query-Cache: structural sharing aus
    structuralSharing: false,
  });

export const getOffersByPostIdQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: ["offers", "list", postId],
    async queryFn() {
      const res = await fetch(`${BASE_URL}/api/posts/${postId}/offers?slow=0`);
      const body = await res.json();
      return OfferSchema.array().parse(body);
    },
  });
