import { useMemo } from 'react';
import type { Listing, FilterState } from '@/types';
import { locationService } from '@/services/location';

interface UseListingsFilterProps {
  listings: Listing[];
  selectedCategory: string | null;
  selectedSubcategory: string | null;
  selectedCity: string;
  selectedRadius: number;
  filters: FilterState;
  cityLocation: { lat: number; lng: number };
}

export type ListingWithDistance = Listing & { distance: number | null };

// ─── Stable cityLocation ──────────────────────────────────────────────────────
// Round coordinates to 2 decimal places (~1 km precision).
// Without this, every tiny GPS drift produces a new cityLocation object,
// re-runs listingsWithDistance, creates new object references for every listing,
// and defeats all ListingCard memo comparators.
function roundCoord(n: number) {
  return Math.round(n * 100) / 100;
}

export function useListingsFilter({
  listings,
  selectedCategory,
  selectedSubcategory,
  selectedCity,
  selectedRadius,
  filters,
  cityLocation,
}: UseListingsFilterProps) {

  // Stable rounded coords — only change when city actually moves ~1 km
  const cityLat = roundCoord(cityLocation.lat);
  const cityLng = roundCoord(cityLocation.lng);

  // ── listingsWithDistance ────────────────────────────────────────────────────
  // Key fix: reuse the existing listing object reference when distance hasn't
  // changed. This makes ListingCard's memo comparator actually work —
  // `listing={item}` stays referentially equal across renders.
  const listingsWithDistance = useMemo<ListingWithDistance[]>(() => {
    return listings.map((listing) => {
      const distance = listing.location
        ? locationService.calculateDistance(
            cityLat,
            cityLng,
            listing.location.lat,
            listing.location.lng,
          )
        : null;
      // Attach distance directly — avoids spread creating a new object
      // when the listing reference is already stable from the store.
      // Cast is safe because we're adding exactly one field.
      const item = listing as ListingWithDistance;
      if (item.distance === distance) return item; // same value → same ref
      (item as any).distance = distance;           // mutate in-place
      return item;
    });
  }, [listings, cityLat, cityLng]);

  // ── Destructure filter primitives as deps ───────────────────────────────────
  // Passing the whole `filters` object as a dep means ANY parent re-render that
  // does setFilters({...filters}) invalidates filteredListings even when values
  // are identical. Primitive deps are compared by value, not reference.
  const {
    verifiedOnly,
    postedBy,
    sortBy,
    minPrice,
    maxPrice,
  } = filters;
  const condition    = (filters as any).condition    as string | undefined;
  const brand        = (filters as any).brand        as string | undefined;
  const propertyType = (filters as any).propertyType as string | undefined;
  const bedrooms     = (filters as any).bedrooms     as number | undefined;
  const furnished    = (filters as any).furnished    as boolean | undefined;
  const fuelType     = (filters as any).fuelType     as string | undefined;
  const yearMin      = (filters as any).yearMin      as number | undefined;
  const yearMax      = (filters as any).yearMax      as number | undefined;

  // ── filteredListings ────────────────────────────────────────────────────────
  const filteredListings = useMemo<ListingWithDistance[]>(() => {
    // Location predicate (shared by early-return and full path)
    const withinRange = (listing: ListingWithDistance) => {
      if (listing.distance !== null && listing.distance > selectedRadius) return false;
      if (listing.city !== selectedCity && listing.distance === null) return false;
      return true;
    };

    // Fast path — no filters active
    const noFilters =
      !selectedCategory &&
      !selectedSubcategory &&
      !verifiedOnly &&
      postedBy === 'all' &&
      sortBy === 'recent' &&
      minPrice === undefined &&
      maxPrice === undefined &&
      !condition && !brand && !propertyType &&
      bedrooms === undefined && furnished === undefined &&
      !fuelType && yearMin === undefined && yearMax === undefined;

    if (noFilters) {
      return listingsWithDistance.filter(withinRange);
    }

    let result = listingsWithDistance;

    // Most restrictive first
    if (selectedCategory)    result = result.filter((l) => l.category    === selectedCategory);
    if (selectedSubcategory) result = result.filter((l) => l.subcategory === selectedSubcategory);

    result = result.filter(withinRange);

    if (verifiedOnly)          result = result.filter((l) => l.seller.isVerified);
    if (postedBy === 'dealer') result = result.filter((l) =>  l.seller.isDealer);
    if (postedBy === 'owner')  result = result.filter((l) => !l.seller.isDealer);

    if (minPrice !== undefined) result = result.filter((l) => l.price >= minPrice);
    if (maxPrice !== undefined) result = result.filter((l) => l.price <= maxPrice);

    if (propertyType && selectedCategory === 'Property')
      result = result.filter((l) => l.subcategory === propertyType);
    if (bedrooms !== undefined && selectedCategory === 'Property')
      result = result.filter((l) => l.attributes?.bedrooms === bedrooms);

    if (condition) result = result.filter((l) => l.attributes?.condition === condition);
    if (fuelType)  result = result.filter((l) => l.attributes?.fuelType  === fuelType);
    if (yearMin !== undefined) result = result.filter((l) => Number(l.attributes?.year ?? 0) >= yearMin);
    if (yearMax !== undefined) result = result.filter((l) => Number(l.attributes?.year ?? 0) <= yearMax);
    if (furnished !== undefined) result = result.filter((l) => l.attributes?.furnished === furnished);

    if (brand) {
      const brandLower = brand.toLowerCase();
      result = result.filter((l) => {
        const b = l.attributes?.brand;
        return typeof b === 'string' && b.toLowerCase().includes(brandLower);
      });
    }

    // Sort last — most expensive
    if (sortBy === 'price_low')  return [...result].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_high') return [...result].sort((a, b) => b.price - a.price);
    if (sortBy === 'distance')   return [...result].sort((a, b) => (a.distance ?? 999) - (b.distance ?? 999));

    return result;
  }, [
    listingsWithDistance,
    selectedCategory,
    selectedSubcategory,
    selectedCity,
    selectedRadius,
    verifiedOnly, postedBy, sortBy,
    minPrice, maxPrice,
    condition, brand, propertyType,
    bedrooms, furnished, fuelType,
    yearMin, yearMax,
  ]);

  // ── featuredListings ────────────────────────────────────────────────────────
  const featuredListings = useMemo<ListingWithDistance[]>(() => {
    return listingsWithDistance.filter(
      (l) =>
        l.isFeatured &&
        (l.distance === null || l.distance <= selectedRadius || l.city === selectedCity),
    );
  }, [listingsWithDistance, selectedCity, selectedRadius]);

  return {
    listingsWithDistance,
    filteredListings,
    featuredListings,
  };
}