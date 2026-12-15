import {
  Apple,
  Baby,
  Backpack,
  Beef,
  Candy,
  Carrot,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  Droplets,
  Dumbbell,
  Fish,
  Flame,
  Gem,
  Gift,
  Hammer,
  HeartPulse,
  House,
  IceCreamCone,
  Leaf,
  type LucideIcon,
  Milk,
  Nut,
  Package,
  PenLine,
  Plug,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Snowflake,
  Soup,
  SprayCan,
  Sparkles,
  ToyBrick,
  Utensils,
  Watch,
  Wheat,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { ApiImage } from '@/components/ui/api-image';

/** Icon by words in the category name; the first match wins. Only a stand-in until the admin adds a picture. */
const icons: [RegExp, LucideIcon][] = [
  [/baby|mother/i, Baby],
  [/ice.?cream/i, IceCreamCone],
  [/frozen/i, Snowflake],
  [/fish/i, Fish],
  [/meat|beef|chicken/i, Beef],
  [/nut|dry fruit/i, Nut],
  [/fruit/i, Apple],
  [/vegetable/i, Carrot],
  [/chocolate|candy/i, Candy],
  [/confection|biscuit|snack/i, Cookie],
  [/bakery|bread/i, Croissant],
  [/milk|dairy/i, Milk],
  [/coffee/i, Coffee],
  [/tea\b/i, Leaf],
  [/juice|beverage|drink/i, CupSoda],
  [/\boil|ghee/i, Droplets],
  [/spice|pickle/i, Flame],
  [/jam|jelly|sauce/i, Soup],
  [/rice|pulse|sugar|wheat/i, Wheat],
  [/grocery|food/i, ShoppingBasket],
  [/toiletr|detergent|clean|insect/i, SprayCan],
  [/cosmetic|beauty|personal/i, Sparkles],
  [/medicine|health/i, HeartPulse],
  [/mobile/i, Smartphone],
  [/electronic/i, Plug],
  [/kitchen|crocker/i, Utensils],
  [/house|home|plastic/i, House],
  [/hardware/i, Hammer],
  [/stationer/i, PenLine],
  [/toy/i, ToyBrick],
  [/sport/i, Dumbbell],
  [/gift/i, Gift],
  [/ornament|jewel/i, Gem],
  [/watch/i, Watch],
  [/leather|bag|belt|shoe/i, Backpack],
  [/dress|shirt|pant|punjabi|sari|salawer|garment|textile|wear/i, Shirt],
];

/** Category picture, or a line icon when the API has no picture. */
export function CategoryIcon({
  name,
  imageUrl,
  className,
}: {
  name: string;
  imageUrl: string | null;
  className?: string;
}) {
  if (imageUrl) {
    return <ApiImage path={imageUrl} alt="" className={cn('size-6 shrink-0 rounded-[0.3rem]', className)} />;
  }
  const Icon = icons.find(([words]) => words.test(name))?.[1] ?? Package;
  return (
    <span aria-hidden className={cn('grid size-6 shrink-0 place-items-center', className)}>
      <Icon className="size-[1.2rem]" strokeWidth={1.6} />
    </span>
  );
}
