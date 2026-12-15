/** Types of the site endpoints (backend guide 3.1, 3.2). Names match the API exactly. */

export interface Branch {
  BranchID: number;
  BranchName: string;
  BranchCode: string | null;
  BranchAddress: string | null;
  MobileNumber: string | null;
  Email: string | null;
  /** The branch the server suggests first. */
  IsDefault: boolean;
}

/** 1 = sells online, 2 = information page only (9A). */
export type ConcernType = 1 | 2;

/** 1 = logo and name, 2 = name only, 3 = logo only. */
export type BrandingMode = 1 | 2 | 3;

export interface BusinessUnit {
  BusinessUnitID: number;
  BusinessUnitName: string;
  SecondaryName: string | null;
  BusinessUnitCode: string | null;
  BusinessUnitAddress: string | null;
  Website: string | null;
  MobileNumber: string | null;
  Email: string | null;
  ConcernTypeID: ConcernType;
  ConcernTypeName: string;
  /** Relative media link, or null when the concern has no logo. */
  LogoUrl: string | null;
  InfoText: string | null;
  ExternalLink: string | null;
  ReturnPolicy: string | null;
  Branches: Branch[];
}

/** Product card of a banner. Its business unit may differ from the page's (group home). */
export interface BannerProduct {
  ItemID: number;
  BusinessUnitID: number;
  ItemName: string;
  ImageUrl: string | null;
  Price: number;
}

export interface Banner {
  BannerID: number;
  Serial: number;
  Title: string;
  Message: string | null;
  LinkUrl: string | null;
  OfferText: string | null;
  Product: BannerProduct | null;
}

/** 1 = once per visit, 2 = every time the page opens. */
export type PopupFrequency = 1 | 2;

export interface Popup {
  BannerID: number;
  Title: string;
  Message: string | null;
  LinkUrl: string | null;
  FrequencyTypeID: PopupFrequency;
  FrequencyTypeName: string;
  VersionNo: number;
}

export interface PageHome {
  Banners: Banner[];
  Popup: Popup | null;
}

export interface Site {
  AccountID: number;
  AccountName: string;
  Domain: string;
  BrandingModeID: BrandingMode;
  BusinessUnits: BusinessUnit[];
  /** Group home banners + pop-up. */
  Home: PageHome;
}

/** False for an information-only concern: the catalog and the cart refuse it. */
export function sellsOnline(businessUnit: BusinessUnit): boolean {
  return businessUnit.ConcernTypeID !== 2;
}
