"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createInvoiceAction } from "@/app/actions/invoices";

export function CreateInvoiceButton() {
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
            const res = await createInvoiceAction();
            if ("error" in res && res.error) {
              alert(res.error);
              return;
            }
            if ("id" in res && res.id) router.push(`/invoices/${res.id}`);
          } catch {
            alert("Could not create the invoice. Check your connection and try again.");
          }
        })
      }
    >
      {pending ? "Creating…" : "New invoice"}
    </button>
  );
}
