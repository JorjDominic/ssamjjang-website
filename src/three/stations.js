import { businesses } from '../data/site.js';

const looks = [
  { lightColor: '#ffb089', darkFog: '#211613', lightFog: '#f5e5d8' },
  { lightColor: '#ffe0a0', darkFog: '#332a1c', lightFog: '#fff1cf' },
  { lightColor: '#fff4da', darkFog: '#29251d', lightFog: '#f0eadf' },
];

export const galleryStation = {
  id: 'top', label: 'Home', x: 32,
  camPos: [32, 0, 10.8], camTarget: [32, 0, 0], fov: 45,
  lightColor: '#ffbd76', darkFog: '#151512', lightFog: '#faf4e9', fogRange: [12.5, 26],
};

function stop(id, label, x, look) {
  return { id, label, camPos: [x + .7, 2.3, 5], camTarget: [x + .85, .15, 0], fov: 49, ...look };
}

export const stations = [
  galleryStation,
  ...businesses.map(({ id, label, accent }, index) => ({
    ...stop(id, label, (index + 1) * 8, looks[index]),
    accent,
    x: (index + 1) * 8,
  })),
];

export const stationIndex = (id) => stations.findIndex(station => station.id === id);
