import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense } from "react";

import { OfferForm } from "#/components/OfferForm.tsx";
// import { OfferForm } from "#/components/OfferForm";
import { PostDetailLoadingIndicator } from "#/components/PostDetailLoadingIndicator";
import { getPostQueryOptions } from "#/lib/queryOptions";

export const Route = createFileRoute("/posts/$postId")({
  component: PostDetailPage,
});

function PostDetailPage() {
  const { postId } = Route.useParams();

  return (
    <div
      className="page-wrapper-md"
      style={{ paddingTop: 40, paddingBottom: 40 }}
    >
      <Link to="/posts" className="back-link">
        ← Zurück zur Liste
      </Link>
      <Suspense fallback={<PostDetailLoadingIndicator />}>
        <PostDetail postId={postId} />
      </Suspense>
    </div>
  );
}

type PostDetailProps = {
  postId: string;
};

function PostDetail({ postId }: PostDetailProps) {
  const { data } = useSuspenseQuery(getPostQueryOptions(postId));

  return (
    <>
      {/*
      Zeigen:
      🔎 RSC-"Daten" können überall positioniert werden
      Hier: nur die PostDetailCard (wegen Markdown)
      aber NICHT OfferForm (sinnlos, eh Client)
       */}
      {data}
      <OfferForm postId={postId} />
    </>
  );
}
