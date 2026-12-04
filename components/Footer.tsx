import * as React from "react";
import Link from "next/link";
import siteData from "@/data/site.json";
import { Phone, Mail, MapPin, ExternalLink } from "lucide-react";

export function Footer() {
  const { footer, site } = siteData;

  return (
    <footer
      id="footer"
      className="bg-[var(--footer)] text-[var(--primary-contrast)] pt-16 pb-24 lg:pb-12 border-t border-[var(--border)]"
      aria-label="Site Footer"
    >
      <div className="site-container">
        
        {/* Campus Hubs Banner matching onlinemanipal.com */}
        <div className="p-6 rounded-[12px] bg-[var(--bg-alt)]/10 border border-[var(--border)]/20 mb-12">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-4 text-center md:text-left">
            University Campuses & Regional Presence
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {footer.campuses.map((campus, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-sm font-bold text-[var(--primary-contrast)]">
                    {campus.location}
                  </div>
                  <div className="text-xs text-[var(--border)]/80">
                    {campus.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Column Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10 pb-12 border-b border-[var(--border)]/20">
          
          {/* Column 1: Brand & Legacy */}
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[8px] bg-[var(--primary)] text-[var(--primary-contrast)] flex items-center justify-center font-bold text-lg select-none shadow-sm">
                OM
              </div>
              <span className="font-extrabold text-xl text-[var(--primary-contrast)] tracking-tight">
                {footer.about.title}
              </span>
            </div>
            <p className="text-xs text-[var(--border)] leading-relaxed">
              {footer.about.description}
            </p>
            <div className="text-xs font-bold text-[var(--primary)] pt-1">
              {footer.about.legacy}
            </div>
          </div>

          {/* Columns 2-5: Nav columns */}
          {footer.columns.map((col, idx) => (
            <div key={idx} className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--primary-contrast)]">
                {col.title}
              </h3>
              <ul className="space-y-2 text-xs">
                {col.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="text-[var(--border)] hover:text-[var(--primary)] transition-opacity duration-150 inline-flex items-center gap-1 min-h-[32px]"
                      >
                        <span>{link.label}</span>
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-[var(--border)] hover:text-[var(--primary)] transition-opacity duration-150 inline-flex items-center gap-1 min-h-[32px]"
                      >
                        <span>{link.label}</span>
                        {link.href.startsWith("http") && (
                          <ExternalLink className="w-3 h-3 text-[var(--border)]/60" aria-hidden="true" />
                        )}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* Support contacts banner */}
        <div className="py-6 border-b border-[var(--border)]/20 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--border)]">
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={`tel:${site.contact.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 hover:text-[var(--primary)] transition-opacity duration-150 min-h-[44px]"
            >
              <Phone className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
              <span>Helpline: {site.contact.phone}</span>
            </a>
            <a
              href={`mailto:${site.contact.email}`}
              className="inline-flex items-center gap-2 hover:text-[var(--primary)] transition-opacity duration-150 min-h-[44px]"
            >
              <Mail className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
              <span>Email: {site.contact.email}</span>
            </a>
          </div>
          <div>
            <span>Support Hours: {site.contact.hours}</span>
          </div>
        </div>

        {/* Regulatory Disclaimer */}
        <div className="py-6 border-b border-[var(--border)]/20">
          <p className="text-[11px] text-[var(--border)]/70 leading-relaxed max-w-4xl">
            {footer.compliance}
          </p>
        </div>

        {/* Bottom copyright and legal links */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[var(--border)]/80">
          <div>{footer.copyright}</div>
          <div className="flex flex-wrap gap-4">
            {footer.bottomLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.href}
                className="hover:text-[var(--primary)] transition-opacity duration-150"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

      </div>
    </footer>
  );
}
