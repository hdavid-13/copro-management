// app/users-summary/page.tsx
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('vue_balance_generale')
    .select('*')
    .like('numero-compte', '%-%')

  if (error) {
    console.error('Erreur lors de la récupération :', error)
    return <div>Une erreur est survenue.</div>
  }

  return (
    <main className="p-8">
      <h1>Données issues de ma vue :</h1>
      <ul>
        {data?.map((item) => (
          <li key={item.id}>
            {item.solde}
          </li>
        ))}
      </ul>
    </main>
  )
}
