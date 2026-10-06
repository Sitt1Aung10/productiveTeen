import React, { createContext, useContext, useMemo, useState } from 'react';
import { initialListings } from '../data';
import { AdPackageId, ClassListing, NewListingInput } from '../types';
interface ListingsState { listings: ClassListing[]; savedIds: string[]; toggleSaved: (id: string) => void; addListing: (input: NewListingInput) => ClassListing; applyBoost: (id: string, packageId: AdPackageId) => void; }
const Context = createContext<ListingsState | null>(null);
export function ListingsProvider({ children }: React.PropsWithChildren) {
 const [listings,setListings]=useState(initialListings); const [savedIds,setSavedIds]=useState<string[]>([]);
 const toggleSaved=(id:string)=>setSavedIds(ids=>ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]);
 const addListing=(input:NewListingInput)=>{ const item:ClassListing={...input,id:Date.now().toString(),provider:{id:'you',name:'Your Studio',verified:false},image:'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=900',location:'Your neighborhood',distanceMiles:0.5,rating:0,reviewCount:0,createdAt:new Date().toISOString()}; setListings(curr=>[item,...curr]); return item; };
 const applyBoost=(id:string,packageId:AdPackageId)=>setListings(curr=>curr.map(x=>x.id===id?{...x,featured:true,boostPackageId:packageId}:x));
 const value=useMemo(()=>({listings,savedIds,toggleSaved,addListing,applyBoost}),[listings,savedIds]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useListings(){const value=useContext(Context);if(!value)throw new Error('useListings must be used inside ListingsProvider');return value;}
