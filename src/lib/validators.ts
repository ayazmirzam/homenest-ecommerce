import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Name is required"),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().min(1, "Description is required"),
  blurb: z.string().optional().nullable(),
  price: z.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice: z.coerce.number().positive().optional().nullable(),
  stock: z.coerce.number().int().min(0),
  sku: z.string().optional().nullable(),
  material: z.string().optional().nullable(),
  images: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  categoryId: z.string().min(1, "Category is required"),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Name is required"),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

export const bannerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().optional().nullable(),
  imageUrl: z.string().min(1, "Image is required"),
  linkUrl: z.string().optional().nullable(),
  buttonText: z.string().optional().nullable(),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const siteSettingSchema = z.object({
  siteName: z.string().min(1),
  siteTagline: z.string().optional().default(""),
  heroTitle: z.string().min(1),
  heroSubtitle: z.string().optional().default(""),
  heroButtonText: z.string().optional().default("Shop All Products"),
  heroImageUrl: z.string().optional().nullable(),
  storyTitle: z.string().optional().default(""),
  storyDescription: z.string().optional().default(""),
  storyImageUrl: z.string().optional().nullable(),
  aboutContent: z.string().optional().nullable(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactHours: z.string().optional().default(""),
  shippingReturnsText: z.string().optional().default(""),
  footerText: z.string().optional().default(""),
  metaTitle: z.string().optional().default(""),
  metaDescription: z.string().optional().default(""),
  ogImageUrl: z.string().optional().nullable(),
  gaId: z.string().optional().nullable(),
  adsenseClientId: z.string().optional().nullable(),
  adsTxtContent: z.string().optional().nullable(),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z.string().optional().nullable(),
  address: z.string().min(3, "Street address is required"),
  city: z.string().min(1, "City is required"),
  zip: z.string().min(1, "ZIP / postal code is required"),
  country: z.string().min(1).default("United States"),
  notes: z.string().optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        qty: z.coerce.number().int().positive(),
      })
    )
    .min(1, "Cart is empty"),
});

export const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  subject: z.string().optional().nullable(),
  message: z.string().min(5, "Message is too short"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional().nullable(),
});

export const customerLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const profileUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional().nullable(),
});

export const addressSchema = z.object({
  label: z.string().min(1).default("Home"),
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().optional().nullable(),
  address: z.string().min(3, "Street address is required"),
  city: z.string().min(1, "City is required"),
  zip: z.string().min(1, "ZIP / postal code is required"),
  country: z.string().min(1).default("United States"),
  isDefault: z.boolean().default(false),
});
