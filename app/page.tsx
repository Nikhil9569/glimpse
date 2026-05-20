import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .order("display_order");

  return (
    <main className="p-8 font-mono text-sm">
      <h1 className="text-2xl font-bold mb-4">RLS test — fetching categories</h1>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">
          ❌ Error: {error.message}
        </div>
      )}

      {categories && (
        <>
          <p className="mb-4 text-green-700">
            ✅ Fetched {categories.length} categories
          </p>
          <ul className="space-y-1">
            {categories.map((cat) => (
              <li key={cat.id}>
                <span className="text-stone-500">{cat.id}</span>{" "}
                — <span className="font-bold">{cat.name}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}