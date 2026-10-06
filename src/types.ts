export type Category = 'Music' | 'Sports' | 'Tech' | 'Arts' | 'Dance';
export interface Provider { id: string; name: string; avatar?: string; verified: boolean; }
export interface ClassListing {
  id: string; title: string; description: string; category: Category; provider: Provider;
  image: string; location: string; distanceMiles: number; rating: number; reviewCount: number;
  price: number; ageMin: number; ageMax: number; schedule: string; featured?: boolean;
  boostPackageId?: string; createdAt: string;
}
export type AdPackageId = 'basic' | 'pro' | 'local-hero';
export interface AdPackage { id: AdPackageId; name: string; price: number; durationDays: number; description: string; features: string[]; color: string; }
export interface NewListingInput { title: string; description: string; category: Category; ageMin: number; ageMax: number; schedule: string; price: number; }
