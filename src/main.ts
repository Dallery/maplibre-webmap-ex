import './style.css'
import { getLocations } from './components/data/Locations'
import { initMap } from './components/map/Map'

const locations = await getLocations()

const map = initMap("map", locations);

map.on('load', () => {
})