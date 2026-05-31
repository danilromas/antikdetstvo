import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

export interface FilterState {
  category: string;
  isGlass: boolean;
  isUnbreakable: boolean;
  searchQuery: string;
  sortBy: string;
}

interface CatalogFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

export const COLLECTIONS = [
  { value: "all", label: "Все коллекции", description: "Показать всю линейку фабрики" },
  { value: "new-year", label: "Новогодние мотивы", description: "Классические сюжеты и блеск праздника" },
  { value: "portal", label: "Портал чудес", description: "Сказочные персонажи из другого мира" },
  { value: "frosty", label: "Морозовы", description: "Снежная палитра, инеевые узоры и лёд" },
  { value: "hangers", label: "Подрёмовы", description: "Редкие подвески в стиле авторской мастерской" },
  { value: "feast", label: "Новогодняя закуска", description: "Миниатюры праздничного стола и угощений" },
  { value: "fairy-tale", label: "Сказочные мотивы", description: "Любимые герои русских сказок" },
  { value: "heavenly", label: "Небесная фантазия", description: "Нежные пастельные тона и ангельские образы" },
  { value: "mittens", label: "Варежка", description: "Уютные символы зимнего тепла" },
  { value: "sports", label: "«В здоровом теле…»", description: "Динамичные фигурки о движении и спорте" },
  { value: "animals", label: "Зверята в делах", description: "Лесные герои, занятые важными делами" },
  { value: "sea", label: "Морские мотивы", description: "Глубины моря, раковины и жители океана" },
  { value: "circus", label: "Шапито чудес", description: "Яркие цирковые персонажи и иллюзии" },
];

const CatalogFilters = ({ filters, onFilterChange }: CatalogFiltersProps) => {
  const handleReset = () => {
    onFilterChange({
      category: "all",
      isGlass: false,
      isUnbreakable: false,
      searchQuery: "",
      sortBy: "default",
    });
  };

  return (
    <div className="bg-card/90 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-border/60 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-serif font-semibold">Фильтры</h3>
        <Button variant="ghost" size="sm" onClick={handleReset}>
          Сбросить
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="search" className="mb-2 block">
            Поиск
          </Label>
          <Input
            id="search"
            placeholder="Поиск игрушек..."
            value={filters.searchQuery}
            onChange={(e) =>
              onFilterChange({ ...filters, searchQuery: e.target.value })
            }
          />
        </div>

       {/* <div>
          <Label className="mb-2 block">Коллекция</Label>
          <Select
            value={filters.category}
            onValueChange={(value) =>
              onFilterChange({ ...filters, category: value })
            }
          > 
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Выберите коллекцию" />
            </SelectTrigger>
            <SelectContent className="bg-popover z-50">
              {COLLECTIONS.map((collection) => (
                <SelectItem key={collection.value} value={collection.value}>
                  {collection.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        */}

        <div>
          <Label className="mb-3 block">Тип игрушки</Label>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="glass"
                checked={filters.isGlass}
                onCheckedChange={(checked) =>
                  onFilterChange({ ...filters, isGlass: !!checked })
                }
              />
              <label
                htmlFor="glass"
                className="text-sm cursor-pointer select-none"
              >
                Стеклянные
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="unbreakable"
                checked={filters.isUnbreakable}
                onCheckedChange={(checked) =>
                  onFilterChange({ ...filters, isUnbreakable: !!checked })
                }
              />
              <label
                htmlFor="unbreakable"
                className="text-sm cursor-pointer select-none"
              >
                Небьющиеся
              </label>
            </div>
          </div>
        </div>

        <div>
          <Label className="mb-2 block">Сортировка</Label>
          <Select
            value={filters.sortBy}
            onValueChange={(value) =>
              onFilterChange({ ...filters, sortBy: value })
            }
          >
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Сортировать по..." />
            </SelectTrigger>
            <SelectContent className="bg-popover z-50">
              <SelectItem value="default">По умолчанию</SelectItem>
              <SelectItem value="price-asc">Цена: по возрастанию</SelectItem>
              <SelectItem value="price-desc">Цена: по убыванию</SelectItem>
              <SelectItem value="name">По названию</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default CatalogFilters;
