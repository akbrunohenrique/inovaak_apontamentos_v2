
import { SerigrafiaProductionData } from '../../types';

export const MACHINES = [];

export const PRINT_LOCATIONS = [
  'Frente',
  'Peito',
  'Costa',
  'Costa Superior',
  'Manga',
  'Ombro',
  'Barra Frontal',
  'Barra Traseira',
  'Bolso'
];

export const INITIAL_DATA: SerigrafiaProductionData = {
  operatorName: '',
  team: [],
  opNumber: [], 
  palletGroup: [],
  observations: '',
  layoutNumber: [], 
  printType: 'SILK_NORMAL',
  printLocations: [],
  screensCount: 0,
  layersCount: 0,
  peopleCount: 0,
  palletCapacity: 0
};

export const INITIAL_EXECUTION = {
  startTime: 0,
  isRoundActive: false,
  currentRoundStartTime: 0,
  isPaused: false,
  pauses: [],
  rounds: []
};
