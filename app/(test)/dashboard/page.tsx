import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  // 1. On initialise le client Supabase (notre connexion)
  const supabase = await createClient();

  // 2. On demande à Supabase : "Qui est l'utilisateur connecté actuellement ?"
  const { data: { user } } = await supabase.auth.getUser();

  // Si aucun utilisateur n'est connecté, on affiche un message d'attente
  if (!user) {
    return <div className="p-8">Veuillez vous connecter pour accéder au dashboard.</div>;
  }

  // 3. On va chercher les infos du copropriétaire dans TA table `public.coproprietaires`
  // en utilisant l'ID de l'utilisateur connecté.
  const { data: coproprietaire, error: coproError } = await supabase
    .from("coproprietaires")
    .select("*")
    .eq("user_id", user.id) // "eq" signifie "égal à" (user_id === user.id)
    .single(); // On veut un seul résultat, pas une liste

  if (coproError || !coproprietaire) {
    return (
      <div className="p-8 text-red-500">
        Erreur : Profil copropriétaire introuvable pour cet utilisateur.
        (Vérifiez que votre table 'coproprietaires' contient bien une ligne avec votre user_id actuel).
      </div>
    );
  }

  // 4. On récupère les LOTS de ce copropriétaire grâce à ta table de liaison `proprietes` !
  // On demande : "Donne-moi les propriétés de ce copropriétaire, et inclus les détails du lot associé !"
  const { data: mesProprietes, error: propsError } = await supabase
    .from("proprietes")
    .select(`
      id,
      lot_id,
      lots (
        numero_lot,
        tantièmes,
        surface_m2,
        etage
      )
    `)
    .eq("coproprietaire_id", coproprietaire.id)
    .eq("est_actif", true); // Uniquement ses lots actuels

  return (
    <div className="max-w-4xl mx-auto p-8">
      {/* 1. Carte de Profil */}
      <div className="bg-white shadow rounded-lg p-6 mb-6 border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Bonjour, {coproprietaire.prenom} {coproprietaire.nom} !
        </h1>
        <p className="text-gray-500">Ravi de vous revoir sur le portail de votre copropriété.</p>
        
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-gray-600">
          <div>📧 <strong>Email :</strong> {coproprietaire.email}</div>
          <div>📞 <strong>Téléphone :</strong> {coproprietaire.telephone || "Non renseigné"}</div>
        </div>
      </div>

      {/* 2. Liste de ses Lots */}
      <div className="bg-white shadow rounded-lg p-6 border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Mes Lots & Parts</h2>
        
        {mesProprietes && mesProprietes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mesProprietes.map((prop: any) => (
              <div key={prop.id} className="p-4 border rounded-lg bg-gray-50">
                <div className="font-bold text-lg text-blue-600">Lot n° {prop.lots.numero_lot}</div>
                <div className="text-sm text-gray-600 mt-1">
                  <p>📍 Étage : {prop.lots.etage ?? "RDC"}</p>
                  <p>📐 Surface : {prop.lots.surface_m2 ? `${prop.lots.surface_m2} m²` : "Non renseignée"}</p>
                  <p>📊 Tantièmes : <strong>{prop.lots.tantièmes} / 1000</strong></p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">Aucun lot enregistré à votre nom.</p>
        )}
      </div>
    </div>
  );
}
