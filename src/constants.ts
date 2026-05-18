import { 
  Shirt, 
  Pocket, 
  Watch, 
  Footprints, 
  UserCircle,
  LucideIcon,
  CloudSun,
  Camera,
  Trash2,
  Plus,
  LogOut,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export const ITEM_ICONS: Record<string, LucideIcon> = {
  'T-Shirt': Shirt,
  'Pantolon': Pocket,
  'Ceket': Shirt, // Simplified icon usage
  'Ayakkabı': Footprints,
  'Aksesuar': Watch,
  'Elbise': UserCircle,
};

export const CLOTHING_COLORS = [
  { name: 'Siyah', value: '#000000' },
  { name: 'Beyaz', value: '#FFFFFF' },
  { name: 'Mavi', value: '#3B82F6' },
  { name: 'Kırmızı', value: '#EF4444' },
  { name: 'Yeşil', value: '#10B981' },
  { name: 'Sarı', value: '#F59E0B' },
  { name: 'Gri', value: '#6B7280' },
  { name: 'Lacivert', value: '#1E3A8A' },
  { name: 'Pembe', value: '#EC4899' },
  { name: 'Bej', value: '#F5F5DC' },
];

export const DEFAULT_ITEMS = [
  { name: 'Beyaz T-Shirt', type: 'T-Shirt', icon_name: 'T-Shirt', color: '#FFFFFF' },
  { name: 'Mavi Kot Pantolon', type: 'Pantolon', icon_name: 'Pantolon', color: '#3B82F6' },
  { name: 'Siyah Ceket', type: 'Ceket', icon_name: 'Ceket', color: '#000000' },
  { name: 'Spor Ayakkabı', type: 'Ayakkabı', icon_name: 'Ayakkabı', color: '#FFFFFF' },
  { name: 'Güneş Gözlüğü', type: 'Aksesuar', icon_name: 'Aksesuar', color: '#000000' },
  { name: 'Siyah Elbise', type: 'Elbise', icon_name: 'Elbise', color: '#000000' },
];
