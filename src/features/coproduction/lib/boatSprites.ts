export const BOAT_IMAGES = {
  boatman: require("@/assets/images/made/detail/boat/magpie-boatman.webp"),
  hull: require("@/assets/images/made/detail/boat/boat-hull.webp"),
  wave: require("@/assets/images/made/detail/boat/wave-tile.webp"),
  passengers: [
    require("@/assets/images/made/detail/boat/passenger-1.webp"),
    require("@/assets/images/made/detail/boat/passenger-2.webp"),
    require("@/assets/images/made/detail/boat/passenger-3.webp"),
    require("@/assets/images/made/detail/boat/passenger-4.webp"),
    require("@/assets/images/made/detail/boat/passenger-5.webp"),
    require("@/assets/images/made/detail/boat/passenger-6.webp"),
  ],
};

export const SEAT_SPRITES = [1, 2, 3, 1, 4, 1, 5, 3, 4, 5, 3, 6];
export const SEATS = [
  ...[101, 129, 157, 185, 213, 241].map((left) => ({ left, top: 87 })),
  ...[115, 143, 171, 199, 227, 255].map((left) => ({ left, top: 105 })),
];
