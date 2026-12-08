import {
  BriefcaseBusiness,
  Building2,
  HandHeart,
  Languages,
  LayoutTemplate,
  MapPin,
  MessageSquareText,
  MonitorSmartphone,
  Palmtree,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Store,
  TrendingUp,
  UtensilsCrossed,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const serviceIcons: Record<string, LucideIcon> = {
  business: MonitorSmartphone,
  landing: LayoutTemplate,
  stores: ShoppingBag,
  bilingual: Languages,
  google: MapPin,
  care: Wrench,
};

const audienceIcons: Record<string, LucideIcon> = {
  clinics: Stethoscope,
  services: BriefcaseBusiness,
  tourism: Palmtree,
  realestate: Building2,
  restaurants: UtensilsCrossed,
  shops: Store,
};

const whyIcons: Record<string, LucideIcon> = {
  communication: MessageSquareText,
  delivery: Zap,
  customers: TrendingUp,
  handover: HandHeart,
};

export function ServiceIcon({ id, className }: { id: string; className?: string }) {
  const Icon = serviceIcons[id] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.8} />;
}

export function AudienceIcon({ id, className }: { id: string; className?: string }) {
  const Icon = audienceIcons[id] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.8} />;
}

export function WhyIcon({ id, className }: { id: string; className?: string }) {
  const Icon = whyIcons[id] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.8} />;
}
