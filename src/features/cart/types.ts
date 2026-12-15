/** Types of the cart endpoints (backend guide 3A). Names match the API exactly. */

export type CartIssue = 'NOT_AVAILABLE' | 'SIZE_INVALID' | 'QUANTITY_INVALID' | 'OUT_OF_STOCK' | 'STOCK_LIMIT';

export interface CartLine {
  ItemID: number;
  SizeID: number | null;
  SizeName: string | null;
  ItemName: string;
  ImageUrl: string | null;
  UomName: string;
  /** Always the current price; 0 when the product is no longer on the site. */
  Price: number;
  Quantity: number;
  LineTotal: number;
  AllowDecimalQuantity: boolean;
  IsInStock: boolean;
  Issue: CartIssue | null;
}

export interface Cart {
  CartKey: string | null;
  BusinessUnitID: number;
  BranchID: number | null;
  /** Number of lines, not the sum of quantities. */
  ItemCount: number;
  Total: number;
  CanCheckout: boolean;
  Lines: CartLine[];
}

export interface CartSummary {
  BusinessUnitID: number;
  ItemCount: number;
}

export interface CartItemInput {
  itemId: number;
  sizeId: number | null;
  quantity: number;
}
