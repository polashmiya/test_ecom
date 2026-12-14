import type { ProductSort } from '@/config/store';
import type { Banner, Popup } from '@/features/site/types';

/** Types of the catalog endpoints (backend guide 3.3 – 3.6, 3.9). Names match the API exactly. */

export interface SubCategory {
  SubCategoryID: number;
  SubCategoryName: string;
  ImageUrl: string | null;
  Serial: number;
  ProductCount: number;
  /** Live products in stock in the chosen branch; null without branchId. */
  InStockCount: number | null;
}

export interface Category {
  CategoryID: number;
  CategoryName: string;
  ImageUrl: string | null;
  Serial: number;
  IsShowOnHome: boolean;
  ProductCount: number;
  InStockCount: number | null;
  SubCategories: SubCategory[];
}

export interface CategoryList {
  TotalProductCount: number;
  Categories: Category[];
}

/** Product card shape shared by lists, rows and related products. */
export interface ProductSummary {
  ItemID: number;
  ItemName: string;
  ImageUrl: string | null;
  Price: number;
  UomName: string | null;
  IsInStock: boolean;
  CategoryID: number;
  SubCategoryID: number;
  IsFeatured: boolean;
  IsBestSelling: boolean;
}

export interface ProductListResult {
  CategoryName: string | null;
  SubCategoryName: string | null;
  HomeSectionName: string | null;
  SubCategories: SubCategory[] | null;
  Items: ProductSummary[];
  TotalCount: number;
  Page: number;
  PageSize: number;
  TotalPages: number;
}

/** What the item list is filtered by; mirrors the catalog/products parameters (3.5). */
export interface ProductListFilter {
  categoryId?: number;
  subCategoryId?: number;
  homeSectionId?: number;
  search?: string;
  tag?: string;
  sort: ProductSort;
  page: number;
  pageSize: number;
}

export interface Size {
  SizeID: number;
  SizeName: string;
}

export interface ProductDetail {
  ItemID: number;
  ItemName: string;
  BusinessUnitID: number;
  BusinessUnitName: string;
  Price: number;
  UomName: string | null;
  AllowDecimalQuantity: boolean;
  IsInStock: boolean;
  IsSizeRequired: boolean;
  IsFeatured: boolean;
  IsBestSelling: boolean;
  ShortDescription: string | null;
  DetailDescription: string | null;
  MetaTitle: string | null;
  MetaDescription: string | null;
  Tags: string[];
  ImageUrls: string[];
  Sizes: Size[];
  CategoryID: number;
  CategoryName: string;
  SubCategoryID: number;
  SubCategoryName: string;
  RelatedProducts: ProductSummary[];
}

export type HomeRowType = 'section' | 'category';

export interface HomeRow {
  RowType: HomeRowType;
  /** Home section id (section rows) or category id (category rows). */
  RowID: number;
  Title: string;
  Serial: number;
  ProductCount: number;
  Products: ProductSummary[];
}

/** 3.9 — the business unit home in one call. */
export interface Storefront {
  Banners: Banner[];
  Popup: Popup | null;
  Categories: CategoryList;
  Rows: HomeRow[];
}
