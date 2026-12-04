"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_DATA } from "@/lib/data/nav-data";
import { Phone, Mail, Menu, X, ArrowUpRight } from "lucide-react";
import { scrollToSection } from "@/lib/scroll";
import { openEnquiryModal, prefetchEnquiryModal } from "@/lib/enquiry";

export function Navbar() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string>("");
  const menuRef = React.useRef<HTMLDivElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  const openButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  React.useEffect(() => {
    if (!isHomePage) {
      setActiveSection("");
      return;
    }

    let observer: IntersectionObserver | null = null;

    const startObserving = () => {
      const sections = NAV_DATA.mainNav
        .filter((item) => item.href.startsWith("#"))
        .map((item) => document.getElementById(item.id))
        .filter((el): el is HTMLElement => el !== null);

      if (sections.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(entry.target.id);
            }
          });
        },
        {
          rootMargin: "-20% 0px -70% 0px",
          threshold: 0,
        }
      );

      sections.forEach((section) => observer?.observe(section));
    };

    window.addEventListener("scroll", startObserving, { once: true, passive: true });
    return () => {
      window.removeEventListener("scroll", startObserving);
      observer?.disconnect();
    };
  }, [isHomePage]);

  React.useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      closeButtonRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setMobileMenuOpen(false);
          openButtonRef.current?.focus();
        }

        if (e.key === "Tab" && menuRef.current) {
          const focusableElements = menuRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (focusableElements.length === 0) return;

          const first = focusableElements[0];
          const last = focusableElements[focusableElements.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === first) {
              last.focus();
              e.preventDefault();
            }
          } else {
            if (document.activeElement === last) {
              first.focus();
              e.preventDefault();
            }
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [mobileMenuOpen]);

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: { id: string; href: string }
  ) => {
    setMobileMenuOpen(false);

    // If on homepage and anchor link, smooth scroll to section
    if (isHomePage && item.href.startsWith("#")) {
      e.preventDefault();
      scrollToSection(item.id);
      setActiveSection(item.id);
    }
  };

  const resolveHref = (href: string) => {
    if (href.startsWith("#") && !isHomePage) {
      return `/${href}`;
    }
    return href;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--bg)]">
      {/* Top utility announcement bar */}
      <div className="hidden lg:block border-b border-[var(--border)] bg-[var(--bg-alt)] text-xs text-[var(--text)]">
        <div className="site-container h-9 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
            <span className="font-semibold text-[var(--heading)]">
              {NAV_DATA.announcement}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a
              href={`tel:${NAV_DATA.contactPhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 hover:text-[var(--primary)] transition-opacity duration-150"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
              <span>{NAV_DATA.contactPhone}</span>
            </a>
            <a
              href={`mailto:${NAV_DATA.contactEmail}`}
              className="inline-flex items-center gap-1.5 hover:text-[var(--primary)] transition-opacity duration-150"
            >
              <Mail className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
              <span>{NAV_DATA.contactEmail}</span>
            </a>
            <div className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
            <div className="flex items-center gap-4">
              {NAV_DATA.topBarLinks.map((link, idx) => (
                <Link
                  key={idx}
                  href={link.href}
                  className="hover:text-[var(--heading)] transition-opacity duration-150 font-medium"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main sticky navigation */}
      <nav
        aria-label="Main Navigation"
        className={`w-full transition-[box-shadow,border-color] duration-200 ${
          isScrolled
            ? "border-b border-[var(--border)] shadow-[0_4px_16px_rgba(15,23,42,0.06)]"
            : "border-b border-transparent"
        }`}
      >
        <div className="site-container h-[72px] flex items-center justify-between">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] rounded-[4px]"
          >
            <div
              aria-hidden="true"
              className="w-10 h-10 rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] flex items-center justify-center font-bold text-lg tracking-tight select-none shadow-sm"
            >
              OM
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl leading-tight text-[var(--heading)] tracking-tight">
                Online Manipal<span className="sr-only"> Home</span>
              </span>
              <span className="text-[10px] font-bold text-[var(--primary)] tracking-wide uppercase">
                A Manipal Education Legacy
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            {NAV_DATA.mainNav.map((item) => {
              const isRouteActive =
                item.href.startsWith("/") && pathname.startsWith(item.href);
              const isSectionActive = isHomePage && activeSection === item.id;
              const isActive = isRouteActive || isSectionActive;
              const resolvedHref = resolveHref(item.href);

              return (
                <Link
                  key={item.id}
                  href={resolvedHref}
                  onClick={(e) => handleAnchorClick(e, item)}
                  className={`px-3 py-2 text-sm font-semibold rounded-[6px] transition-[opacity,transform] duration-150 ease-in-out select-none min-h-[44px] flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
                    isActive
                      ? "text-[var(--primary)] bg-[var(--tint)]"
                      : "text-[var(--heading)] hover:text-[var(--primary)] hover:opacity-85"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA Button */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              onMouseEnter={() => prefetchEnquiryModal()}
              onFocus={() => prefetchEnquiryModal()}
              onClick={() => openEnquiryModal({ section: "navbar" })}
              className="inline-flex items-center justify-center font-semibold rounded-[8px] transition-[transform,opacity] duration-100 ease-in-out active:scale-[0.98] bg-[var(--primary)] text-[var(--primary-contrast)] hover:opacity-90 shadow-sm h-11 px-5 text-base min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer"
            >
              {NAV_DATA.ctaLabel}
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onMouseEnter={() => prefetchEnquiryModal()}
              onFocus={() => prefetchEnquiryModal()}
              onClick={() => openEnquiryModal({ section: "navbar_mobile" })}
              className="inline-flex items-center justify-center font-semibold rounded-[8px] transition-[transform,opacity] duration-100 ease-in-out active:scale-[0.98] bg-[var(--primary)] text-[var(--primary-contrast)] hover:opacity-90 shadow-sm h-11 px-4 text-sm min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] cursor-pointer whitespace-nowrap"
            >
              Enquire Now
            </button>
            <button
              ref={openButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile navigation menu"
              aria-expanded={mobileMenuOpen}
              className="w-11 h-11 min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--heading)] rounded-[8px] border border-[var(--border)] transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Full-Screen Menu with Focus Trap */}
      {mobileMenuOpen && (
        <div
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site Navigation Menu"
          className="fixed inset-0 z-50 bg-[var(--bg)] flex flex-col overflow-y-auto"
        >
          <div className="site-container h-[72px] flex items-center justify-between border-b border-[var(--border)]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] flex items-center justify-center font-bold text-base">
                OM
              </div>
              <span className="font-bold text-base text-[var(--heading)]">
                Online Manipal
              </span>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openButtonRef.current?.focus();
              }}
              aria-label="Close menu"
              className="w-11 h-11 min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--heading)] rounded-[8px] border border-[var(--border)] transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="site-container py-6 flex-1 flex flex-col justify-between">
            <div className="space-y-1">
              {NAV_DATA.mainNav.map((item) => {
                const isRouteActive =
                  item.href.startsWith("/") && pathname.startsWith(item.href);
                const isSectionActive = isHomePage && activeSection === item.id;
                const isActive = isRouteActive || isSectionActive;
                const resolvedHref = resolveHref(item.href);

                return (
                  <Link
                    key={item.id}
                    href={resolvedHref}
                    onClick={(e) => handleAnchorClick(e, item)}
                    className={`min-h-[48px] px-4 rounded-[8px] flex items-center justify-between text-base font-semibold transition-opacity duration-150 ${
                      isActive
                        ? "bg-[var(--tint)] text-[var(--primary)]"
                        : "text-[var(--heading)] hover:bg-[var(--bg-alt)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-4 h-4 text-[var(--text)]/60" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>

            <div className="pt-6 mt-6 border-t border-[var(--border)] space-y-4">
              <button
                type="button"
                onMouseEnter={() => prefetchEnquiryModal()}
                onFocus={() => prefetchEnquiryModal()}
                onClick={() => {
                  setMobileMenuOpen(false);
                  openEnquiryModal({ section: "navbar_drawer" });
                }}
                className="w-full h-12 min-h-[48px] px-7 text-base font-semibold rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] hover:opacity-90 shadow-sm inline-flex items-center justify-center transition-[transform,opacity] duration-100 active:scale-[0.98] cursor-pointer"
              >
                {NAV_DATA.ctaLabel}
              </button>

              <div className="p-4 rounded-[12px] bg-[var(--bg-alt)] border border-[var(--border)] text-sm space-y-2">
                <div className="font-semibold text-[var(--heading)]">Admissions Helpline</div>
                <div className="flex flex-col gap-1 text-[var(--text)]">
                  <a
                    href={`tel:${NAV_DATA.contactPhone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2 hover:text-[var(--primary)] py-1 min-h-[44px]"
                  >
                    <Phone className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                    <span>{NAV_DATA.contactPhone}</span>
                  </a>
                  <a
                    href={`mailto:${NAV_DATA.contactEmail}`}
                    className="flex items-center gap-2 hover:text-[var(--primary)] py-1 min-h-[44px]"
                  >
                    <Mail className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                    <span>{NAV_DATA.contactEmail}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
