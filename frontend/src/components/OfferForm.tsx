import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useMutation } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { useForm } from "react-hook-form";
import { twMerge } from "tailwind-merge";

import { getOffersByPostIdQueryOptions } from "#/lib/queryOptions";
import type { CreateOfferInput } from "#/types.ts";
import { CreateOfferSchema, OfferSchema } from "#/types.ts";

const BASE_URL = "http://localhost:7400";

async function createOffer(postId: string, input: CreateOfferInput) {
  const res = await fetch(`${BASE_URL}/api/posts/${postId}/offers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const body = await res.json();
  return OfferSchema.parse(body);
}

type OfferFormProps = {
  postId: string;
};

export function OfferForm({ postId }: OfferFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: standardSchemaResolver(CreateOfferSchema),
  });

  const offerMutation = useMutation({
    mutationFn: (input: CreateOfferInput) => createOffer(postId, input),
    onSuccess: (_data, _vars, _result, context) => {
      reset();
      return context.client.invalidateQueries({
        queryKey: getOffersByPostIdQueryOptions(postId).queryKey,
      });
    },
  });

  const isPending = offerMutation.isPending;

  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.platform);
  const shortcutHint = isMac ? "⌘↵" : "Strg+↵";

  const onSubmit = (data: CreateOfferInput) => offerMutation.mutate(data);

  return (
    <details className="offer-form-wrap">
      <summary className="offer-form-summary">
        <h3 className="offer-form-title">Dein Hilfsangebot</h3>
        <ChevronDown className="offer-form-chevron" size={20} />
      </summary>
      <form
        onSubmit={handleSubmit(onSubmit)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isPending) {
            handleSubmit(onSubmit)();
          }
        }}
        className="form-stack"
      >
        <div>
          <label className="form-label">Dein Benutzername</label>
          <input
            placeholder="z.B. cat_lover_99"
            className={twMerge("form-input", errors.author && "error")}
            {...register("author")}
          />
          {errors.author && (
            <p className="form-error">{errors.author.message}</p>
          )}
        </div>
        <div>
          <label className="form-label">Dein Hilfsangebot</label>
          <textarea
            placeholder="Erzähl kurz, warum du die richtige Person bist…"
            rows={3}
            className={twMerge(
              "form-input form-textarea",
              errors.text && "error",
            )}
            {...register("text")}
          />
          {errors.text && <p className="form-error">{errors.text.message}</p>}
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="btn-offer-submit"
          >
            {isPending ? (
              "Wird gesendet…"
            ) : (
              <>
                Hilfsangebot abschicken
                <span className="ml-2 text-xs opacity-50">{shortcutHint}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </details>
  );
}
