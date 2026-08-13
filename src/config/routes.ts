export interface CheckpointConfig {
  id: string;
  name: string;
  distanceKm: number;
  welcomeMessage: string;
  sceneryTheme: 'coastal_urban' | 'highway_suburb' | 'tropical_plantations' | 'mountain_pass' | 'hill_capital';
  hasFog?: boolean;
  hasRain?: boolean;
}

export interface RouteConfig {
  id: string;
  name: string;
  startLocation: string;
  destination: string;
  virtualDistanceKm: number;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Challenging' | 'Expert';
  unlockRequirement: number; // minimum completed trips or coins
  checkpoints: CheckpointConfig[];
  availableInV1: boolean;
}

export const ROUTES: RouteConfig[] = [
  {
    id: 'colombo-kandy',
    name: 'Colombo → Kandy A1 Highway',
    startLocation: 'Colombo',
    destination: 'Kandy',
    virtualDistanceKm: 120,
    description: 'The classic Sri Lankan royal highway climbing through palm groves, spice plantations, and the dramatic Kadugannawa rock pass.',
    difficulty: 'Medium',
    unlockRequirement: 0,
    availableInV1: true,
    checkpoints: [
      {
        id: 'colombo',
        name: 'Colombo City',
        distanceKm: 0,
        welcomeMessage: 'DEPARTURE: COLOMBO CITY',
        sceneryTheme: 'coastal_urban'
      },
      {
        id: 'kadawatha',
        name: 'Kadawatha Expressway Interchange',
        distanceKm: 20,
        welcomeMessage: 'WELCOME TO KADAWATHA',
        sceneryTheme: 'highway_suburb'
      },
      {
        id: 'kegalle',
        name: 'Kegalle Spice Valley',
        distanceKm: 65,
        welcomeMessage: 'WELCOME TO KEGALLE',
        sceneryTheme: 'tropical_plantations'
      },
      {
        id: 'kadugannawa',
        name: 'Kadugannawa Mountain Pass',
        distanceKm: 95,
        welcomeMessage: 'CLIMBING KADUGANNAWA PASS ⛰️',
        sceneryTheme: 'mountain_pass',
        hasFog: true
      },
      {
        id: 'kandy',
        name: 'Kandy Royal City',
        distanceKm: 120,
        welcomeMessage: 'WELCOME TO KANDY! 🎉',
        sceneryTheme: 'hill_capital'
      }
    ]
  },
  {
    id: 'kandy-nuwaraeliya',
    name: 'Kandy → Nuwara Eliya',
    startLocation: 'Kandy',
    destination: 'Nuwara Eliya',
    virtualDistanceKm: 80,
    description: 'Scenic tea country drive climbing toward Little England through misty valleys.',
    difficulty: 'Challenging',
    unlockRequirement: 1,
    availableInV1: false,
    checkpoints: []
  },
  {
    id: 'nuwaraeliya-ella',
    name: 'Nuwara Eliya → Ella',
    startLocation: 'Nuwara Eliya',
    destination: 'Ella',
    virtualDistanceKm: 60,
    description: 'Winding mountainous roads through water falls and Nine Arches Bridge territory.',
    difficulty: 'Challenging',
    unlockRequirement: 2,
    availableInV1: false,
    checkpoints: []
  },
  {
    id: 'ella-yala',
    name: 'Ella → Yala National Park',
    startLocation: 'Ella',
    destination: 'Yala',
    virtualDistanceKm: 95,
    description: 'From central highlands descending into wild safari sanctuary zones.',
    difficulty: 'Medium',
    unlockRequirement: 3,
    availableInV1: false,
    checkpoints: []
  },
  {
    id: 'mirissa-galle',
    name: 'Mirissa → Galle Fort',
    startLocation: 'Mirissa',
    destination: 'Galle',
    virtualDistanceKm: 40,
    description: 'Breathtaking coastal ocean drive alongside turquoise Indian Ocean waves.',
    difficulty: 'Easy',
    unlockRequirement: 4,
    availableInV1: false,
    checkpoints: []
  }
];

export const DEFAULT_ROUTE = ROUTES[0];
