import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { FeatureCollection } from 'geojson';
import { renderCard } from '../cards/Cards';

function showPopup(properties: any) {
    const popup = document.getElementById('popup')!

    popup.addEventListener('click', (e) => {
        e.stopPropagation()
    })
    popup.innerHTML = renderCard(properties)

    popup.classList.remove('pointer-events-none')
    // popup.classList.add('opacity-0')

    requestAnimationFrame(() => {
        popup.classList.remove(
            'translate-y-12',
            'scale-95',
            'opacity-0'
        )
    })
}

function hidePopup() {
    const popup = document.getElementById('popup')!

    popup.classList.add(
        'translate-y-12',
        'scale-95',
        'opacity-0',
        'pointer-events-none'
    )
}

export function initMap(
    containerId: string,
    geojson: FeatureCollection
) {
    class ResetViewControl {
        private map!: maplibregl.Map;
        private container!: HTMLElement;

        onAdd(map: maplibregl.Map) {
            this.map = map;

            this.container = document.createElement('div');
            this.container.className = 'maplibregl-ctrl maplibregl-ctrl-group';

            const button = document.createElement('button');
            button.type = 'button';
            button.title = 'Revenir à la vue initiale';
            button.style.display = 'flex';
            button.style.alignItems = 'center';
            button.style.justifyContent = 'center';
            button.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round">
                <path d="M3 10l9-7 9 7v11a2 2 0 0 1-2 2h-5v-7H10v7H5a2 2 0 0 1-2-2z"/>
                </svg>`;

            button.addEventListener('click', () => {
                this.map.flyTo({
                    center: defaultView.center,
                    zoom: defaultView.zoom,
                    essential: true
                });
            });

            this.container.appendChild(button);

            return this.container;
        }

        onRemove() {
            this.container.remove();
        }
    }

    const defaultView = {
        center: [3.0573, 50.6292] as [number, number],
        zoom: 11
    };

    const map = new maplibregl.Map({
        container: containerId,
        style: import.meta.env.BASE_URL + '/styles/ign-gris-sl.json',
        attributionControl: false,
        ...defaultView
    });

    map.addControl(new ResetViewControl(), 'top-right');

    map.addControl(
        new maplibregl.GeolocateControl({
            positionOptions: {
                enableHighAccuracy: true
            },
            trackUserLocation: true
        }),
        'top-right'
    );

    map.addControl(
        new maplibregl.AttributionControl({
            customAttribution: [
                '<a href="https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_PLAN-IGN" target="_blank">Plan IGN © IGN</a>'
            ]
        }),
        'bottom-right'
    );

    map.on('load', () => {
        map.addSource('locations', {
            type: 'geojson',
            cluster: true,
            clusterMaxZoom: 14,
            clusterRadius: 50,
            data: geojson
        });

        map.addLayer({
            id: 'unclustered-locations',
            type: 'circle',
            source: 'locations',
            paint: {
                'circle-radius': 8,
                'circle-color': '#226d68',
                'circle-stroke-width': 2,
                'circle-stroke-color': '#ffffff'
            }
        });

        map.addLayer({
            id: 'cluster-locations',
            type: 'circle',
            source: 'locations',
            filter: ['has', 'point_count'],
            paint: {
                'circle-radius': [
                    'step',
                    ['get', 'point_count'],
                    8,
                    2,
                    12,
                    3,
                    16
                ],
                'circle-color': '#226d68',
                'circle-stroke-width': 2,
                'circle-stroke-color': '#ffffff'
            }
        });

        map.addLayer({
            id: 'cluster-count',
            type: 'symbol',
            source: 'locations',
            filter: ['has', 'point_count'],
            layout: {
                'text-field': '{point_count_abbreviated}',
                'text-font': ['Open Sans Bold'],
                'text-size': 12
            },
            paint: {
                'text-color': '#ffffff'
            }
        });
    });

    map.on('click', 'cluster-locations', async (e) => {
        const features = map.queryRenderedFeatures(e.point, {
            layers: ['cluster-locations']
        });
        const feature = features[0];
        if (!feature?.properties?.cluster_id) return;

        const source = map.getSource('locations') as maplibregl.GeoJSONSource;

        const zoom = await source.getClusterExpansionZoom(feature.properties.cluster_id);

        const geometry = feature.geometry as GeoJSON.Point;
        const coords = geometry.coordinates as [number, number];
        map.easeTo({
            center: coords,
            zoom
        });
    });

    map.on('click', 'unclustered-locations', (e) => {
        const features = map.queryRenderedFeatures(e.point, {
            layers: ['unclustered-locations']
        })

        if (features.length > 0) {
            const feature = features[0]
            if (!feature.properties?.cluster) {
                showPopup(feature.properties)
                return
            }
        }
        hidePopup()
    })

    map.on('click', (e) => {
        const features = map.queryRenderedFeatures(e.point, {
            layers: ['unclustered-locations', 'cluster-locations']
        });

        // 🔴 click sur rien → on ferme
        if (!features.length) {
            hidePopup();
            return;
        }
    })

    return map;
}