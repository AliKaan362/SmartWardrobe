export type ItemType = 'T-Shirt' | 'Pantolon' | 'Ceket' | 'Ayakkabı' | 'Aksesuar' | 'Elbise';

export interface WardrobeItem {
  id: string;
  user_id: string;
  name: string;
  type: ItemType;
  image_url?: string;
  icon_name: string;
  color?: string;
  created_at: string;
}

export interface WeatherData {
  name: string;
  main: {
    temp: number;
    feels_like: number;
  };
  weather: {
    description: string;
    icon: string;
  }[];
}
