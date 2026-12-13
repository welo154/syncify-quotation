"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createQuoteAction } from "@/app/actions/quotes";

export function CreateQuoteButton() {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      className="button primary"
      disabled={pending}
      onClick={() =>
        start(async () => {
          try {
            const res = await createQuoteAction();
            if ("error" in res && res.error) {
              alert(res.error);
              return;
            }
            if ("id" in res && res.id) router.push(`/quotes/${res.id}`);
          } catch {
            alert("Could not create the quotation. Check your connection and try again.");
          }
        })
      }
    >
      {pending ? "Creating…" : "New quotation"}
    </button>
  );
}
