/** Types of the site endpoints (backend guide 3.1, 3.2). Names match the API exactly. */

export interface Branch {
  BranchID: number;
  BranchName: string;
  BranchCode: string | null;
  BranchAddress: string | null;
  MobileNumber: string | null;
  Email: string | null;
}

export interface BusinessUnit {
  BusinessUnitID: number;
  BusinessUnitName: string;
  SecondaryName: string | null;
  BusinessUnitCode: string | null;
  BusinessUnitAddress: string | null;
  Website: string | null;
  MobileNumber: string | null;
  Email: string | null;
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
  BusinessUnits: BusinessUnit[];
  /** Group home banners + pop-up. */
  Home: PageHome;
}
