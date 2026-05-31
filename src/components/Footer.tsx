import { Mail, Phone, TreePine } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-border/60 bg-gradient-to-b from-background to-primary/10">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <TreePine className="h-8 w-8 text-primary" />
              <h3 className="text-2xl font-serif font-bold text-foreground">АНТИК.Детство</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Бережем традиции, создаем с любовью
            </p>
          </div>

          <div>
            <h4 className="text-lg font-serif font-semibold mb-4 text-foreground">Контакты</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">89179437808</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">antikdetstvo@mail.ru</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-sm text-muted-foreground">
                  Telegram:{" "}
                  <a
                    href="https://t.me/antik_detstvo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-2 hover:underline"
                  >
                    @ANTIK_Detstvo
                  </a>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border/60 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center space-x-2">
              <TreePine className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} АНТИК.Детство. Все права защищены.
              </p>
              <p className="text-sm text-muted-foreground">ИНН: 631311473399</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm text-muted-foreground">
              <a
                href="/documents/1_ПОЛИТИКА_В_ОТНОШЕНИИ_ОБРАБОТКИ_ПЕРСОНАЛЬНЫХ_ДАННЫХ.docx"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:underline"
              >
                Политика в отношении обработки персональных данных
              </a>
              <span className="hidden md:inline">•</span>
              <a
                href="/documents/2_СОГЛАСИЕ_НА_ОБРАБОТКУ_ПЕРСОНАЛЬНЫХ_ДАННЫХ.docx"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:underline"
              >
                Согласие на обработку персональных данных
              </a>
              <span className="hidden md:inline">•</span>
              <a
                href="/documents/3.ПУБЛИЧНАЯ ОФЕРТА.docx"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:underline"
              >
                Публичная оферта
              </a>
              <span className="hidden md:inline">•</span>
              <a
                href="/documents/4_ПОЛИТИКА_ВОЗВРАТА_И_ОБМЕНА_ТОВАРОВ.docx"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:underline"
              >
                Политика возврата и обмена товаров
              </a>
              <span className="hidden md:inline">•</span>
              <a
                href="/documents/5_ПОЛИТИКА_ИСПОЛЬЗОВАНИЯ_COOKIE_ФАЙЛОВ.docx"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:underline"
              >
                Политика использования cookie-файлов
              </a>
              <span className="hidden md:inline">•</span>
              <a
                href="/documents/6_УВЕДОМЛЕНИЕ_ОБ_ИСПОЛЬЗОВАНИИ_АНАЛИТИКИ_И_ИНСТРУМЕНТОВ_СБОРА_ДАННЫХ.docx"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:underline"
              >
                Уведомление об использовании аналитики и инструментов сбора данных
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
