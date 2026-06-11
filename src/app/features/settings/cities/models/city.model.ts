export interface City {
  id: number;
  name: string;
  code: string;
}

export type CityPayload = Omit<City, 'id'>;
