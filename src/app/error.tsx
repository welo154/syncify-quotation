"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Something went wrong</h1>
        <p className="sub">
          This page could not load. Your saved work is safe. Try again, or go back to
          the quotations list.
        </p>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="button primary" onClick={() => reset()}>
            Try again
          </button>
          <Link className="button outline" href="/">
            Back to quotations
          </Link>
        </div>
        {error.digest ? (
          <p className="sub" style={{ marginTop: 16 }}>
            Reference: {error.digest}
          </p>
        ) : null}
      </div>
    </div>
  );
}
