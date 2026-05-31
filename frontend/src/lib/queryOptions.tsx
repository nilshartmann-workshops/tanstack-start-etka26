import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { createCompositeComponent } from "@tanstack/react-start/rsc";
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

type PostDetailSlots = { children?: React.ReactNode };

// Zeigen:
// 🔎 Network-Tab → kein /api/posts/:id-Call mehr,
// stattdessen _server-Endpoint
// ⚠️ Achtung! Wenn initial Request, kommt die Seite
// fertig SSR'ed vom Server => kein _server-Endpoint call

// Aha: aus renderServerComponent wird createCompositeComponent — die Karte bekommt
// ein {children}-Loch, das der Client mit der interaktiven InterestedBox füllt.
const getPostServerFn = createServerFn()
  .inputValidator(z.string())
  .handler(async ({ data }) => {
    // Zeigen Request-Dauer:
    // 🔎 PostDetailCard 1000 ms
    // ➕ OffersList 2000ms
    // 3 Sekunden bis wir das sehen
    const res = await fetch(`${BASE_URL}/api/posts/${data}?slow=1000`);
    const body = await res.json();
    const post = PostSchema.parse(body);
    // 🔎 Schon gesehen im vorherigen Beispiel:
    // Request liefert keine "Daten", sondern
    // RSC-Flight-Payload (encodiert in TanStack Start)

    // Server-Shell: rendert die Karte, lässt {children} als Client-Slot offen.
    // (Im Handler definiert, weil sie den geladenen `post` per Closure braucht —
    //  createCompositeComponent reicht ihr nur die Slot-Props, nicht die Daten.)
    function PostCardShell({ children }: PostDetailSlots) {
      return <PostDetailCard post={post}>{children}</PostDetailCard>;
    }

    const postCard = await createCompositeComponent(PostCardShell);

    // 🔎 Zeigen:
    // hier kommt nicht nur RSC, sondern RSC Payload
    // UND Daten für Client-Komponente zurück
    return { interested: post.interested, postCard };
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
      const res = await fetch(
        `${BASE_URL}/api/posts/${postId}/offers?slow=2000`,
      );
      const body = await res.json();
      return OfferSchema.array().parse(body);
    },
  });
