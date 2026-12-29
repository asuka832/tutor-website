import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

export type SectionId = "top" | "labs" | "profile" | "subjects" | "notes" | "contact";

type NavContextValue = {
  activeSection: SectionId;
  scrollProgress: number;
  navigateTo: (href: string, onAfterStart?: () => void) => void;
  handleAnchorClick: (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
    onAfterStart?: () => void,
  ) => void;
};

const NavContext = createContext<NavContextValue>({
  activeSection: "top",
  scrollProgress: 0,
  navigateTo: () => {},
  handleAnchorClick: () => {},
});

export function useSectionNav() {
  return useContext(NavContext);
}

function parseSectionId(href: string): SectionId | null {
  const clean = href.replace(/^#/, "");
  if (
    clean === "top" ||
    clean === "labs" ||
    clean === "profile" ||
    clean === "subjects" ||
    clean === "notes" ||
    clean === "contact"
  ) {
    return clean;
  }
  return null;
}

export function NavigationTransitionProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState<SectionId>("top");
  const [scrollProgress, setScrollProgress] = useState(0);

  // Honor initial hash links (e.g. /tutoring#notes) after route mount
  useEffect(() => {
    const hashId = parseSectionId(window.location.hash);
    if (!hashId || hashId === "top") return;
    const rafId = requestAnimationFrame(() => {
      const target = document.getElementById(hashId);
      if (!target) return;
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 88);
      window.scrollTo({ top, behavior: "auto" });
      setActiveSection(hashId);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Track active section with IntersectionObserver (zero scroll-frame React re-renders)
  useEffect(() => {
    const ids: SectionId[] = ["top", "labs", "profile", "notes", "contact"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const id = parseSectionId(visible[0].target.id);
          if (id) setActiveSection(id);
        }
      },
      { rootMargin: "-22% 0px -58% 0px", threshold: 0 },
    );

    for (const el of elements) io.observe(el);
    return () => io.disconnect();
  }, []);

  const navigateTo = useCallback((href: string, onAfterStart?: () => void) => {
    const id = parseSectionId(href);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;

    onAfterStart?.();

    const headerOffset = 88;
    const targetTop =
      id === "top"
        ? 0
        : Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: targetTop, behavior: prefersReduced ? "auto" : "smooth" });
    setActiveSection(id);
    setScrollProgress(id === "top" ? 0 : 1);
    window.history.replaceState(null, "", id === "top" ? window.location.pathname : `#${id}`);
  }, []);

  const handleAnchorClick = useCallback(
    (
      event: MouseEvent<HTMLAnchorElement>,
      href: string,
      onAfterStart?: () => void,
    ) => {
      if (!href.startsWith("#")) return;
      event.preventDefault();
      navigateTo(href, onAfterStart);
    },
    [navigateTo],
  );

  return (
    <NavContext.Provider
      value={{ activeSection, scrollProgress, navigateTo, handleAnchorClick }}
    >
      {children}
    </NavContext.Provider>
  );
}
