import { useEffect } from "react";
import { useLocation } from "react-router-dom";

type ScrollToTopProps = {
  children: React.ReactNode;
};

const ScrollToTop = ({ children }: ScrollToTopProps) => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Сначала скроллим в самый верх
    window.scrollTo(0, 0);

    // Если есть якорь (#id), даем браузеру чуть времени и скроллим к нему
    if (hash) {
      const targetId = hash.replace("#", "");
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [pathname, hash]);

  return children;
};

export default ScrollToTop;


