export async function getLocations() {
    const response = await fetch(import.meta.env.BASE_URL + '/data/locations.geojson')

    if (!response.ok) {
        throw new Error('Impossible de charger le GeoJSON')
    }

    return await response.json()
}