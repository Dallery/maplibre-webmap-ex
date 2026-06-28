export function renderCard(properties: any) {
  return `
    <div class="card bg-base-100 h-96 w-96 shadow-sm relative overflow-hidden">

      ${properties.coup_de_coeur === "true" ? `
        <div class="indicator absolute top-2 right-2 z-10">
          <span class="badge bg-[#226d68] gap-2 border-2"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="white" class="size-[1.2em]"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" /></svg></span>
        </div>
      ` : ''}

      <figure>
        <img
        class="w-full h-48 object-cover"
        src="${import.meta.env.BASE_URL}${properties.image ?? 'https://placehold.co/600x400'}" />
      </figure>

      <div class="card-body">
        <h2 class="card-title">
          ${properties.libelle}
        </h2>

        <p>${properties.description ?? ''}</p>

        ${properties.instagram ? `
          <a
            href="${properties.instagram}"
            target="_blank"
            rel="noopener noreferrer"
            class="link link-primary"
          >
            Voir le post Instagram
          </a>
        ` : ''}

        <a href="${properties.maps ?? ''}" target="_blank"
           rel="noopener noreferrer"
           class="link link-primary">
          ${properties.adresse_num ?? ''} ${properties.adresse_suffixe ?? ''} ${properties.adresse_voie ?? ''} ${properties.adresse_complement ?? ''} ${properties.adresse_cp ?? ''} ${properties.adresse_ville ?? ''}
        </a>

      </div>
    </div>
  `
}