import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useProducts } from "@/contexts/ProductsContext";
import { Pencil, Trash2, Plus, Upload, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COLLECTIONS } from "@/components/CatalogFilters";
import { fileToProductImageDataUrl } from "@/lib/product-image";

const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

type ProductWatchGroup = {
  productId: string;
  title: string;
  emails: string[];
  telegrams: string[];
  total: number;
  lastSubscribedAt: string | null;
};

const NEWSLETTER_KEY = "antik-newsletter-emails";
const ADMIN_AUTH_KEY = "antik-admin-authenticated";
const ADMIN_PASSWORD = "antikdetstvo2025";

const Admin = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem(ADMIN_AUTH_KEY) === "1"
  );
  const [passwordInput, setPasswordInput] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    description: "",
    fullDescription: "",
    image: "",
    inStock: true,
    category: "all",
    isGlass: false,
    isUnbreakable: false,
  });

  const resetForm = () => {
    setFormData({
      title: "",
      price: "",
      description: "",
      fullDescription: "",
      image: "",
      inStock: true,
      category: "all",
      isGlass: false,
      isUnbreakable: false,
    });
    setEditingProduct(null);
  };

  const handleEdit = (id: string) => {
    const product = products.find((p) => p.id === id);
    if (product) {
      setFormData({
        title: product.title,
        price: product.price.toString(),
        description: product.description,
        fullDescription: product.fullDescription || "",
        image: product.image,
        inStock: product.inStock,
        category: product.category || "all",
        isGlass: product.isGlass ?? false,
        isUnbreakable: product.isUnbreakable ?? false,
      });
      setEditingProduct(id);
      setIsDialogOpen(true);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      sessionStorage.setItem(ADMIN_AUTH_KEY, "1");
      setIsAuthenticated(true);
      setPasswordInput("");
      toast({ title: "Добро пожаловать" });
      return;
    }
    toast({
      title: "Неверный пароль",
      variant: "destructive",
    });
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    setIsAuthenticated(false);
    setPasswordInput("");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImageUploading(true);
    try {
      const dataUrl = await fileToProductImageDataUrl(file);
      setFormData((prev) => ({ ...prev, image: dataUrl }));
      toast({
        title: "Изображение выбрано",
        description: "Нажмите «Сохранить» или «Добавить», чтобы оно появилось на сайте",
      });
    } catch (error) {
      toast({
        title: "Ошибка загрузки",
        description: error instanceof Error ? error.message : "Не удалось загрузить файл",
        variant: "destructive",
      });
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.image.trim()) {
      toast({
        title: "Нужно изображение",
        description: "Загрузите файл с компьютера или укажите URL",
        variant: "destructive",
      });
      return;
    }
    
    try {
      if (editingProduct) {
        // Проверяем, был ли товар не в наличии, а теперь стал в наличии
        const oldProduct = products.find(p => p.id === editingProduct);
        const wasOutOfStock = oldProduct && !oldProduct.inStock;
        const isNowInStock = formData.inStock;

        await updateProduct(editingProduct, {
          ...formData,
          price: parseFloat(formData.price),
        });
        toast({ title: "Товар обновлён" });

        // Если товар появился в наличии, отправляем уведомления
        if (wasOutOfStock && isNowInStock) {
          toast({
            title: "Товар появился в наличии",
            description: "Уведомления подписчикам будут отправлены автоматически.",
          });
        }
      } else {
        await addProduct({
          ...formData,
          price: parseFloat(formData.price),
        });
        toast({ title: "Товар добавлен" });
      }
      
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast({ 
        title: "Ошибка", 
        description: error instanceof Error ? error.message : "Не удалось сохранить товар",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Удалить этот товар?")) {
      try {
        await deleteProduct(id);
        toast({ title: "Товар удалён" });
      } catch (error) {
        toast({ 
          title: "Ошибка", 
          description: error instanceof Error ? error.message : "Не удалось удалить товар",
          variant: "destructive"
        });
      }
    }
  };

  const [newsletterEmails, setNewsletterEmails] = useState<string[]>([]);
  const [watchGroups, setWatchGroups] = useState<ProductWatchGroup[]>([]);
  const [selectedWatchProductId, setSelectedWatchProductId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NEWSLETTER_KEY);
      if (raw) {
        const list = JSON.parse(raw) as string[];
        setNewsletterEmails(list);
      }
    } catch (e) {
      console.error("Failed to read newsletter emails", e);
    }
  }, []);

  useEffect(() => {
    if (!API_BASE) return;

    const loadWatchGroups = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/product-watch/list`);
        if (!res.ok) return;
        const data = (await res.json()) as ProductWatchGroup[];
        setWatchGroups(data);
        if (!selectedWatchProductId && data.length > 0) {
          setSelectedWatchProductId(data[0].productId);
        }
      } catch (err) {
        console.error("Failed to load product watch list", err);
      }
    };

    void loadWatchGroups();
  }, [selectedWatchProductId]);

  const emailsJoined = newsletterEmails.join(", ");

  const currentWatchGroup =
    watchGroups.find((g) => g.productId === selectedWatchProductId) ??
    (watchGroups.length > 0 ? watchGroups[0] : null);

  const watchEmailsJoined = currentWatchGroup ? currentWatchGroup.emails.join(", ") : "";
  const watchMessageTemplate = currentWatchGroup
    ? `Здравствуйте! Товар «${currentWatchGroup.title}» снова в наличии.\n\nЕсли он вам всё ещё актуален, вы можете оформить заказ на сайте или ответить на это письмо.\n\n(Скопируйте эту заготовку и при необходимости добавьте ссылку на товар.)`
    : "";

  const watchTelegramsJoined = currentWatchGroup
    ? currentWatchGroup.telegrams.filter(Boolean).join(", ")
    : "";
  const watchTelegramMessageTemplate = currentWatchGroup
    ? `Здравствуйте! Это магазин «Antik Childhood Magic».\nТовар «${currentWatchGroup.title}», на который вы подписывались, снова в наличии.\n\nЕсли он актуален, напишите нам в ответ или оформите заказ на сайте.\n\n(Скопируйте этот текст и отправьте подписчикам в Telegram вручную или через бота.)`
    : "";

  const handleSendTelegramBroadcast = async () => {
    if (!API_BASE || !currentWatchGroup) return;
    if (!confirm("Отправить сообщение всем подписчикам в Telegram по этому товару?")) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/product-watch/notify-telegram`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: currentWatchGroup.productId,
          text: watchTelegramMessageTemplate,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || "Не удалось отправить рассылку");
      }
      toast({
        title: "Telegram-рассылка отправлена",
        description: `Сообщение отправлено ${data?.sent ?? 0} получателям.`,
      });
    } catch (error) {
      console.error("Telegram broadcast error", error);
      toast({
        title: "Ошибка Telegram-рассылки",
        description:
          error instanceof Error ? error.message : "Не удалось отправить сообщения.",
        variant: "destructive",
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center py-16 px-4">
          <div className="w-full max-w-sm space-y-6 rounded-2xl border bg-card p-8 shadow-sm">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-serif font-bold">Вход в админку</h1>
              <p className="text-sm text-muted-foreground">
                Введите пароль для доступа к панели управления
              </p>
            </div>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <Label htmlFor="admin-password">Пароль</Label>
                <Input
                  id="admin-password"
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Войти
              </Button>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-16 px-4">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
              <h1 className="text-4xl font-serif font-bold">Админ панель</h1>
              <Button variant="outline" size="sm" onClick={handleAdminLogout}>
                Выйти
              </Button>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить товар
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingProduct ? "Редактировать товар" : "Новый товар"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Название</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Цена (₽)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Краткое описание</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="fullDescription">Полное описание</Label>
                    <Textarea
                      id="fullDescription"
                      value={formData.fullDescription}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          fullDescription: e.target.value,
                        })
                      }
                      rows={5}
                    />
                  </div>
                  <div className="space-y-3">
                    <Label>Изображение товара</Label>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={imageUploading}
                        onClick={() => document.getElementById("product-image-file")?.click()}
                      >
                        {imageUploading ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4 mr-2" />
                        )}
                        {imageUploading ? "Загрузка…" : "Загрузить с компьютера"}
                      </Button>
                      <input
                        id="product-image-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                      <span className="text-xs text-muted-foreground">
                        JPEG, PNG, WebP, GIF · до 5 МБ · после сохранения товара видно всем на сайте
                      </span>
                    </div>
                    {formData.image && (
                      <img
                        src={formData.image}
                        alt="Превью"
                        className="w-full max-h-48 object-contain rounded-lg border bg-muted/30"
                      />
                    )}
                    <div>
                      <Label htmlFor="image">или URL изображения</Label>
                      <Input
                        id="image"
                        value={formData.image}
                        onChange={(e) =>
                          setFormData({ ...formData, image: e.target.value })
                        }
                        placeholder="https://…"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="category">Коллекция</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        setFormData({ ...formData, category: value })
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
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="inStock"
                        checked={formData.inStock}
                        onCheckedChange={(checked) =>
                          setFormData({ ...formData, inStock: checked })
                        }
                      />
                      <Label htmlFor="inStock">В наличии</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="isGlass"
                        checked={formData.isGlass}
                        onCheckedChange={(checked) =>
                          setFormData({ ...formData, isGlass: checked })
                        }
                      />
                      <Label htmlFor="isGlass">Стеклянная игрушка</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="isUnbreakable"
                        checked={formData.isUnbreakable}
                        onCheckedChange={(checked) =>
                          setFormData({ ...formData, isUnbreakable: checked })
                        }
                      />
                      <Label htmlFor="isUnbreakable">Небьющаяся игрушка</Label>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1">
                      {editingProduct ? "Сохранить" : "Добавить"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsDialogOpen(false);
                        resetForm();
                      }}
                    >
                      Отмена
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-8">
            {newsletterEmails.length > 0 && (
              <div className="rounded-3xl border border-border/80 bg-muted/40 p-4">
                <h2 className="text-xl font-serif font-semibold mb-2">
                  Подписчики на рассылку
                </h2>
                <p className="text-sm text-muted-foreground mb-3">
                  Эти e-mail адреса сохранены локально (localStorage) с главной страницы.
                  Скопируйте список и вставьте в поле BCC вашего почтового клиента для простой рассылки.
                </p>
                <textarea
                  readOnly
                  className="w-full h-24 text-sm rounded-lg border border-border bg-background p-2"
                  value={emailsJoined}
                />
              </div>
            )}

            {watchGroups.length > 0 && currentWatchGroup && (
              <div className="rounded-3xl border border-border/80 bg-muted/40 p-4 space-y-3">
                <h2 className="text-xl font-serif font-semibold">
                  Подписчики на обновление товара
                </h2>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="watch-product">Товар</Label>
                  <Select
                    value={currentWatchGroup.productId}
                    onValueChange={(value) => setSelectedWatchProductId(value)}
                  >
                    <SelectTrigger id="watch-product" className="bg-background max-w-md">
                      <SelectValue placeholder="Выберите товар" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover z-50">
                      {watchGroups.map((group) => (
                        <SelectItem key={group.productId} value={group.productId}>
                          {group.title} ({group.total})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-sm text-muted-foreground">
                  Email и Telegram собираются автоматически с карточек товара. Дальше вы
                  можете сделать рассылку вручную — через почтовый клиент и/или ваш
                  Telegram‑бот.
                </p>
                <div className="space-y-2">
                  <Label>Адреса (BCC)</Label>
                  <textarea
                    readOnly
                    className="w-full h-20 text-sm rounded-lg border border-border bg-background p-2"
                    value={watchEmailsJoined}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Текст письма (заготовка)</Label>
                  <textarea
                    readOnly
                    className="w-full h-32 text-sm rounded-lg border border-border bg-background p-2"
                    value={watchMessageTemplate}
                  />
                </div>
                <div className="pt-2 border-t border-border/60 space-y-2">
                  <Label>Контакты в Telegram</Label>
                  <textarea
                    readOnly
                    className="w-full h-20 text-sm rounded-lg border border-border bg-background p-2"
                    value={watchTelegramsJoined}
                  />
                  <Label>Текст для рассылки в Telegram</Label>
                  <textarea
                    readOnly
                    className="w-full h-28 text-sm rounded-lg border border-border bg-background p-2"
                    value={watchTelegramMessageTemplate}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendTelegramBroadcast}
                    disabled={!currentWatchGroup}
                  >
                    Отправить рассылку в Telegram
                  </Button>
                </div>
              </div>
            )}

            <div className="grid gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex gap-4 p-4 bg-card rounded-lg border"
              >
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-24 h-24 object-cover rounded"
                />
                <div className="flex-grow">
                  <h3 className="font-serif font-semibold text-lg">
                    {product.title}
                  </h3>
                  <p className="text-accent font-semibold">{product.price} ₽</p>
                  <p className="text-sm text-muted-foreground">
                    {product.description}
                  </p>
                  {product.category && (
                    <p className="text-sm text-muted-foreground mt-1">
                      <span className="font-medium">Коллекция:</span>{" "}
                      {COLLECTIONS.find(c => c.value === product.category)?.label || product.category}
                    </p>
                  )}
                  <p className="text-sm mt-1">
                    {product.inStock ? (
                      <span className="text-green-600">В наличии</span>
                    ) : (
                      <span className="text-red-600">Нет в наличии</span>
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleEdit(product.id)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDelete(product.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Admin;
