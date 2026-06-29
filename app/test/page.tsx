import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const supabase = await createClient();

  // 1. On récupère la session de l'utilisateur actuellement connecté
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return <p>Veuillez vous connecter</p>;
  }

  // Ici, `user.id` vaut automatiquement : "cc4e2544-0129-44ef-84b0-8f31bf6de525" (le user_id)

  // 2. On utilise ce `user.id` pour chercher sa fiche dans ta table 'coproprietaires'
  const { data: coproprietaire, error } = await supabase
    .from("coproprietaires")
    .select("*")
    .eq("user_id", user.id) // <--- On filtre sur la colonne "user_id"
    .single();

  if (error || !coproprietaire) {
    return <p>Erreur : impossible de trouver votre fiche copropriétaire.</p>;
  }

  // Désormais, la variable `coproprietaire` contient TOUTE sa ligne !
  // Donc :
  // - `coproprietaire.id` vaudra "4166dec1-73c2-4193-b1cf-0fb0095c5403" (l'ID interne de copropriétaire)
  // - `coproprietaire.nom` vaudra "DAVID"
  // - `coproprietaire.prenom` vaudra "Hugo"

  return (
    <div className="p-6">
      <h1>Bonjour {coproprietaire.prenom} {coproprietaire.nom} !</h1>
      <p>Votre ID de copropriétaire est : {coproprietaire.id}</p>
      <p>Votre Email : {coproprietaire.email}</p>
      <p>Votre Adresse : {coproprietaire.adresse_correspondance}</p>
    </div>
  );
}
