"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createInvoiceFromQuoteAction } from "@/app/actions/invoices";

export function ConvertToInvoiceButton({ quoteId }: { quoteId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      className="button subtle"
      disabled={pending}
      onClick={() =>
        start(async () => {
          try {
            const res = await createInvoiceFromQuoteAction(quoteId);
            if ("id" in res && res.id) router.push(`/invoices/${res.id}`);
            else if ("error" in res && res.error) alert(res.error);
          } catch {
            alert("Could not create the invoice. Check your connection and try again.");
          }
        })
      }
    >
      {pending ? "Creating…" : "Create invoice"}
    </button>
  );
}
