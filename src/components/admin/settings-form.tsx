"use client";

import { useState } from "react";
import type { SiteSetting } from "@prisma/client";
import { ImageUploader } from "./image-uploader";

const inputClass =
  "w-full border border-border bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none";
const labelClass = "mb-1.5 block text-xs tracking-wide text-muted uppercase";
const sectionClass = "mb-10 rounded-sm border border-border bg-white p-6";
const sectionTitle = "mb-5 font-serif text-lg font-semibold";

export function SettingsForm({ initial }: { initial: SiteSetting | null }) {
  const [form, setForm] = useState({
    siteName: initial?.siteName || "HomeNest",
    siteTagline: initial?.siteTagline || "",
    heroTitle: initial?.heroTitle || "",
    heroSubtitle: initial?.heroSubtitle || "",
    heroButtonText: initial?.heroButtonText || "",
    storyTitle: initial?.storyTitle || "",
    storyDescription: initial?.storyDescription || "",
    aboutContent: initial?.aboutContent || "",
    contactEmail: initial?.contactEmail || "",
    contactHours: initial?.contactHours || "",
    shippingReturnsText: initial?.shippingReturnsText || "",
    footerText: initial?.footerText || "",
    metaTitle: initial?.metaTitle || "",
    metaDescription: initial?.metaDescription || "",
    gaId: initial?.gaId || "",
    adsenseClientId: initial?.adsenseClientId || "",
    adsTxtContent: initial?.adsTxtContent || "",
  });
  const [heroImageUrl, setHeroImageUrl] = useState(initial?.heroImageUrl || "");
  const [storyImageUrl, setStoryImageUrl] = useState(initial?.storyImageUrl || "");
  const [ogImageUrl, setOgImageUrl] = useState(initial?.ogImageUrl || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, heroImageUrl, storyImageUrl, ogImageUrl }),
    });
    setSaving(false);
    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl">
      <div className={sectionClass}>
        <div className={sectionTitle}>Brand</div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Site name</label>
            <input className={inputClass} value={form.siteName} onChange={(e) => set("siteName", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Tagline</label>
            <input className={inputClass} value={form.siteTagline} onChange={(e) => set("siteTagline", e.target.value)} />
          </div>
        </div>
      </div>

      <div className={sectionClass}>
        <div className={sectionTitle}>Homepage Hero</div>
        <div className="mb-4">
          <label className={labelClass}>Hero title</label>
          <input className={inputClass} value={form.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} />
        </div>
        <div className="mb-4">
          <label className={labelClass}>Hero subtitle</label>
          <textarea rows={2} className={`resize-y ${inputClass}`} value={form.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} />
        </div>
        <div className="mb-4">
          <label className={labelClass}>Hero button text</label>
          <input className={inputClass} value={form.heroButtonText} onChange={(e) => set("heroButtonText", e.target.value)} />
        </div>
        <ImageUploader value={heroImageUrl} onChange={setHeroImageUrl} label="Hero image" />
      </div>

      <div className={sectionClass}>
        <div className={sectionTitle}>Brand Story Section</div>
        <div className="mb-4">
          <label className={labelClass}>Story title</label>
          <input className={inputClass} value={form.storyTitle} onChange={(e) => set("storyTitle", e.target.value)} />
        </div>
        <div className="mb-4">
          <label className={labelClass}>Story description</label>
          <textarea rows={2} className={`resize-y ${inputClass}`} value={form.storyDescription} onChange={(e) => set("storyDescription", e.target.value)} />
        </div>
        <ImageUploader value={storyImageUrl} onChange={setStoryImageUrl} label="Story image" />
      </div>

      <div className={sectionClass}>
        <div className={sectionTitle}>About Page</div>
        <label className={labelClass}>About content (one paragraph per line)</label>
        <textarea rows={5} className={`resize-y ${inputClass}`} value={form.aboutContent} onChange={(e) => set("aboutContent", e.target.value)} />
      </div>

      <div className={sectionClass}>
        <div className={sectionTitle}>Contact &amp; Footer</div>
        <div className="mb-4 grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Contact email</label>
            <input className={inputClass} value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Contact hours</label>
            <input className={inputClass} value={form.contactHours} onChange={(e) => set("contactHours", e.target.value)} />
          </div>
        </div>
        <div className="mb-4">
          <label className={labelClass}>Shipping &amp; returns text</label>
          <input className={inputClass} value={form.shippingReturnsText} onChange={(e) => set("shippingReturnsText", e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Footer description</label>
          <input className={inputClass} value={form.footerText} onChange={(e) => set("footerText", e.target.value)} />
        </div>
      </div>

      <div className={sectionClass}>
        <div className={sectionTitle}>SEO</div>
        <div className="mb-4">
          <label className={labelClass}>Default meta title</label>
          <input className={inputClass} value={form.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} />
        </div>
        <div className="mb-4">
          <label className={labelClass}>Default meta description</label>
          <textarea rows={2} className={`resize-y ${inputClass}`} value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} />
        </div>
        <ImageUploader value={ogImageUrl} onChange={setOgImageUrl} label="Social share (OG) image" />
      </div>

      <div className={sectionClass}>
        <div className={sectionTitle}>Analytics &amp; AdSense</div>
        <div className="mb-4 grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Google Analytics ID</label>
            <input className={inputClass} placeholder="G-XXXXXXXXXX" value={form.gaId} onChange={(e) => set("gaId", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>AdSense client ID</label>
            <input className={inputClass} placeholder="ca-pub-XXXXXXXXXXXXXXXX" value={form.adsenseClientId} onChange={(e) => set("adsenseClientId", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>ads.txt content (optional, one line per entry)</label>
          <textarea rows={2} className={`resize-y ${inputClass}`} value={form.adsTxtContent} onChange={(e) => set("adsTxtContent", e.target.value)} />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={saving} className="cursor-pointer border-none bg-ink px-7 py-3 text-sm tracking-wide text-cream disabled:opacity-50">
          {saving ? "Saving…" : "Save Settings"}
        </button>
        {saved && <span className="text-sm text-sage">Saved.</span>}
      </div>
    </form>
  );
}
