/**
 * ====================================================================
 * APPLICATION : OùQAC - Shared
 * FICHIER : map.js
 * RÔLE : Boîte à outils cartographiques partagée
 * ====================================================================
 *
 * DESCRIPTION :
 * Ce fichier exporte des fonctions génériques permettant d'instancier
 * et de manipuler Leaflet, en garantissant un socle commun pour les
 * différents panels de l'application.
 *
 * FONCTIONS PRINCIPALES :
 * - createMapInstance() : Génère la carte et ses limites adaptatives.
 * - createOverlays() : Précharge tous les SVG des plans en mémoire.
 * - updateFloorOverlays() : Met à jour visuellement les calques affichés.
 *
 * FLUX DE DONNÉES / TRAVAIL :
 * Importé par les fichiers map.js de "admin" et "communaute", il agit
 * comme un fournisseur de services sans altérer le state local.
 * ====================================================================
 */

export function createMapInstance(opts, bounds, coords) {

    // Limites géographiques originales
    const limits = L.latLngBounds(bounds)

    // Initialisation de la carte
    const map = L.map('map', {
        ...opts,
        maxBounds: null,
        maxBoundsViscosity: 1.0,
        bounceAtZoomLimits: false,
        zoomSnap: 0,
        inertia: false,
        dragging: true,
        touchZoom: 'center',
        trackResize: false,
        zoomAnimation: false,
        fadeAnimation: false,
    }).setView(coords, 17);

// Fond de carte OSM commun
const tileLayer = L.tileLayer(
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxNativeZoom: 19,
        maxZoom: 22,
        updateWhenZooming: true,
        keepBuffer: 4,
        attribution: '© OpenStreetMap'
    }
).addTo(map);

// Empêche la suppression systématique des tuiles
// lors de la réinitialisation de la vue
map.off('viewprereset', tileLayer._invalidateAll, tileLayer);

    // Projection des limites géographiques au zoom 0
    const nw = map.project(limits.getNorthWest(), 0);
    const se = map.project(limits.getSouthEast(), 0);

    // Dimensions de la zone géographique
    const boundsWidth = Math.abs(se.x - nw.x);
    const boundsHeight = Math.abs(se.y - nw.y);

    // Centre géométrique de la zone
    const center = nw.add(se).divideBy(2);
    const homeCenter = map.unproject(center, 0);

    let previousMinZoom = null;

    /**
     * Adapte les limites géographiques et le zoom minimal
     * aux dimensions réelles du conteneur HTML.
     */
    function updateMapBounds() {

        // Conservation de la vue actuelle
        const previousCenter = map.getCenter();
        const previousZoom = map.getZoom();

        const wasAtMinZoom =
            previousMinZoom !== null &&
            previousZoom <= previousMinZoom + 0.000001;

        // Actualisation des dimensions du conteneur
        map.invalidateSize({
            animate: false,
            pan: false
        });

        const size = map.getSize();

        if (size.x === 0 || size.y === 0) return;

        // Facteur d'échelle permettant de voir toute la zone
        const scale = Math.min(
            size.x / boundsWidth,
            size.y / boundsHeight
        );

const aspectRatio = size.x / size.y;

const zoomOffset = aspectRatio > 1.4 ? -0.65 : -0.05;
const requiredZoom = Math.min(
    map.getScaleZoom(scale, 0) + zoomOffset,
    map.getMaxZoom()
);

        const actualScale = map.getZoomScale(requiredZoom, 0);

        // Adaptation des limites aux proportions de l'écran
        const halfSize = L.point(
            size.x / (2 * actualScale),
            size.y / (2 * actualScale)
        );

        const adaptiveBounds = L.latLngBounds(
            map.unproject(center.subtract(halfSize), 0),
            map.unproject(center.add(halfSize), 0)
        );

        // Actualisation des contraintes de navigation
        map.setMaxBounds(null);
        map.setMinZoom(requiredZoom);
        map.setMaxBounds(adaptiveBounds);

        // Détermination de la nouvelle vue
        const targetZoom = Math.max(previousZoom, requiredZoom);

        const targetCenter =
            wasAtMinZoom || targetZoom <= requiredZoom
                ? homeCenter
                : previousCenter;

        // Restauration de la vue
        map.setView(
            targetCenter,
            wasAtMinZoom ? requiredZoom : targetZoom,
            { animate: false }
        );

        previousMinZoom = requiredZoom;
    }

    // Surveillance des dimensions du conteneur
    const observer = new ResizeObserver(updateMapBounds);

    observer.observe(map.getContainer());

    // Nettoyage lors de la destruction de la carte
    map.on('unload', () => observer.disconnect());

    // Initialisation des limites adaptatives
    updateMapBounds();

    return map;
}


export function createOverlays(plans) {

    const overlays = {};

    plans.forEach(plan => {
        overlays[plan.id] = L.imageOverlay.rotated(
            plan.url,
            L.latLng(plan.coords.topLeft),
            L.latLng(plan.coords.topRight),
            L.latLng(plan.coords.bottomLeft),
            {
                opacity: 1,
                interactive: false,
                zIndex: 100
            }
        );
    });

    return overlays;
}


export function updateFloorOverlays(map, overlays, plans, floorId) {

    // Retire toutes les images de la carte
    Object.values(overlays).forEach(overlay => {
        if (map.hasLayer(overlay)) map.removeLayer(overlay);
    });

    // Ajoute uniquement les images du nouvel étage
    plans.filter(p => String(p.floor) === String(floorId))
        .forEach(plan => {
            overlays[plan.id].addTo(map);
        });
}