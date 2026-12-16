import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <title>Page not found</title>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or may have moved.</p>
      <Link className="action-link" href="/">
        Return to home
      </Link>
    </>
  );
}
