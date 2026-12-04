"use client";

import * as React from "react";
import testimonialsData from "@/data/testimonials.json";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";

interface TestimonialItem {
  id: string;
  name: string;
  program: string;
  rating: number;
  avatarInitials: string;
  quote: string;
}

function ReviewCard({ review }: { review: TestimonialItem }) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const isLong = review.quote.length > 240;

  return (
    <article
      className="bg-[var(--card)] rounded-[12px] border border-[var(--border)] p-6 sm:p-7 flex flex-col justify-between h-full shadow-xs transition-shadow duration-200 hover:shadow-md"
      aria-label={`Testimonial from ${review.name}`}
    >
      <div>
        {/* Star Rating Row */}
        <div
          role="img"
          className="flex items-center gap-1 text-amber-500 mb-4"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i < review.rating ? "fill-amber-500 text-amber-500" : "text-slate-300"
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        {/* Quote text with 6-line clamp toggle */}
        <div className="relative">
          <Quote
            className="w-6 h-6 text-[var(--primary)] opacity-30 mb-2"
            aria-hidden="true"
          />
          <p
            className={`text-sm text-[var(--heading)] leading-relaxed ${
              !isExpanded ? "line-clamp-6" : ""
            }`}
          >
            &ldquo;{review.quote}&rdquo;
          </p>

          {isLong && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs font-semibold text-[var(--primary)] hover:underline mt-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
              aria-expanded={isExpanded}
            >
              {isExpanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      </div>

      {/* Author info with avatar initials circle in --tint */}
      <div className="flex items-center gap-3.5 pt-5 mt-5 border-t border-[var(--border)]">
        <div
          className="w-11 h-11 rounded-full bg-[var(--tint)] text-[var(--primary)] font-bold text-sm flex items-center justify-center shrink-0 border border-[var(--primary)]/20"
          aria-hidden="true"
        >
          {review.avatarInitials}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[var(--heading)] tracking-tight truncate">
            {review.name}
          </h3>
          <p className="text-xs text-[var(--text)] truncate">
            {review.program}
          </p>
        </div>
      </div>
    </article>
  );
}

export function ReviewsSection() {
  const { section, testimonials } = testimonialsData;
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(true);

  const checkScrollState = React.useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);

    // Calculate approximate active index
    const card = el.firstElementChild as HTMLElement;
    if (card) {
      const cardWidth = card.offsetWidth + 24; // width + gap
      const newIndex = Math.min(
        testimonials.length - 1,
        Math.max(0, Math.round(scrollLeft / cardWidth))
      );
      setActiveIndex(newIndex);
    }
  }, [testimonials.length]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    checkScrollState();
    el.addEventListener("scroll", checkScrollState, { passive: true });
    window.addEventListener("resize", checkScrollState);

    return () => {
      el.removeEventListener("scroll", checkScrollState);
      window.removeEventListener("resize", checkScrollState);
    };
  }, [checkScrollState]);

  const scrollToIndex = (index: number) => {
    const el = containerRef.current;
    if (!el) return;

    const card = el.firstElementChild as HTMLElement;
    if (card) {
      const cardWidth = card.offsetWidth + 24;
      el.scrollTo({
        left: index * cardWidth,
        behavior: "smooth",
      });
    }
  };

  const handlePrev = () => {
    const el = containerRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 24 : 320;
    el.scrollBy({ left: -scrollAmount, behavior: "smooth" });
  };

  const handleNext = () => {
    const el = containerRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 24 : 320;
    el.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  return (
    <section
      id={section.id}
      className="site-section bg-[var(--bg-alt)] scroll-mt-[72px]"
      aria-labelledby="reviews-heading"
    >
      <div className="site-container">
        {/* Section Heading & Desktop Controls Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 lg:mb-12">
          <div className="max-w-[65ch]">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-2.5">
              {section.eyebrow}
            </div>
            <h2
              id="reviews-heading"
              className="h2 text-[var(--heading)] mb-3 outline-none"
            >
              {section.title}
            </h2>
            <p className="text-base text-[var(--text)] leading-relaxed">
              {section.subtitle}
            </p>
          </div>

          {/* Navigation Buttons: 44px minimum tap targets */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={handlePrev}
              disabled={!canScrollLeft}
              aria-label="Previous testimonials"
              className="w-11 h-11 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--card)] text-[var(--heading)] transition-all duration-150 hover:bg-[var(--bg-alt)] hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={!canScrollRight}
              aria-label="Next testimonials"
              className="w-11 h-11 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--card)] text-[var(--heading)] transition-all duration-150 hover:bg-[var(--bg-alt)] hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CSS Scroll-Snap Carousel Container */}
        <div
          ref={containerRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          aria-label="Learner testimonials carousel. Use left and right arrow keys to navigate."
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-4 focus-visible:outline-2 focus-visible:outline-[var(--primary)] rounded-[12px]"
        >
          {testimonials.map((review) => (
            <div
              key={review.id}
              className="snap-start w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0"
            >
              <ReviewCard review={review} />
            </div>
          ))}
        </div>

        {/* Dot Indicators: 44px tap target wrapped around indicator */}
        <div
          role="tablist"
          aria-label="Testimonial slides"
          className="flex items-center justify-center gap-1 mt-6"
        >
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => scrollToIndex(idx)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--primary)] rounded-full select-none"
            >
              <span
                className={`h-2.5 rounded-full transition-all duration-200 block ${
                  idx === activeIndex
                    ? "w-7 bg-[var(--primary)]"
                    : "w-2.5 bg-[var(--border)] hover:bg-[var(--text)]/40"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
