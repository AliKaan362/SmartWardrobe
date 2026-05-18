import { useState, useEffect, ChangeEvent } from 'react';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  ShoppingBag, 
  X,
  PlusCircle,
  Camera,
  Layers,
  CheckCircle2,
  RefreshCw,
  Shirt
} from 'lucide-react';
import { WardrobeItem, ItemType } from '../types';
import { ITEM_ICONS, DEFAULT_ITEMS, CLOTHING_COLORS } from '../constants';
import axios from 'axios';

export default function Wardrobe() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<WardrobeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [recommending, setRecommending] = useState(false);
  
  // Create New Item State
  const [newItem, setNewItem] = useState<{name: string, type: ItemType, color: string, image_url: string}>({
    name: '',
    type: 'T-Shirt',
    color: '#000000',
    image_url: ''
  });

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItem({ ...newItem, image_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.from('wardrobe_items').select('*').order('created_at', { ascending: false });
      
      if (error) {
        console.warn('Supabase fetch failed, using local dummy data for preview.');
        // Fallback for preview if table doesn't exist yet
        setItems(DEFAULT_ITEMS.map((item, idx) => ({
          ...item,
          id: String(idx),
          user_id: user.id,
          created_at: new Date().toISOString()
        })) as WardrobeItem[]);
      } else {
        setItems(data || []);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const addItem = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const itemToAdd = {
      user_id: user.id,
      name: newItem.name || `${newItem.color} ${newItem.type}`,
      type: newItem.type,
      icon_name: newItem.type,
      color: newItem.color,
      image_url: newItem.image_url,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('wardrobe_items').insert([itemToAdd]).select();
    
    if (error) {
       // Mock for preview
       setItems([{ ...itemToAdd, id: Math.random().toString() } as WardrobeItem, ...items]);
    } else if (data) {
      setItems([data[0], ...items]);
    }
    
    setShowAddModal(false);
    setNewItem({ name: '', type: 'T-Shirt', color: '#000000', image_url: '' });
  };

  const removeItem = async (id: string) => {
    await supabase.from('wardrobe_items').delete().eq('id', id);
    setItems(items.filter(i => i.id !== id));
    setSelectedItems(selectedItems.filter(i => i.id !== id));
  };

  const toggleSelection = (item: WardrobeItem) => {
    if (selectedItems.find(i => i.id === item.id)) {
      setSelectedItems(selectedItems.filter(i => i.id !== item.id));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const getRecommendation = async () => {
    if (selectedItems.length === 0) return;
    setRecommending(true);
    setRecommendation(null);
    try {
      const city = localStorage.getItem('preferred_city') || 'Istanbul';
      const weatherRes = await axios.get(`/api/weather?city=${city}`);
      
      const response = await axios.post('/api/recommend', {
        items: selectedItems,
        weather: weatherRes.data
      });
      setRecommendation(response.data.recommendation);
    } catch (err) {
      console.error('AI error:', err);
      setRecommendation('AI önerisi alınırken bir sorun oluştu. Lütfen tekrar deneyin.');
    } finally {
      setRecommending(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden h-[calc(100vh-64px-32px)]">
      
      {/* Wardrobe Grid Area */}
      <div className="flex-1 p-4 md:p-6 flex flex-col gap-6 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {['Tümü', 'Üst Giyim', 'Alt Giyim', 'Ayakkabı', 'Aksesuar'].map((cat) => (
              <button 
                key={cat}
                className={`grow-0 shrink-0 px-6 py-2.5 rounded-full font-medium transition-all ${
                  cat === 'Tümü' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 text-white px-6 py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-indigo-100 shadow-xl shrink-0"
          >
            <Plus className="w-5 h-5" />
            <span>Yeni Ekle</span>
          </button>
        </div>

        {loading ? (
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
            {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="bg-slate-200 aspect-square rounded-2xl" />)}
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-10">
            {items.map((item) => {
              const Icon = ITEM_ICONS[item.icon_name] || Shirt;
              const isSelected = selectedItems.find(i => i.id === item.id);
              
              return (
                <motion.div
                  layout
                  key={item.id}
                  onClick={() => toggleSelection(item)}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`bg-white p-4 rounded-2xl border shadow-sm flex flex-col items-center gap-3 group cursor-pointer transition-all ${
                    isSelected 
                      ? 'border-indigo-400 ring-2 ring-indigo-100' 
                      : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <div className={`w-full aspect-square rounded-xl flex items-center justify-center transition-colors relative overflow-hidden ${
                    isSelected ? 'bg-indigo-50' : 'bg-slate-50 group-hover:bg-indigo-50'
                  }`}>
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Icon className={`w-10 h-10 ${isSelected ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}`} />
                    )}
                    {item.color && (
                      <div 
                        className="absolute bottom-2 right-2 w-4 h-4 rounded-full border-2 border-white shadow-sm" 
                        style={{ backgroundColor: item.color }} 
                      />
                    )}
                  </div>
                  <div className="text-center w-full">
                    <p className="text-sm font-bold text-slate-700 truncate">{item.name}</p>
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-black leading-none mt-1">{item.type}</p>
                  </div>

                  <button 
                    onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-50 text-slate-300 hover:bg-red-50 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Daily Combo Sidebar */}
      <div className="w-full md:w-80 lg:w-96 bg-white border-l border-slate-200 flex flex-col overflow-hidden shadow-2xl relative z-10">
        <div className="p-6 border-b border-slate-100 shrink-0">
          <h2 className="text-lg font-bold text-slate-800 mb-1">Günün Kombini</h2>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black">SEÇİLEN ÜRÜNLER</p>
        </div>

        {/* Gemini Recommendation Area - Sticky at top of sidebar content */}
        <div className="shrink-0 overflow-y-auto max-h-[50%] border-b border-slate-100 scrollbar-hide">
          <AnimatePresence>
            {recommendation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-indigo-600 text-white p-6 relative"
              >
                <Sparkles className="absolute -right-6 -bottom-6 w-32 h-32 text-white/5 pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-5 bg-amber-400 rounded-full" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] leading-none">Gemini Stili</span>
                    </div>
                    <button 
                      onClick={() => setRecommendation(null)} 
                      className="text-white/40 hover:text-white transition-colors p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[13px] font-medium leading-relaxed">
                    {recommendation}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {selectedItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8 bg-indigo-50/20 rounded-2xl border border-dashed border-indigo-100 italic">
              <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center mb-3">
                <ShoppingBag className="w-5 h-5 text-indigo-400" />
              </div>
              <p className="text-sm font-medium text-slate-400">Henüz ürün seçilmedi.</p>
              <p className="text-[10px] text-slate-300 mt-1 uppercase tracking-widest">Başlamak için gardıroba göz at</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-[10px] text-slate-300 uppercase tracking-widest font-black mb-1 ml-1">Listedeki Parçalar</p>
              <AnimatePresence>
                {selectedItems.map(item => {
                  const Icon = ITEM_ICONS[item.icon_name] || Shirt;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl relative group border border-transparent hover:border-indigo-100 transition-all shadow-sm"
                    >
                      <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm relative overflow-hidden">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <Icon className="w-6 h-6 text-slate-700" />
                        )}
                        {item.color && <div className="absolute bottom-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-bold text-slate-700 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none mt-1">{item.type}</p>
                      </div>
                      <button onClick={() => toggleSelection(item)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-200 shrink-0">
          <button 
            onClick={getRecommendation}
            disabled={recommending || selectedItems.length === 0}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
          >
            {recommending ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            <span className="tracking-tight">Kombin Öner</span>
          </button>
          
          {selectedItems.length > 0 && (
             <button 
              onClick={() => setSelectedItems([])}
              className="w-full mt-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-red-500 transition-colors"
            >
              SEÇİMİ TEMİZLE
            </button>
          )}
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8 relative z-10 border border-slate-200"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                   <h3 className="text-2xl font-bold text-slate-800 tracking-tight">Ekle</h3>
                   <p className="text-sm text-slate-400 font-medium">Yeni parçanı sisteme kaydet.</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">ÜRÜN ADI</label>
                    <input
                      type="text"
                      placeholder="Örn: Mavi Gömlek"
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500 transition-all font-bold"
                      value={newItem.name}
                      onChange={e => setNewItem({...newItem, name: e.target.value})}
                    />
                  </div>
                  <div className="shrink-0">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">FOTOĞRAF</label>
                    <label className="cursor-pointer w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center hover:bg-slate-200 transition-all overflow-hidden border-2 border-dashed border-slate-300">
                      {newItem.image_url ? (
                        <img src={newItem.image_url} alt="preview" className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-6 h-6 text-slate-400" />
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                    </label>
                  </div>
                </div>

                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">RENK SEÇİMİ</label>
                   <div className="flex flex-wrap gap-2">
                      {CLOTHING_COLORS.map(c => (
                        <button
                          key={c.value}
                          onClick={() => setNewItem({...newItem, color: c.value})}
                          className={`w-8 h-8 rounded-full border-2 transition-all ${
                            newItem.color === c.value ? 'border-indigo-600 ring-2 ring-indigo-100 scale-110' : 'border-transparent hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.value }}
                          title={c.name}
                        />
                      ))}
                   </div>
                </div>

                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">KATEGORİ</label>
                   <div className="grid grid-cols-3 gap-2">
                      {(['T-Shirt', 'Pantolon', 'Ceket', 'Ayakkabı', 'Aksesuar', 'Elbise'] as ItemType[]).map(type => {
                        const Icon = ITEM_ICONS[type] || Shirt;
                        const isSelected = newItem.type === type;
                        return (
                          <button
                            key={type}
                            onClick={() => setNewItem({...newItem, type})}
                            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                              isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-400 hover:border-indigo-300'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                            <span className="text-[10px] font-bold uppercase tracking-tighter truncate w-full text-center">{type}</span>
                          </button>
                        );
                      })}
                   </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={addItem}
                    className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-bold tracking-tight hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
                  >
                    <PlusCircle className="w-5 h-5" />
                    KAYDET
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
