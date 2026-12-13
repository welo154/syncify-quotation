import Link from "next/link";

export default function NotFound() {
  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Not found</h1>
        <p className="sub">
          This quotation, invoice or page does not exist. It may have been deleted.
        </p>
        <Link className="button primary" href="/">
          Back to quotations
        </Link>
      </div>
    </div>
  );
}
