export interface VehicleStats {
  speed: number; // 0-100 scale (determines max cruising velocity)
  handling: number; // 0-100 scale (determines steering agility and lateral response)
  fuelEfficiency: number; // 0-100 scale (determines how slowly fuel drains)
}

export interface VehicleConfig {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number; // 0 means default unlocked
  stats: VehicleStats;
  textureKey: string;
  primaryColor: number; // Hex number for Phaser rendering
  accentColor: number;
  roofColor: number;
  width: number;
  length: number;
  badge: string;
  unlockedByDefault: boolean;
}

export const VEHICLES: VehicleConfig[] = [
  {
    id: 'toyota-aqua',
    name: 'Toyota Aqua',
    category: 'Eco Hybrid Sedan',
    description: 'Agile, fuel-sipping hybrid ideal for navigating bustling Sri Lankan town traffic.',
    price: 0,
    stats: {
      speed: 65,
      handling: 85,
      fuelEfficiency: 95
    },
    textureKey: 'vehicle_aqua',
    primaryColor: 0x00a8ff, // Bright Azure
    accentColor: 0x0044ff,
    roofColor: 0x111111,
    width: 38,
    length: 70,
    badge: 'FREE STARTER',
    unlockedByDefault: true
  },
  {
    id: 'honda-vezel',
    name: 'Honda Vezel',
    category: 'Urban Crossover SUV',
    description: 'Modern, sporty crossover with great highway comfort and punchy acceleration.',
    price: 2500,
    stats: {
      speed: 75,
      handling: 80,
      fuelEfficiency: 80
    },
    textureKey: 'vehicle_vezel',
    primaryColor: 0x9b59b6, // Amethyst Purple
    accentColor: 0x6c3483,
    roofColor: 0x222222,
    width: 40,
    length: 74,
    badge: 'POPULAR CHOICE',
    unlockedByDefault: false
  },
  {
    id: 'toyota-kdh',
    name: 'Toyota KDH Van',
    category: 'Thennakoon Group Van',
    description: 'The iconic Sri Lankan tour passenger van. Spacious, robust, and dependable.',
    price: 5000,
    stats: {
      speed: 65,
      handling: 60,
      fuelEfficiency: 70
    },
    textureKey: 'vehicle_kdh',
    primaryColor: 0xffffff, // White with Thennakoon VIP Gold Decal
    accentColor: 0xf39c12,
    roofColor: 0xecf0f1,
    width: 44,
    length: 88,
    badge: 'GROUP TOURS',
    unlockedByDefault: false
  },
  {
    id: 'toyota-prado',
    name: 'Toyota Prado',
    category: 'Executive 4x4 SUV',
    description: 'Heavyweight mountain cruiser built for Kadugannawa hill passes and high power.',
    price: 8000,
    stats: {
      speed: 85,
      handling: 70,
      fuelEfficiency: 55
    },
    textureKey: 'vehicle_prado',
    primaryColor: 0x2c3e50, // Midnight Obsidian
    accentColor: 0xbdc3c7,
    roofColor: 0x1a252f,
    width: 44,
    length: 82,
    badge: 'VIP EXECUTIVE',
    unlockedByDefault: false
  },
  {
    id: 'range-rover',
    name: 'Range Rover',
    category: 'Luxury Flagship SUV',
    description: 'Peak British luxury & blazing speed for the ultimate scenic Sri Lankan road tour.',
    price: 15000,
    stats: {
      speed: 95,
      handling: 75,
      fuelEfficiency: 50
    },
    textureKey: 'vehicle_rangerover',
    primaryColor: 0xe74c3c, // Crimson Red
    accentColor: 0x111111,
    roofColor: 0x000000,
    width: 46,
    length: 86,
    badge: 'ROYAL FLAGSHIP',
    unlockedByDefault: false
  }
];

export const DEFAULT_VEHICLE_ID = 'toyota-aqua';

export function getVehicleById(id: string): VehicleConfig {
  return VEHICLES.find((v) => v.id === id) || VEHICLES[0];
}
