import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CompositeComponent } from "@tanstack/react-start/rsc";
import { Suspense } from "react";

// import { OfferForm } from "#/components/OfferForm";
import { InterestedBox } from "#/components/InterestedBox";
import { OfferForm } from "#/components/OfferForm.tsx";
import { OffersList } from "#/components/OffersList.tsx";
import { OffersLoadingState } from "#/components/OffersLoadingState.tsx";
import { PostDetailLoadingIndicator } from "#/components/PostDetailLoadingIndicator";
import {
  getOffersByPostIdQueryOptions,
  getPostQueryOptions,
} from "#/lib/queryOptions";

export const Route = createFileRoute("/posts/$postId")({
  component: PostDetailPage,
  // Zeigen:
  // 🔎 Beide Queries starten parallel AUF DEM SERVER
  // 🔎 Daten/RSC landet im Cache
  // 🔎 Zugriff beim weiteren Rendern aus dem Cache
  // 🔎 komplett Transparent für die Komponenten
  async loader({ context, params }) {
    // Offers starten, aber NICHT awaiten -> läuft parallel im Hintergrund
    context.queryClient.ensureQueryData(
      getOffersByPostIdQueryOptions(params.postId),
    );
    // 🔎 Auf PostCardDetail wird gewartet
    //    => erst dann soll HTML erzeugt werden
    // 🔎 Gesamt Dauer jetzt "nur" noch 2 Sekunden
    //    (Zeit längster Request)
    return context.queryClient.ensureQueryData(
      getPostQueryOptions(params.postId),
    );
  },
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

// Zeigen:
// 🔎 Wasserfall:
//    1. PostDetailCard RSC
//    2. Dann OffersList

function PostDetail({ postId }: PostDetailProps) {
  // Zeigen:
  // 🔎 data liefert jetzt:
  //  - RSC (wie bisher, aber mit children-"Slot")
  //  - DATEN für die InterestedBox-Komponente 🤯
  const { data } = useSuspenseQuery(getPostQueryOptions(postId));

  return (
    <>
      {/*
      Zeigen:
      🔎 RSC-"Daten" können überall positioniert werden
      Hier: nur die PostDetailCard (wegen Markdown)
      aber NICHT OfferForm (sinnlos, eh Client)

      Wir können hier "alles" verwenden:
      🔎 data.postCard => gerenderte RSC
      🔎 data.interested => "normale" Daten vom Server
           für unsere Client-Komponente
      🔎 postId => normales Property von PostDetail
       */}
      <CompositeComponent src={data.postCard}>
        <InterestedBox postId={postId} interested={data.interested} />
      </CompositeComponent>
      {/*
      Zeigen:
      🔎 NICHT warten auf Offerslist
         1. Darstellung "schon" nach 1000ms
      */}

      <Suspense fallback={<OffersLoadingState />}>
        <OffersList postId={postId} />
      </Suspense>
      <OfferForm postId={postId} />
    </>
  );
}
