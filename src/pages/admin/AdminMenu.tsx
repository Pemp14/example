import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit, Trash2, X, Upload, Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface Category {
  id: string;
  name_ro: string;
  name_ru: string;
  name_en: string;
  sort_order: number;
}

interface Dish {
  id: string;
  category_id: string;
  name_ro: string;
  name_ru: string;
  name_en: string;
  description_ro: string;
  description_ru: string;
  description_en: string;
  image_url: string | null;
  price: number;
  discount_percent: number;
  is_active: boolean;
  is_new: boolean;
  sort_order: number;
}

export function AdminMenu() {
  const { t, language } = useLanguage();
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'category'>('category');

  const [formData, setFormData] = useState({
    category_id: '',
    name_ro: '',
    name_ru: '',
    name_en: '',
    description_ro: '',
    description_ru: '',
    description_en: '',
    price: '',
    discount_percent: '0',
    is_active: true,
    is_new: false,
    sort_order: '0',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dishesRes, categoriesRes] = await Promise.all([
        supabase.from('dishes').select('*').order('category_id').order('sort_order'),
        supabase.from('dish_categories').select('*').order('sort_order'),
      ]);

      if (dishesRes.data) setDishes(dishesRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('dish-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('dish-images')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert(t.admin.errorUploading);
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let imageUrl = editingDish?.image_url || null;

    if (imageFile) {
      const uploadedUrl = await uploadImage(imageFile);
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      }
    }

    const dishData = {
      category_id: formData.category_id,
      name_ro: formData.name_ro,
      name_ru: formData.name_ru,
      name_en: formData.name_en,
      description_ro: formData.description_ro,
      description_ru: formData.description_ru,
      description_en: formData.description_en,
      image_url: imageUrl,
      price: parseFloat(formData.price),
      discount_percent: parseInt(formData.discount_percent),
      is_active: formData.is_active,
      is_new: formData.is_new,
      sort_order: parseInt(formData.sort_order),
    };

    try {
      if (editingDish) {
        const { error } = await supabase
          .from('dishes')
          // @ts-expect-error - Supabase type inference issue
          .update(dishData)
          .eq('id', editingDish.id);
        if (error) throw error;
        alert(t.admin.dishUpdated);
      } else {
        const { error } = await supabase.from('dishes')
          // @ts-expect-error - Supabase type inference issue
          .insert([dishData]);
        if (error) throw error;
        alert(t.admin.dishAdded);
      }

      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving dish:', error);
      alert(t.admin.errorSaving);
    }
  };

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    setFormData({
      category_id: dish.category_id,
      name_ro: dish.name_ro,
      name_ru: dish.name_ru,
      name_en: dish.name_en,
      description_ro: dish.description_ro,
      description_ru: dish.description_ru,
      description_en: dish.description_en,
      price: dish.price.toString(),
      discount_percent: dish.discount_percent.toString(),
      is_active: dish.is_active,
      is_new: dish.is_new,
      sort_order: dish.sort_order.toString(),
    });
    setImagePreview(dish.image_url || '');
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t.admin.confirmDelete)) return;

    try {
      const { error } = await supabase.from('dishes').delete().eq('id', id);
      if (error) throw error;
      alert(t.admin.dishDeleted);
      fetchData();
    } catch (error) {
      console.error('Error deleting dish:', error);
      alert(t.admin.errorDeleting);
    }
  };

  const toggleActive = async (dish: Dish) => {
    try {
      const { error } = await supabase
        .from('dishes')
        // @ts-expect-error - Supabase type inference issue
        .update({ is_active: !dish.is_active })
        .eq('id', dish.id);
      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error toggling active:', error);
    }
  };

  const toggleNew = async (dish: Dish) => {
    try {
      const { error } = await supabase
        .from('dishes')
        // @ts-expect-error - Supabase type inference issue
        .update({ is_new: !dish.is_new })
        .eq('id', dish.id);
      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error toggling new:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      category_id: '',
      name_ro: '',
      name_ru: '',
      name_en: '',
      description_ro: '',
      description_ru: '',
      description_en: '',
      price: '',
      discount_percent: '0',
      is_active: true,
      is_new: false,
      sort_order: '0',
    });
    setImageFile(null);
    setImagePreview('');
    setEditingDish(null);
    setShowForm(false);
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    if (!category) return t.admin.noCategory;
    return language === 'ro' ? category.name_ro : language === 'en' ? category.name_en : category.name_ru;
  };

  const filteredDishes = dishes.filter((dish) => {
    if (filterCategory === 'all') return true;
    return dish.category_id === filterCategory;
  });

  const getDishName = (dish: Dish) => {
    return language === 'ro' ? dish.name_ro : language === 'en' ? dish.name_en : dish.name_ru;
  };

  const sortedDishes = [...filteredDishes].sort((a, b) => {
    if (sortBy === 'name') return getDishName(a).localeCompare(getDishName(b));
    if (sortBy === 'price') return a.price - b.price;
    if (sortBy === 'category') {
      const catA = getCategoryName(a.category_id);
      const catB = getCategoryName(b.category_id);
      return catA.localeCompare(catB);
    }
    return 0;
  });

  if (loading) {
    return <div className="p-8">{t.common.loading}</div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">{t.admin.menuManagement}</h1>
        <button
          onClick={() => setShowForm(true)}
          className="w-full sm:w-auto bg-amber-600 text-white px-4 sm:px-6 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-amber-700"
        >
          <Plus size={20} />
          <span className="sm:inline">{t.admin.addDish}</span>
        </button>
      </div>

      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">{t.admin.filterCategory}:</label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="all">{t.admin.allCategories}</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {language === 'ro' ? cat.name_ro : language === 'en' ? cat.name_en : cat.name_ru}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">{t.admin.sortByLabel}:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'price' | 'category')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="category">{t.admin.sortByCategory}</option>
            <option value="name">{t.admin.sortByName}</option>
            <option value="price">{t.admin.sortByPrice}</option>
          </select>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-4xl w-full my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-2xl font-bold">
                {editingDish ? t.admin.editDish : t.admin.addDish}
              </h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">{t.admin.category} *</label>
                <select
                  required
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">{t.admin.selectCategory}</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {language === 'ro' ? cat.name_ro : language === 'en' ? cat.name_en : cat.name_ru}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.nameRO} *</label>
                  <input
                    type="text"
                    required
                    value={formData.name_ro}
                    onChange={(e) => setFormData({ ...formData, name_ro: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.nameRU} *</label>
                  <input
                    type="text"
                    required
                    value={formData.name_ru}
                    onChange={(e) => setFormData({ ...formData, name_ru: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.nameEN} *</label>
                  <input
                    type="text"
                    required
                    value={formData.name_en}
                    onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.descriptionRO}</label>
                  <textarea
                    value={formData.description_ro}
                    onChange={(e) => setFormData({ ...formData, description_ro: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.descriptionRU}</label>
                  <textarea
                    value={formData.description_ru}
                    onChange={(e) => setFormData({ ...formData, description_ru: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.descriptionEN}</label>
                  <textarea
                    value={formData.description_en}
                    onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">{t.admin.photo}</label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200">
                    <Upload size={20} />
                    <span>{t.admin.uploadPhoto}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.price} (MDL) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.discount} (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.discount_percent}
                    onChange={(e) => setFormData({ ...formData, discount_percent: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.sortOrder}</label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t.admin.status}</label>
                  <label className="flex items-center gap-2 mt-2">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span>{t.admin.active}</span>
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">NEW</label>
                  <label className="flex items-center gap-2 mt-2">
                    <input
                      type="checkbox"
                      checked={formData.is_new}
                      onChange={(e) => setFormData({ ...formData, is_new: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span className="text-green-600 font-semibold">NEW</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 disabled:opacity-50"
                >
                  {uploading ? t.admin.uploading : editingDish ? t.admin.saveChanges : t.admin.addDish}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  {t.admin.cancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.photo}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.nameRO.split(' ')[0]}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.category}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.price}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.discount}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.status}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">NEW</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedDishes.map((dish) => (
              <tr key={dish.id} className={!dish.is_active ? 'opacity-50' : ''}>
                <td className="px-6 py-4">
                  {dish.image_url ? (
                    <img
                      src={dish.image_url}
                      alt={dish.name_ru}
                      className="w-16 h-16 object-cover rounded"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-gray-400 text-xs text-center">
                      {t.admin.noPhoto}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium">{getDishName(dish)}</div>
                  <div className="text-sm text-gray-500">{language === 'ro' ? dish.name_en : dish.name_ro}</div>
                </td>
                <td className="px-6 py-4">{getCategoryName(dish.category_id)}</td>
                <td className="px-6 py-4">{dish.price} MDL</td>
                <td className="px-6 py-4">
                  {dish.discount_percent > 0 && (
                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm font-semibold">
                      -{dish.discount_percent}%
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleActive(dish)}
                    className="flex items-center gap-1 text-sm"
                  >
                    {dish.is_active ? (
                      <>
                        <Eye size={16} className="text-green-600" />
                        <span className="text-green-600">{t.admin.visible}</span>
                      </>
                    ) : (
                      <>
                        <EyeOff size={16} className="text-gray-400" />
                        <span className="text-gray-400">{t.admin.hidden}</span>
                      </>
                    )}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleNew(dish)}
                    className="flex items-center gap-1 text-sm"
                  >
                    {dish.is_new ? (
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                        NEW
                      </span>
                    ) : (
                      <span className="text-gray-400 text-xs">-</span>
                    )}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(dish)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(dish.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {sortedDishes.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            {t.admin.noDishes}
          </div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-4">
        {sortedDishes.map((dish) => (
          <div key={dish.id} className={`bg-white rounded-xl shadow p-4 ${!dish.is_active ? 'opacity-60' : ''}`}>
            <div className="flex gap-4">
              {dish.image_url ? (
                <img
                  src={dish.image_url}
                  alt={getDishName(dish)}
                  className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                />
              ) : (
                <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400 text-xs text-center flex-shrink-0">
                  {t.admin.noPhoto}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900 text-sm">{getDishName(dish)}</h3>
                  {dish.is_new && (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold flex-shrink-0">
                      NEW
                    </span>
                  )}
                </div>

                <div className="text-xs text-gray-600 mb-2">{getCategoryName(dish.category_id)}</div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-gray-900">{dish.price} MDL</span>
                  {dish.discount_percent > 0 && (
                    <span className="bg-red-100 text-red-800 px-2 py-0.5 rounded text-xs font-semibold">
                      -{dish.discount_percent}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200">
              <button
                onClick={() => toggleActive(dish)}
                className="flex items-center gap-1 text-xs flex-1 justify-center py-2 rounded-lg border border-gray-200"
              >
                {dish.is_active ? (
                  <>
                    <Eye size={14} className="text-green-600" />
                    <span className="text-green-600">{t.admin.visible}</span>
                  </>
                ) : (
                  <>
                    <EyeOff size={14} className="text-gray-400" />
                    <span className="text-gray-400">{t.admin.hidden}</span>
                  </>
                )}
              </button>

              <button
                onClick={() => toggleNew(dish)}
                className="flex items-center gap-1 text-xs flex-1 justify-center py-2 rounded-lg border border-gray-200"
              >
                {dish.is_new ? (
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">
                    NEW
                  </span>
                ) : (
                  <span className="text-gray-400 text-xs">NEW</span>
                )}
              </button>

              <button
                onClick={() => handleEdit(dish)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
              >
                <Edit size={16} />
              </button>

              <button
                onClick={() => handleDelete(dish.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}

        {sortedDishes.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            {t.admin.noDishes}
          </div>
        )}
      </div>
    </div>
  );
}
