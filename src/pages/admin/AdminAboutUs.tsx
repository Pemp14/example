import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Save, X, Upload, MoveUp, MoveDown, Link, Image } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';

interface AboutContent {
  id: string;
  title_ro: string;
  title_ru: string;
  title_en: string;
  content_ro: string;
  content_ru: string;
  content_en: string;
  image_url: string | null;
  display_order: number;
}

interface GalleryImage {
  id: string;
  image_url: string;
  caption_ro: string | null;
  caption_ru: string | null;
  caption_en: string | null;
  display_order: number;
}

export function AdminAboutUs() {
  const { t } = useLanguage();
  const [contents, setContents] = useState<AboutContent[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [editingContent, setEditingContent] = useState<AboutContent | null>(null);
  const [isAddingContent, setIsAddingContent] = useState(false);
  const [newContent, setNewContent] = useState<Partial<AboutContent>>({
    title_ro: '',
    title_ru: '',
    title_en: '',
    content_ro: '',
    content_ru: '',
    content_en: '',
    image_url: '',
  });
  const [newImage, setNewImage] = useState({ url: '', caption_ro: '', caption_ru: '', caption_en: '' });

  const [contentImageMode, setContentImageMode] = useState<'url' | 'upload'>('url');
  const [contentImageFile, setContentImageFile] = useState<File | null>(null);
  const [contentUploading, setContentUploading] = useState(false);

  const [galleryImageMode, setGalleryImageMode] = useState<'url' | 'upload'>('url');
  const [galleryImageFile, setGalleryImageFile] = useState<File | null>(null);
  const [galleryUploading, setGalleryUploading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: contentData } = await supabase
      .from('about_us_content')
      .select('*')
      .order('display_order', { ascending: true });

    const { data: imageData } = await supabase
      .from('about_us_gallery')
      .select('*')
      .order('display_order', { ascending: true });

    if (contentData) setContents(contentData);
    if (imageData) setImages(imageData);
  };

  const uploadImage = async (file: File, bucket: string = 'about-us-images'): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        return null;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      return null;
    }
  };

  const handleSaveContent = async () => {
    if (!newContent.title_ro && !newContent.title_ru && !newContent.title_en) {
      alert('Пожалуйста, заполните хотя бы один заголовок');
      return;
    }

    try {
      setContentUploading(true);
      let imageUrl = newContent.image_url || null;

      if (contentImageMode === 'upload' && contentImageFile) {
        const uploadedUrl = await uploadImage(contentImageFile);
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        } else {
          alert('Ошибка при загрузке изображения');
          setContentUploading(false);
          return;
        }
      }

      const maxOrder = contents.length > 0 ? Math.max(...contents.map(c => c.display_order)) : 0;

      // @ts-expect-error - Supabase type inference issue
      await supabase.from('about_us_content').insert([{
        title_ro: newContent.title_ro || '',
        title_ru: newContent.title_ru || '',
        title_en: newContent.title_en || '',
        content_ro: newContent.content_ro || '',
        content_ru: newContent.content_ru || '',
        content_en: newContent.content_en || '',
        image_url: imageUrl,
        display_order: maxOrder + 1,
      }]);

      setIsAddingContent(false);
      setNewContent({ title_ro: '', title_ru: '', title_en: '', content_ro: '', content_ru: '', content_en: '', image_url: '' });
      setContentImageFile(null);
      setContentUploading(false);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Ошибка при сохранении');
      setContentUploading(false);
    }
  };

  const handleUpdateContent = async () => {
    if (!editingContent) return;

    try {
      await supabase
        .from('about_us_content')
        // @ts-expect-error - Supabase type inference issue
        .update({
          title_ro: editingContent.title_ro,
          title_ru: editingContent.title_ru,
          title_en: editingContent.title_en,
          content_ro: editingContent.content_ro,
          content_ru: editingContent.content_ru,
          content_en: editingContent.content_en,
          image_url: editingContent.image_url,
        })
        .eq('id', editingContent.id);

      setEditingContent(null);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Ошибка при обновлении');
    }
  };

  const handleDeleteContent = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот контент?')) return;

    try {
      await supabase.from('about_us_content').delete().eq('id', id);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Ошибка при удалении');
    }
  };

  const handleAddImage = async () => {
    if (galleryImageMode === 'url' && !newImage.url) {
      alert('Пожалуйста, введите URL изображения');
      return;
    }

    if (galleryImageMode === 'upload' && !galleryImageFile) {
      alert('Пожалуйста, выберите файл изображения');
      return;
    }

    try {
      setGalleryUploading(true);
      let imageUrl = newImage.url;

      if (galleryImageMode === 'upload' && galleryImageFile) {
        const uploadedUrl = await uploadImage(galleryImageFile);
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        } else {
          alert('Ошибка при загрузке изображения');
          setGalleryUploading(false);
          return;
        }
      }

      const maxOrder = images.length > 0 ? Math.max(...images.map(i => i.display_order)) : 0;

      // @ts-expect-error - Supabase type inference issue
      await supabase.from('about_us_gallery').insert([{
        image_url: imageUrl,
        caption_ro: newImage.caption_ro || null,
        caption_ru: newImage.caption_ru || null,
        caption_en: newImage.caption_en || null,
        display_order: maxOrder + 1,
      }]);

      setNewImage({ url: '', caption_ro: '', caption_ru: '', caption_en: '' });
      setGalleryImageFile(null);
      setGalleryUploading(false);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Ошибка при добавлении изображения');
      setGalleryUploading(false);
    }
  };

  const handleDeleteImage = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить это изображение?')) return;

    try {
      await supabase.from('about_us_gallery').delete().eq('id', id);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Ошибка при удалении');
    }
  };

  const moveContent = async (id: string, direction: 'up' | 'down') => {
    const index = contents.findIndex(c => c.id === id);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === contents.length - 1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const newContents = [...contents];
    [newContents[index], newContents[newIndex]] = [newContents[newIndex], newContents[index]];

    try {
      await Promise.all(
        newContents.map((content, i) =>
          // @ts-expect-error - Supabase type inference issue
          supabase.from('about_us_content').update({ display_order: i }).eq('id', content.id)
        )
      );
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const moveImage = async (id: string, direction: 'up' | 'down') => {
    const index = images.findIndex(i => i.id === id);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === images.length - 1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const newImages = [...images];
    [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];

    try {
      await Promise.all(
        newImages.map((image, i) =>
          // @ts-expect-error - Supabase type inference issue
          supabase.from('about_us_gallery').update({ display_order: i }).eq('id', image.id)
        )
      );
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t.admin.aboutUs}</h2>
        {!isAddingContent && (
          <button
            onClick={() => setIsAddingContent(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
          >
            <Plus className="w-5 h-5" />
            <span>Добавить контент</span>
          </button>
        )}
      </div>

      {isAddingContent && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Новый контент</h3>
            <button onClick={() => setIsAddingContent(false)} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Заголовок (RO)"
              value={newContent.title_ro}
              onChange={(e) => setNewContent({ ...newContent, title_ro: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input
              type="text"
              placeholder="Заголовок (RU)"
              value={newContent.title_ru}
              onChange={(e) => setNewContent({ ...newContent, title_ru: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input
              type="text"
              placeholder="Заголовок (EN)"
              value={newContent.title_en}
              onChange={(e) => setNewContent({ ...newContent, title_en: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <textarea
              placeholder="Контент (RO)"
              value={newContent.content_ro}
              onChange={(e) => setNewContent({ ...newContent, content_ro: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg h-32"
            />
            <textarea
              placeholder="Контент (RU)"
              value={newContent.content_ru}
              onChange={(e) => setNewContent({ ...newContent, content_ru: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg h-32"
            />
            <textarea
              placeholder="Контент (EN)"
              value={newContent.content_en}
              onChange={(e) => setNewContent({ ...newContent, content_en: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg h-32"
            />

            <div className="border-t pt-4">
              <h4 className="font-semibold mb-3">Изображение (опционально)</h4>
              <div className="flex gap-4 mb-4">
                <button
                  onClick={() => setContentImageMode('url')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                    contentImageMode === 'url'
                      ? 'border-amber-600 bg-amber-50 text-amber-700'
                      : 'border-gray-300 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  <Link className="w-5 h-5" />
                  <span>URL ссылка</span>
                </button>
                <button
                  onClick={() => setContentImageMode('upload')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                    contentImageMode === 'upload'
                      ? 'border-amber-600 bg-amber-50 text-amber-700'
                      : 'border-gray-300 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  <Upload className="w-5 h-5" />
                  <span>Загрузить файл</span>
                </button>
              </div>

              {contentImageMode === 'url' ? (
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={newContent.image_url || ''}
                  onChange={(e) => setNewContent({ ...newContent, image_url: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              ) : (
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setContentImageFile(e.target.files?.[0] || null)}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                  {contentImageFile && (
                    <p className="text-sm text-gray-600">
                      Выбран файл: {contentImageFile.name}
                    </p>
                  )}
                </div>
              )}

              {(newContent.image_url || contentImageFile) && (
                <div className="mt-4">
                  {newContent.image_url && contentImageMode === 'url' && (
                    <img
                      src={newContent.image_url}
                      alt="Preview"
                      className="w-full max-w-md h-48 object-cover rounded-lg"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  {contentImageFile && contentImageMode === 'upload' && (
                    <img
                      src={URL.createObjectURL(contentImageFile)}
                      alt="Preview"
                      className="w-full max-w-md h-48 object-cover rounded-lg"
                    />
                  )}
                </div>
              )}
            </div>

            <button
              onClick={handleSaveContent}
              disabled={contentUploading}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              <span>{contentUploading ? 'Загрузка...' : 'Сохранить'}</span>
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-xl font-bold">Текстовый контент</h3>
        {contents.map((content) => (
          <div key={content.id} className="bg-white p-6 rounded-lg shadow-md">
            {editingContent?.id === content.id ? (
              <div className="space-y-4">
                <input
                  type="text"
                  value={editingContent.title_ro}
                  onChange={(e) => setEditingContent({ ...editingContent, title_ro: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="Заголовок (RO)"
                />
                <input
                  type="text"
                  value={editingContent.title_ru}
                  onChange={(e) => setEditingContent({ ...editingContent, title_ru: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="Заголовок (RU)"
                />
                <input
                  type="text"
                  value={editingContent.title_en}
                  onChange={(e) => setEditingContent({ ...editingContent, title_en: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="Заголовок (EN)"
                />
                <textarea
                  value={editingContent.content_ro}
                  onChange={(e) => setEditingContent({ ...editingContent, content_ro: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg h-32"
                  placeholder="Контент (RO)"
                />
                <textarea
                  value={editingContent.content_ru}
                  onChange={(e) => setEditingContent({ ...editingContent, content_ru: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg h-32"
                  placeholder="Контент (RU)"
                />
                <textarea
                  value={editingContent.content_en}
                  onChange={(e) => setEditingContent({ ...editingContent, content_en: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg h-32"
                  placeholder="Контент (EN)"
                />
                <input
                  type="text"
                  value={editingContent.image_url || ''}
                  onChange={(e) => setEditingContent({ ...editingContent, image_url: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="URL изображения (опционально)"
                />
                <div className="flex space-x-2">
                  <button
                    onClick={handleUpdateContent}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <Save className="w-5 h-5" />
                    <span>Сохранить</span>
                  </button>
                  <button
                    onClick={() => setEditingContent(null)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="font-bold text-lg">{content.title_ro || content.title_ru || content.title_en}</h4>
                    <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                      {content.content_ro || content.content_ru || content.content_en}
                    </p>
                    {content.image_url && (
                      <div className="mt-3">
                        <img
                          src={content.image_url}
                          alt=""
                          className="w-32 h-32 object-cover rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => moveContent(content.id, 'up')}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                      title="Переместить вверх"
                    >
                      <MoveUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveContent(content.id, 'down')}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                      title="Переместить вниз"
                    >
                      <MoveDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingContent(content)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteContent(content.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-bold">Галерея изображений</h3>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h4 className="font-semibold mb-4">Добавить новое изображение</h4>
          <div className="space-y-4">
            <div className="flex gap-4 mb-4">
              <button
                onClick={() => setGalleryImageMode('url')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                  galleryImageMode === 'url'
                    ? 'border-amber-600 bg-amber-50 text-amber-700'
                    : 'border-gray-300 text-gray-600 hover:border-gray-400'
                }`}
              >
                <Link className="w-5 h-5" />
                <span>URL ссылка</span>
              </button>
              <button
                onClick={() => setGalleryImageMode('upload')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                  galleryImageMode === 'upload'
                    ? 'border-amber-600 bg-amber-50 text-amber-700'
                    : 'border-gray-300 text-gray-600 hover:border-gray-400'
                }`}
              >
                <Upload className="w-5 h-5" />
                <span>Загрузить файл</span>
              </button>
            </div>

            {galleryImageMode === 'url' ? (
              <input
                type="text"
                placeholder="https://example.com/image.jpg"
                value={newImage.url}
                onChange={(e) => setNewImage({ ...newImage, url: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            ) : (
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setGalleryImageFile(e.target.files?.[0] || null)}
                  className="w-full px-4 py-2 border rounded-lg"
                />
                {galleryImageFile && (
                  <p className="text-sm text-gray-600">
                    Выбран файл: {galleryImageFile.name}
                  </p>
                )}
              </div>
            )}

            {(newImage.url || galleryImageFile) && (
              <div className="mt-4">
                {newImage.url && galleryImageMode === 'url' && (
                  <img
                    src={newImage.url}
                    alt="Preview"
                    className="w-full max-w-md h-48 object-cover rounded-lg"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                {galleryImageFile && galleryImageMode === 'upload' && (
                  <img
                    src={URL.createObjectURL(galleryImageFile)}
                    alt="Preview"
                    className="w-full max-w-md h-48 object-cover rounded-lg"
                  />
                )}
              </div>
            )}

            <input
              type="text"
              placeholder="Подпись (RO)"
              value={newImage.caption_ro}
              onChange={(e) => setNewImage({ ...newImage, caption_ro: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input
              type="text"
              placeholder="Подпись (RU)"
              value={newImage.caption_ru}
              onChange={(e) => setNewImage({ ...newImage, caption_ru: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input
              type="text"
              placeholder="Подпись (EN)"
              value={newImage.caption_en}
              onChange={(e) => setNewImage({ ...newImage, caption_en: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <button
              onClick={handleAddImage}
              disabled={galleryUploading}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Image className="w-5 h-5" />
              <span>{galleryUploading ? 'Загрузка...' : 'Добавить изображение'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((image) => (
            <div key={image.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <img src={image.image_url} alt="" className="w-full h-48 object-cover" />
              <div className="p-4">
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                  {image.caption_ro || image.caption_ru || image.caption_en || 'Без подписи'}
                </p>
                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => moveImage(image.id, 'up')}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                      title="Переместить влево"
                    >
                      <MoveUp className="w-4 h-4 rotate-[-90deg]" />
                    </button>
                    <button
                      onClick={() => moveImage(image.id, 'down')}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                      title="Переместить вправо"
                    >
                      <MoveDown className="w-4 h-4 rotate-[-90deg]" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleDeleteImage(image.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
