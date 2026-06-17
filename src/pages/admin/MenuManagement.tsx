import { useState, useEffect } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Save,
  Tag,
  FolderPlus,
  GripVertical,
  Image,
  ToggleLeft,
  ToggleRight,
  ChefHat,
  CircleDot,
  CirclePlus,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, TextArea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { useAdminStore } from '../../store/adminStore';
import { formatCurrency, generateId } from '../../utils/format';
import { cn } from '../../lib/utils';
import type { Dish, Category, DishSpec } from '../../types';

interface DishFormData {
  name: string;
  description: string;
  price: number;
  categoryId: string;
  isAvailable: boolean;
  image: string;
  specs: DishSpec[];
  sortOrder: number;
}

interface CategoryFormData {
  name: string;
  description: string;
  sortOrder: number;
}

const defaultDishForm: DishFormData = {
  name: '',
  description: '',
  price: 0,
  categoryId: '',
  isAvailable: true,
  image: '',
  specs: [],
  sortOrder: 0,
};

const defaultCategoryForm: CategoryFormData = {
  name: '',
  description: '',
  sortOrder: 0,
};

const SpecEditor = ({
  specs,
  onChange,
}: {
  specs: DishSpec[];
  onChange: (specs: DishSpec[]) => void;
}) => {
  const addSpec = () => {
    onChange([
      ...specs,
      { id: `spec-${generateId()}`, name: '', type: 'single', required: false, options: [] },
    ]);
  };

  const updateSpec = (index: number, updates: Partial<DishSpec>) => {
    const newSpecs = [...specs];
    newSpecs[index] = { ...newSpecs[index], ...updates };
    onChange(newSpecs);
  };

  const removeSpec = (index: number) => {
    onChange(specs.filter((_, i) => i !== index));
  };

  const addOption = (specIndex: number) => {
    const newSpecs = [...specs];
    newSpecs[specIndex].options.push({
      id: `opt-${generateId()}`,
      name: '',
      priceChange: 0,
    });
    onChange(newSpecs);
  };

  const updateOption = (specIndex: number, optIndex: number, updates: Partial<DishSpec['options'][0]>) => {
    const newSpecs = [...specs];
    newSpecs[specIndex].options[optIndex] = {
      ...newSpecs[specIndex].options[optIndex],
      ...updates,
    };
    onChange(newSpecs);
  };

  const removeOption = (specIndex: number, optIndex: number) => {
    const newSpecs = [...specs];
    newSpecs[specIndex].options = newSpecs[specIndex].options.filter((_, i) => i !== optIndex);
    onChange(newSpecs);
  };

  return (
    <div className="space-y-4">
      {specs.map((spec, specIndex) => (
        <Card key={spec.id} className="border-dashed">
          <CardContent className="pt-4">
            <div className="flex items-start gap-4">
              <div className="mt-2 text-gray-400 cursor-move">
                <GripVertical size={18} />
              </div>
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="规格名称"
                    value={spec.name}
                    onChange={(e) => updateSpec(specIndex, { name: e.target.value })}
                    placeholder="如：辣度、份量"
                  />
                  <Select
                    label="选择类型"
                    value={spec.type}
                    onChange={(e) => updateSpec(specIndex, { type: e.target.value as 'single' | 'multiple' })}
                  >
                    <option value="single">单选</option>
                    <option value="multiple">多选</option>
                  </Select>
                  <div className="flex items-end gap-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      {spec.required ? (
                        <ToggleRight
                          size={24}
                          className="text-primary-600"
                          onClick={() => updateSpec(specIndex, { required: false })}
                        />
                      ) : (
                        <ToggleLeft
                          size={24}
                          className="text-gray-400"
                          onClick={() => updateSpec(specIndex, { required: true })}
                        />
                      )}
                      <span className="text-sm text-gray-600">必选</span>
                    </label>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-600 ml-auto"
                      onClick={() => removeSpec(specIndex)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    选项列表
                  </label>
                  <div className="space-y-2">
                    {spec.options.map((option, optIndex) => (
                      <div key={option.id} className="flex items-center gap-3">
                        <Input
                          placeholder="选项名称"
                          value={option.name}
                          onChange={(e) => updateOption(specIndex, optIndex, { name: e.target.value })}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          placeholder="加价"
                          value={option.priceChange || ''}
                          onChange={(e) => updateOption(specIndex, optIndex, { priceChange: parseFloat(e.target.value) || 0 })}
                          className="w-24"
                          prefix="¥"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600"
                          onClick={() => removeOption(specIndex, optIndex)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addOption(specIndex)}
                      className="w-full"
                    >
                      <CirclePlus size={14} className="mr-2" />
                      添加选项
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      <Button variant="outline" block onClick={addSpec}>
        <CirclePlus size={16} className="mr-2" />
        添加规格（如辣度、加料）
      </Button>
    </div>
  );
};

export const MenuManagement = () => {
  const { categories, dishes, loadCategories, loadDishes, createCategory, updateCategory, deleteCategory, createDish, updateDish, deleteDish } = useAdminStore();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [showDishModal, setShowDishModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [dishForm, setDishForm] = useState<DishFormData>(defaultDishForm);
  const [categoryForm, setCategoryForm] = useState<CategoryFormData>(defaultCategoryForm);

  useEffect(() => {
    loadCategories();
    loadDishes();
  }, []);

  useEffect(() => {
    if (categories.length > 0 && !dishForm.categoryId) {
      setDishForm(prev => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [categories, dishForm.categoryId]);

  const filteredDishes = selectedCategoryId === 'all'
    ? dishes
    : dishes.filter(d => d.categoryId === selectedCategoryId);

  const handleAddDish = () => {
    setEditingDish(null);
    setDishForm({ ...defaultDishForm, categoryId: categories[0]?.id || '' });
    setShowDishModal(true);
  };

  const handleEditDish = (dish: Dish) => {
    setEditingDish(dish);
    setDishForm({
      name: dish.name,
      description: dish.description,
      price: dish.price,
      categoryId: dish.categoryId,
      isAvailable: dish.isAvailable,
      image: dish.image,
      specs: [...dish.specs],
      sortOrder: dish.sortOrder,
    });
    setShowDishModal(true);
  };

  const handleSaveDish = () => {
    if (!dishForm.name || !dishForm.categoryId) {
      alert('请填写菜品名称和分类');
      return;
    }

    if (editingDish) {
      updateDish(editingDish.id, dishForm);
    } else {
      const newDish: Dish = {
        id: `dish-${generateId()}`,
        ...dishForm,
        sortOrder: dishes.filter(d => d.categoryId === dishForm.categoryId).length,
        createdAt: new Date().toISOString(),
      };
      createDish(newDish);
    }
    setShowDishModal(false);
  };

  const handleDeleteDish = (id: string) => {
    if (confirm('确定要删除这个菜品吗？')) {
      deleteDish(id);
    }
  };

  const handleToggleDishAvailable = (dish: Dish) => {
    updateDish(dish.id, { isAvailable: !dish.isAvailable });
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setCategoryForm({ ...defaultCategoryForm, sortOrder: categories.length });
    setShowCategoryModal(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      description: category.description,
      sortOrder: category.sortOrder,
    });
    setShowCategoryModal(true);
  };

  const handleSaveCategory = () => {
    if (!categoryForm.name) {
      alert('请填写分类名称');
      return;
    }

    if (editingCategory) {
      updateCategory(editingCategory.id, categoryForm);
    } else {
      const newCategory: Category = {
        id: `category-${generateId()}`,
        ...categoryForm,
        createdAt: new Date().toISOString(),
      };
      createCategory(newCategory);
    }
    setShowCategoryModal(false);
  };

  const handleDeleteCategory = (id: string) => {
    const categoryDishes = dishes.filter(d => d.categoryId === id);
    if (categoryDishes.length > 0) {
      alert('该分类下还有菜品，无法删除');
      return;
    }
    if (confirm('确定要删除这个分类吗？')) {
      deleteCategory(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-gray-900">菜单管理</h1>
          <p className="text-sm text-gray-500 mt-1">管理菜品分类、信息和规格</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleAddCategory}>
            <FolderPlus size={16} className="mr-2" />
            添加分类
          </Button>
          <Button onClick={handleAddDish}>
            <Plus size={16} className="mr-2" />
            添加菜品
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">分类管理</CardTitle>
            </CardHeader>
            <CardContent className="p-2">
              <div
                className={cn(
                  'px-4 py-3 rounded-xl cursor-pointer transition-all mb-1',
                  selectedCategoryId === 'all'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'hover:bg-gray-50'
                )}
                onClick={() => setSelectedCategoryId('all')}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Tag size={16} />
                    全部菜品
                  </span>
                  <Badge variant="outline">{dishes.length}</Badge>
                </div>
              </div>

              {categories
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map(category => {
                  const categoryDishCount = dishes.filter(d => d.categoryId === category.id).length;
                  return (
                    <div
                      key={category.id}
                      className={cn(
                        'px-4 py-3 rounded-xl cursor-pointer transition-all mb-1 group',
                        selectedCategoryId === category.id
                          ? 'bg-primary-50 text-primary-700 font-semibold'
                          : 'hover:bg-gray-50'
                      )}
                      onClick={() => setSelectedCategoryId(category.id)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Tag size={16} />
                          {category.name}
                        </span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => { e.stopPropagation(); handleEditCategory(category); }}
                          >
                            <Edit3 size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600"
                            onClick={(e) => { e.stopPropagation(); handleDeleteCategory(category.id); }}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                        <Badge variant="outline">{categoryDishCount}</Badge>
                      </div>
                    </div>
                  );
                })}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredDishes
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map(dish => (
                    <div
                      key={dish.id}
                      className={cn(
                        'group relative rounded-2xl border border-gray-100 overflow-hidden transition-all hover:shadow-lg',
                        !dish.isAvailable && 'opacity-60'
                      )}
                    >
                      <div className="relative h-40 bg-gradient-to-br from-gray-100 to-gray-200">
                        {dish.image ? (
                          <img
                            src={dish.image}
                            alt={dish.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ChefHat size={48} className="text-gray-300" />
                          </div>
                        )}
                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="flex gap-1">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleEditDish(dish)}
                            >
                              <Edit3 size={14} />
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              className="text-red-500 hover:text-red-600"
                              onClick={() => handleDeleteDish(dish.id)}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </div>
                        {!dish.isAvailable && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Badge variant="warning">已下架</Badge>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{dish.name}</h3>
                          <span className="text-lg font-bold text-primary-700">
                            {formatCurrency(dish.price)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                          {dish.description || '暂无描述'}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex flex-wrap gap-1">
                            {dish.specs.length > 0 && (
                              <Badge variant="outline" size="sm">
                                {dish.specs.length}种规格
                              </Badge>
                            )}
                          </div>
                          <button
                            onClick={() => handleToggleDishAvailable(dish)}
                            className="text-sm"
                          >
                            {dish.isAvailable ? (
                              <span className="flex items-center gap-1 text-green-600">
                                <ToggleRight size={18} />
                                上架
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-gray-400">
                                <ToggleLeft size={18} />
                                下架
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                {filteredDishes.length === 0 && (
                  <div className="col-span-full py-12 text-center text-gray-400">
                    <ChefHat size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="text-lg">暂无菜品</p>
                    <p className="text-sm">点击「添加菜品」创建新菜品</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={showDishModal}
        onClose={() => setShowDishModal(false)}
        title={editingDish ? '编辑菜品' : '添加菜品'}
        size="xl"
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="菜品名称"
              value={dishForm.name}
              onChange={(e) => setDishForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="请输入菜品名称"
            />
            <Select
              label="所属分类"
              value={dishForm.categoryId}
              onChange={(e) => setDishForm(prev => ({ ...prev, categoryId: e.target.value }))}
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </Select>
            <Input
              label="价格"
              type="number"
              prefix="¥"
              value={dishForm.price || ''}
              onChange={(e) => setDishForm(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
              placeholder="0.00"
            />
            <Input
              label="排序"
              type="number"
              value={dishForm.sortOrder || ''}
              onChange={(e) => setDishForm(prev => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))}
            />
          </div>

          <TextArea
            label="菜品描述"
            value={dishForm.description}
            onChange={(e) => setDishForm(prev => ({ ...prev, description: e.target.value }))}
            placeholder="请输入菜品描述，如食材、口味等"
            rows={3}
          />

          <Input
            label="图片URL"
            icon={<Image size={18} />}
            value={dishForm.image}
            onChange={(e) => setDishForm(prev => ({ ...prev, image: e.target.value }))}
            placeholder="https://..."
          />

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              {dishForm.isAvailable ? (
                <ToggleRight
                  size={24}
                  className="text-primary-600"
                  onClick={() => setDishForm(prev => ({ ...prev, isAvailable: false }))}
                />
              ) : (
                <ToggleLeft
                  size={24}
                  className="text-gray-400"
                  onClick={() => setDishForm(prev => ({ ...prev, isAvailable: true }))}
                />
              )}
              <span className="text-sm font-medium text-gray-700">上架销售</span>
            </label>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">规格设置</h4>
            <SpecEditor
              specs={dishForm.specs}
              onChange={(specs) => setDishForm(prev => ({ ...prev, specs }))}
            />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
          <Button variant="outline" onClick={() => setShowDishModal(false)}>
            取消
          </Button>
          <Button onClick={handleSaveDish}>
            <Save size={16} className="mr-2" />
            保存菜品
          </Button>
        </div>
      </Modal>

      <Modal
        open={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        title={editingCategory ? '编辑分类' : '添加分类'}
      >
        <div className="space-y-4">
          <Input
            label="分类名称"
            value={categoryForm.name}
            onChange={(e) => setCategoryForm(prev => ({ ...prev, name: e.target.value }))}
            placeholder="如：招牌菜、凉菜、热菜等"
          />
          <TextArea
            label="分类描述"
            value={categoryForm.description}
            onChange={(e) => setCategoryForm(prev => ({ ...prev, description: e.target.value }))}
            placeholder="可选，简短介绍该分类"
            rows={2}
          />
          <Input
            label="排序"
            type="number"
            value={categoryForm.sortOrder}
            onChange={(e) => setCategoryForm(prev => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))}
            placeholder="数字越小越靠前"
          />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={() => setShowCategoryModal(false)}>
            取消
          </Button>
          <Button onClick={handleSaveCategory}>
            <Save size={16} className="mr-2" />
            保存分类
          </Button>
        </div>
      </Modal>
    </div>
  );
};
