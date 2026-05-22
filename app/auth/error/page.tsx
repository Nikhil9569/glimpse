import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <main className="p-8 max-w-md mx-auto mt-20 text-center">
      <h1 className="text-2xl font-bold mb-4">Sign-in failed</h1>
      <p className="text-stone-600 mb-6">
        Something went wrong while signing you in. Please try again.
      </p>
      <Link
        href="/"
        className="inline-block px-4 py-2 bg-stone-900 text-white rounded hover:bg-stone-800"
      >
        Back to home
      </Link>
    </main>
  );
}