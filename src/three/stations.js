// World coordinates remain independent of HTML panel layout.
export const stations = [
  { id: 'top', label: 'Grill', camPos: [-0.6, 2.7, 4.4], camTarget: [-1.1, 0, 0], fov: 52, lightColor: '#ffbb82', panelId: 'top' },
  { id: 'ssam-builder', label: 'Build your ssam', camPos: [6, 2.8, 4.5], camTarget: [4.9, 0, 0], fov: 52, lightColor: '#c7d59a', panelId: 'ssam-builder' },
  { id: 'menu', label: 'Menu & sets', camPos: [12.5, 4.8, 6.1], camTarget: [10.8, 0, 0], fov: 52, lightColor: '#ffd1a1', panelId: 'menu' },
  { id: 'branches', label: 'Branches', camPos: [11, 9, 12], camTarget: [9, .5, 0], fov: 58, lightColor: '#ed9b83', panelId: 'branches' },
  { id: 'reservation', label: 'Book a table', camPos: [13, 10, 19], camTarget: [9, .7, 0], fov: 58, lightColor: '#ffcc8b', panelId: 'reservation' },
];
export const stationIndex = (id) => id === 'promos' ? 2 : stations.findIndex(station => station.id === id);
