import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, SlidersHorizontal, MapPin, Star, Clock, Shield, MessageCircle,
  Calendar, X, User,
  ArrowLeft, CheckCircle2, Megaphone, GitCompareArrows, Heart, Calculator, Menu
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import BrandLogo from "@/components/BrandLogo";
import DemoPanelNav from "@/components/DemoPanelNav";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLocation, useNavigate } from "react-router-dom";
import ProfessionalProfile from "@/components/ProfessionalProfile";
import BookingPanel from "@/components/BookingPanel";
import ProfessionalMapView from "@/components/ProfessionalMapView";
import DashboardSearchEditor from "@/components/DashboardSearchEditor";
import ServiceRequestModal from "@/components/ServiceRequestModal";
import CompareModal from "@/components/CompareModal";
import CostEstimator from "@/components/CostEstimator";
import EmptyState from "@/components/EmptyState";
import { Checkbox } from "@/components/ui/checkbox";
import { searchClient } from "@/lib/api";
import { getCurrentBrowserPosition, reverseGeocodeCoordinates, toLatLngTuple } from "@/lib/geolocation";
import type { SearchUrgency, SearchWizardDraft } from "@/lib/search-flow";
import { useDirectRequestsStore } from "@/stores/directRequestsStore";
import {
  getCategoryIcon,
  groupAvailabilitySlots,
  mapProfessionalSummaryToMarketplace,
  mapUrgencyForApi,
  normalizeNeighborhood,
  sanitizeSupportedCategoryLabel,
  type MarketplaceProfessional,
} from "@/lib/marketplace";

interface DashboardLocationState extends SearchWizardDraft {
  bookPro?: { id: string } | MarketplaceProfessional;
  openChat?: string;
}

const EMPTY_PROBLEMS: string[] = [];
const DEFAULT_SEARCH_STATE = {
  category: null as string | null,
  problems: EMPTY_PROBLEMS,
  urgency: "" as SearchUrgency,
  location: "",
  locationCoords: null as SearchWizardDraft["locationCoords"],
  searchQuery: "",
};

const isSameDay = (value: string): boolean => {
  const today = new Date();
  const date = new Date(value);
  return (
    today.getFullYear() === date.getFullYear() &&
    today.getMonth() === date.getMonth() &&
    today.getDate() === date.getDate()
  );
};

const normalizeSearchValue = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const buildSearchSummaryLabel = (
  category: string | null | undefined,
  problems: string[],
): string => {
  if (category && problems.length > 0) {
    return `${category} · ${problems[0]}${problems.length > 1 ? ` +${problems.length - 1}` : ""}`;
  }
  if (problems.length > 0) {
    return problems.length > 1 ? `${problems[0]} +${problems.length - 1}` : problems[0];
  }
  return category ?? "";
};

const deriveInitialSearchQuery = (context: SearchWizardDraft | null): string =>
  buildSearchSummaryLabel(sanitizeSupportedCategoryLabel(context?.category) ?? null, context?.problems ?? []) ||
  context?.description?.trim() ||
  "";

const deriveAvailabilityFromUrgency = (urgency?: SearchUrgency): string => {
  if (urgency === "urgent") return "now";
  if (urgency === "soon") return "today";
  return "all";
};

const demoDestinationItems = [
  { label: "Buscar", to: "/search" },
  { label: "Panel usuario", to: "/user" },
  { label: "Panel profesional", to: "/professional" },
  { label: "Panel admin", to: "/admin" },
];

const isAvailableWithinHours = (isoDate?: string, hours = 3): boolean => {
  if (!isoDate) return false;
  const delta = new Date(isoDate).getTime() - Date.now();
  return delta >= 0 && delta <= hours * 60 * 60 * 1000;
};

const getAvailabilityPriority = (
  professional: MarketplaceProfessional,
  availability: string,
): number => {
  if (availability === "now") {
    if (isAvailableWithinHours(professional.nextAvailabilityAt, 3)) return 0;
    if (professional.nextAvailabilityAt && isSameDay(professional.nextAvailabilityAt)) return 1;
    if (professional.nextAvailabilityAt) return 2;
    return 3;
  }

  if (availability === "today") {
    if (professional.nextAvailabilityAt && isSameDay(professional.nextAvailabilityAt)) return 0;
    if (professional.nextAvailabilityAt) return 1;
    return 2;
  }

  return professional.nextAvailabilityAt ? 0 : 1;
};

const getNeighborhoodPriority = (
  professional: MarketplaceProfessional,
  preferredNeighborhood?: string,
): number => {
  if (!preferredNeighborhood) return 0;
  return professional.neighborhood === preferredNeighborhood ? 0 : 1;
};

const DashboardPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const routeState = (location.state as DashboardLocationState | null) ?? null;
  const navigationSeed = useMemo(() => {
    const category = sanitizeSupportedCategoryLabel(routeState?.category) ?? null;
    const problems = routeState?.problems?.filter(Boolean) ?? EMPTY_PROBLEMS;
    const urgency = routeState?.urgency ?? "";
    const normalizedLocation = routeState?.location?.trim() ?? "";
    const locationCoords = routeState?.locationCoords ?? null;
    const searchContext = routeState
      ? {
          category: category ?? undefined,
          problems,
          description: routeState.description,
          urgency,
          location: normalizedLocation,
          locationCoords,
        }
      : null;

    return {
      category,
      problems,
      urgency,
      location: normalizedLocation,
      locationCoords,
      searchQuery: deriveInitialSearchQuery(searchContext),
      routeSelectedProId: routeState?.bookPro?.id ?? routeState?.openChat ?? null,
      shouldOpenBookingFromRoute: Boolean(routeState?.bookPro),
    };
  }, [
    location.key,
    routeState?.bookPro?.id,
    routeState?.category,
    routeState?.description,
    routeState?.location,
    routeState?.locationCoords?.latitude,
    routeState?.locationCoords?.longitude,
    routeState?.openChat,
    routeState?.problems?.join("|"),
    routeState?.urgency,
  ]);
  const routeSelectionAppliedRef = useRef(false);
  const autoLocateAttemptedRef = useRef(false);

  const [selectedPro, setSelectedPro] = useState<MarketplaceProfessional | null>(null);
  const [showBooking, setShowBooking] = useState(false);
  const [searchQuery, setSearchQuery] = useState(navigationSeed.searchQuery);
  const [activeCategory, setActiveCategory] = useState<string | null>(navigationSeed.category);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<string>("relevancia");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200]);
  const [minRating, setMinRating] = useState<number>(0);
  const [maxDistance, setMaxDistance] = useState<number>(10);
  const [availabilityFilter, setAvailabilityFilter] = useState<string>(deriveAvailabilityFromUrgency(navigationSeed.urgency));
  const [urgencyFilter, setUrgencyFilter] = useState<SearchUrgency>(navigationSeed.urgency);
  const [locationFilter, setLocationFilter] = useState(navigationSeed.location);
  const [problemFilters, setProblemFilters] = useState<string[]>(navigationSeed.problems);
  const [showMobilePanel, setShowMobilePanel] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showMobileBookings, setShowMobileBookings] = useState(false);
  const [showMobileDemoMenu, setShowMobileDemoMenu] = useState(false);
  const [showSearchEditor, setShowSearchEditor] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    navigationSeed.locationCoords ? toLatLngTuple(navigationSeed.locationCoords) : null,
  );
  const [draftSearchQuery, setDraftSearchQuery] = useState(navigationSeed.searchQuery);
  const [draftCategory, setDraftCategory] = useState<string | null>(navigationSeed.category);
  const [draftProblems, setDraftProblems] = useState<string[]>(navigationSeed.problems);
  const [draftUrgency, setDraftUrgency] = useState<SearchUrgency>(navigationSeed.urgency);
  const [draftLocation, setDraftLocation] = useState(navigationSeed.location);
  const [draftLocationCoords, setDraftLocationCoords] = useState<SearchWizardDraft["locationCoords"]>(
    navigationSeed.locationCoords,
  );
  const [isDraftLocating, setIsDraftLocating] = useState(false);
  const [draftLocationError, setDraftLocationError] = useState<string | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showEstimator, setShowEstimator] = useState(false);
  const [compareList, setCompareList] = useState<MarketplaceProfessional[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set(["pro-1"]));
  const bookings = useDirectRequestsStore((state) => state.requests);
  const addDirectRequest = useDirectRequestsStore((state) => state.addRequest);

  const categoriesQuery = useQuery({
    queryKey: ["catalog-categories"],
    queryFn: () => searchClient.listCategories(),
  });

  const categories = useMemo(
    () => (categoriesQuery.data ?? []).filter((category) => sanitizeSupportedCategoryLabel(category.label) !== null),
    [categoriesQuery.data],
  );
  const activeCategoryLabel =
    activeCategory && activeCategory !== "Favoritos" ? sanitizeSupportedCategoryLabel(activeCategory) : null;
  const activeApiCategory = activeCategoryLabel && activeCategoryLabel !== "Favoritos"
    ? categories.find((category) => category.label === activeCategoryLabel)
    : undefined;

  const professionalsQuery = useQuery({
    queryKey: [
      "catalog-search",
      activeApiCategory?.id ?? "all",
    ],
    queryFn: async () => {
      const response = await searchClient.searchProfessionals({
        categoryId: activeApiCategory?.id,
      });
      return response.results;
    },
  });

  const professionals = useMemo(
    () =>
      (professionalsQuery.data ?? []).map((professional) =>
        mapProfessionalSummaryToMarketplace(professional, categories),
      ),
    [categories, professionalsQuery.data],
  );

  const availabilityQuery = useQuery({
    queryKey: ["professional-availability", selectedPro?.id],
    enabled: Boolean(selectedPro?.id),
    queryFn: () => searchClient.getAvailability(selectedPro!.id),
  });

  const availabilityDays = useMemo(
    () => (availabilityQuery.data ? groupAvailabilitySlots(availabilityQuery.data) : []),
    [availabilityQuery.data],
  );
  const categoryChips = useMemo(
    () =>
      categories.map((category) => ({
        name: category.label,
        icon: getCategoryIcon(category.label),
      })),
    [categories],
  );

  const baseAvailabilityFromUrgency = deriveAvailabilityFromUrgency(urgencyFilter);
  const derivedSearchQueryLabel = buildSearchSummaryLabel(activeCategory, problemFilters);
  const preferredNeighborhood = useMemo(() => normalizeNeighborhood(locationFilter), [locationFilter]);
  const appliedFilterCount = useMemo(
    () =>
      [
        Boolean(activeCategory),
        Boolean(locationFilter),
        Boolean(urgencyFilter),
        problemFilters.length > 0,
        priceRange[0] !== 0 || priceRange[1] !== 200,
        minRating > 0,
        maxDistance < 10,
        availabilityFilter !== baseAvailabilityFromUrgency,
      ].filter(Boolean).length,
    [activeCategory, availabilityFilter, baseAvailabilityFromUrgency, locationFilter, maxDistance, minRating, priceRange, problemFilters.length, urgencyFilter],
  );

  const handleBookingCreated = useCallback((professional: MarketplaceProfessional, date: string, time: string, description?: string) => {
    addDirectRequest({
      professionalId: professional.id,
      professionalName: professional.name,
      professionalInitials: professional.avatar,
      specialty: professional.specialty,
      customerName: "Alejandro Ruiz",
      customerInitials: "AR",
      customerArea: locationFilter.trim() || professional.neighborhood || "Barcelona",
      date,
      time,
      description,
    });
  }, [addDirectRequest, locationFilter]);

  const toggleCompare = (pro: MarketplaceProfessional, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompareList((prev) =>
      prev.find((p) => p.id === pro.id)
        ? prev.filter((p) => p.id !== pro.id)
        : prev.length < 3 ? [...prev, pro] : prev
    );
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleLocateUser = useCallback(() => {
    void getCurrentBrowserPosition()
      .then((coordinates) => {
        setUserLocation(toLatLngTuple(coordinates));
      })
      .catch(() => {
        // Keep current center if permissions are denied or unavailable.
      });
  }, []);

  const syncSearchDraftFromActive = useCallback(() => {
    setDraftSearchQuery(searchQuery);
    setDraftCategory(activeCategory === "Favoritos" ? null : sanitizeSupportedCategoryLabel(activeCategory));
    setDraftProblems(problemFilters);
    setDraftUrgency(urgencyFilter);
    setDraftLocation(locationFilter);
    setDraftLocationCoords(userLocation ? { latitude: userLocation[0], longitude: userLocation[1] } : null);
    setDraftLocationError(null);
  }, [activeCategory, locationFilter, problemFilters, searchQuery, urgencyFilter, userLocation]);

  const openSearchEditor = useCallback(() => {
    syncSearchDraftFromActive();
    setShowFilters(false);
    setShowMobileFilters(false);
    setShowSearchEditor(true);
  }, [syncSearchDraftFromActive]);

  const closeSearchEditor = useCallback(() => {
    setShowSearchEditor(false);
    setDraftLocationError(null);
  }, []);

  const handleDraftUseCurrentLocation = useCallback(() => {
    setIsDraftLocating(true);
    setDraftLocationError(null);
    setDraftLocation("");
    void getCurrentBrowserPosition()
      .then(async (coordinates) => {
        setDraftLocationCoords(coordinates);
        try {
          const detectedLocation = await reverseGeocodeCoordinates(coordinates);
          setDraftLocation(detectedLocation);
        } catch {
          setDraftLocation("Ubicación actual");
        }
      })
      .catch(() => {
        setDraftLocationCoords(null);
        setDraftLocationError("No pudimos acceder a tu ubicación. Revisa los permisos del navegador.");
      })
      .finally(() => {
        setIsDraftLocating(false);
      });
  }, []);

  const handleDraftLocationChange = useCallback((value: string) => {
    setDraftLocation(value);
    setDraftLocationCoords(null);
    setDraftLocationError(null);
  }, []);

  const handleSelectPopularLocation = useCallback((value: string) => {
    setDraftLocation(value);
    setDraftLocationCoords(null);
    setDraftLocationError(null);
  }, []);

  const handleDraftCategoryChange = useCallback((nextCategory: string) => {
    const sanitizedCategory = sanitizeSupportedCategoryLabel(nextCategory);
    if (!sanitizedCategory) {
      return;
    }
    setDraftCategory(sanitizedCategory);
    setDraftProblems([]);
    setDraftUrgency("");
    setDraftLocation("");
    setDraftLocationCoords(null);
    setDraftLocationError(null);
  }, []);

  const toggleDraftProblem = useCallback((problem: string) => {
    setDraftProblems((prev) =>
      prev.includes(problem)
        ? prev.filter((item) => item !== problem)
        : [...prev, problem],
    );
  }, []);

  const handleSearchEditorSubmit = useCallback(() => {
    const nextLocation = draftLocation.trim();
    const nextCategory = sanitizeSupportedCategoryLabel(draftCategory);
    const nextDerivedLabel = buildSearchSummaryLabel(nextCategory, draftProblems);
    const trimmedDraftQuery = draftSearchQuery.trim();
    const keepDerivedLabel =
      normalizeSearchValue(searchQuery) === normalizeSearchValue(derivedSearchQueryLabel) &&
      normalizeSearchValue(trimmedDraftQuery) === normalizeSearchValue(searchQuery);

    setSearchQuery(keepDerivedLabel ? nextDerivedLabel : trimmedDraftQuery || nextDerivedLabel);
    setActiveCategory(nextCategory);
    setProblemFilters(draftProblems);
    setUrgencyFilter(draftUrgency);
    setAvailabilityFilter(deriveAvailabilityFromUrgency(draftUrgency));
    setLocationFilter(nextLocation);
    if (draftLocationCoords) {
      setUserLocation(toLatLngTuple(draftLocationCoords));
    }
    setShowSearchEditor(false);
  }, [derivedSearchQueryLabel, draftCategory, draftLocation, draftLocationCoords, draftProblems, draftSearchQuery, draftUrgency, searchQuery]);

  const handleResetToBaseResults = useCallback(() => {
    setSearchQuery(DEFAULT_SEARCH_STATE.searchQuery);
    setActiveCategory(DEFAULT_SEARCH_STATE.category);
    setProblemFilters(DEFAULT_SEARCH_STATE.problems);
    setUrgencyFilter(DEFAULT_SEARCH_STATE.urgency);
    setAvailabilityFilter(deriveAvailabilityFromUrgency(DEFAULT_SEARCH_STATE.urgency));
    setLocationFilter(DEFAULT_SEARCH_STATE.location);
    setDraftSearchQuery(DEFAULT_SEARCH_STATE.searchQuery);
    setDraftCategory(DEFAULT_SEARCH_STATE.category);
    setDraftProblems(DEFAULT_SEARCH_STATE.problems);
    setDraftUrgency(DEFAULT_SEARCH_STATE.urgency);
    setDraftLocation(DEFAULT_SEARCH_STATE.location);
    setDraftLocationCoords(DEFAULT_SEARCH_STATE.locationCoords);
    setDraftLocationError(null);
    setPriceRange([0, 200]);
    setMinRating(0);
    setMaxDistance(10);
    setSortBy("relevancia");
    setShowFilters(false);
    setShowMobileFilters(false);
    setShowSearchEditor(false);
    setSelectedPro(null);
    setShowBooking(false);
    setShowMobilePanel(false);
  }, []);

  useEffect(() => {
    if (navigationSeed.locationCoords) {
      setUserLocation(toLatLngTuple(navigationSeed.locationCoords));
      return;
    }
    if (autoLocateAttemptedRef.current) {
      return;
    }
    autoLocateAttemptedRef.current = true;
    handleLocateUser();
  }, [handleLocateUser, navigationSeed.locationCoords]);

  useEffect(() => {
    if (routeSelectionAppliedRef.current || !navigationSeed.routeSelectedProId || professionals.length === 0) return;
    const professional = professionals.find((candidate) => candidate.id === navigationSeed.routeSelectedProId);
    routeSelectionAppliedRef.current = true;
    if (!professional) return;
    setSelectedPro(professional);
    setShowBooking(navigationSeed.shouldOpenBookingFromRoute);
    if (isMobile) setShowMobilePanel(true);
  }, [isMobile, navigationSeed.routeSelectedProId, navigationSeed.shouldOpenBookingFromRoute, professionals]);

  useEffect(() => {
    setActiveCategory(navigationSeed.category);
    setSearchQuery(navigationSeed.searchQuery);
    setUrgencyFilter(navigationSeed.urgency);
    setLocationFilter(navigationSeed.location);
    setProblemFilters(navigationSeed.problems);
    setAvailabilityFilter(deriveAvailabilityFromUrgency(navigationSeed.urgency));
    setDraftSearchQuery(navigationSeed.searchQuery);
    setDraftCategory(navigationSeed.category);
    setDraftProblems(navigationSeed.problems);
    setDraftUrgency(navigationSeed.urgency);
    setDraftLocation(navigationSeed.location);
    setDraftLocationCoords(navigationSeed.locationCoords);
    setDraftLocationError(null);
    setShowSearchEditor(false);
    setShowFilters(false);
    setShowMobileFilters(false);
    if (!navigationSeed.routeSelectedProId) {
      setSelectedPro(null);
      setShowBooking(false);
      setShowMobilePanel(false);
    }
    routeSelectionAppliedRef.current = false;
  }, [navigationSeed]);

  useEffect(() => {
    if (!selectedPro) return;
    if (professionals.some((professional) => professional.id === selectedPro.id)) return;
    setSelectedPro(null);
    setShowBooking(false);
    if (isMobile) setShowMobilePanel(false);
  }, [isMobile, professionals, selectedPro]);

  useEffect(() => {
    if (!selectedPro) return;
    const refreshedProfessional = professionals.find((professional) => professional.id === selectedPro.id);
    if (!refreshedProfessional) return;
    if (
      refreshedProfessional.specialty === selectedPro.specialty &&
      refreshedProfessional.available === selectedPro.available &&
      refreshedProfessional.rate === selectedPro.rate &&
      refreshedProfessional.distance === selectedPro.distance &&
      refreshedProfessional.headline === selectedPro.headline
    ) {
      return;
    }
    setSelectedPro(refreshedProfessional);
  }, [professionals, selectedPro]);

  const sortedPros = useMemo(() => {
    const filteredPros = professionals.filter((professional) => {
      const effectiveSearchQuery =
        normalizeSearchValue(searchQuery) === normalizeSearchValue(derivedSearchQueryLabel)
          ? ""
          : searchQuery;
      const normalizedSearch = normalizeSearchValue(effectiveSearchQuery);
      const searchTokens = normalizedSearch.split(/\s+/).filter((token) => token.length > 2);
      const searchableText = normalizeSearchValue(
        `${professional.name} ${professional.specialty} ${professional.headline} ${professional.neighborhood} ${professional.district}`,
      );
      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch) ||
        searchTokens.some((token) => searchableText.includes(token));
      const matchesCategory =
        !activeCategory ||
        (activeCategory === "Favoritos"
          ? favoriteIds.has(professional.id)
          : professional.specialty === activeCategory);
      const matchesPrice = professional.rate >= priceRange[0] && professional.rate <= priceRange[1];
      const matchesRating = professional.rating >= minRating;
      const matchesDistance = professional.distanceKm <= maxDistance;

      return matchesSearch && matchesCategory && matchesPrice && matchesRating && matchesDistance;
    });

    return filteredPros.sort((left, right) => {
      const leftNeighborhoodPriority = getNeighborhoodPriority(left, preferredNeighborhood);
      const rightNeighborhoodPriority = getNeighborhoodPriority(right, preferredNeighborhood);
      if (leftNeighborhoodPriority !== rightNeighborhoodPriority) {
        return leftNeighborhoodPriority - rightNeighborhoodPriority;
      }

      const leftAvailabilityPriority = getAvailabilityPriority(left, availabilityFilter);
      const rightAvailabilityPriority = getAvailabilityPriority(right, availabilityFilter);
      if (leftAvailabilityPriority !== rightAvailabilityPriority) {
        return leftAvailabilityPriority - rightAvailabilityPriority;
      }

      if (sortBy === "precio") return left.rate - right.rate;
      if (sortBy === "puntuacion") return right.rating - left.rating;
      if (sortBy === "distancia") return left.distanceKm - right.distanceKm;

      if (left.distanceKm !== right.distanceKm) {
        return left.distanceKm - right.distanceKm;
      }
      return right.reviews - left.reviews;
    });
  }, [
    activeCategory,
    availabilityFilter,
    derivedSearchQueryLabel,
    favoriteIds,
    maxDistance,
    minRating,
    preferredNeighborhood,
    priceRange,
    professionals,
    searchQuery,
    sortBy,
  ]);
  const displayedSearchQuery = showSearchEditor ? draftSearchQuery : searchQuery;

  const handleSelectPro = (pro: MarketplaceProfessional) => {
    setShowMobileDemoMenu(false);
    setShowMobileBookings(false);
    setSelectedPro(pro);
    setShowBooking(false);
    if (isMobile) setShowMobilePanel(true);
  };

  const handleClosePanel = () => {
    setSelectedPro(null);
    setShowBooking(false);
    if (isMobile) setShowMobilePanel(false);
  };

  const renderSearchEditor = (mobile = false) => (
    <DashboardSearchEditor
      isLocating={isDraftLocating}
      isMobile={mobile}
      location={draftLocation}
      locationError={draftLocationError}
      onClose={closeSearchEditor}
      onLocationChange={handleDraftLocationChange}
      onRequestCurrentLocation={handleDraftUseCurrentLocation}
      onSearchAgain={handleSearchEditorSubmit}
      onSelectCategory={handleDraftCategoryChange}
      onSelectPopularLocation={handleSelectPopularLocation}
      onSelectUrgency={setDraftUrgency}
      onToggleProblem={toggleDraftProblem}
      selectedCategory={draftCategory}
      selectedProblems={draftProblems}
      selectedUrgency={draftUrgency}
    />
  );

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Nav */}
      <header className="h-14 md:h-16 border-b border-border bg-card flex items-center px-4 md:px-6 gap-3 md:gap-4 shrink-0">
        <button onClick={() => navigate("/")} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground md:hidden">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 md:hidden">
          <BrandLogo imageClassName="h-6 w-6" textClassName="text-sm" />
        </div>
        <div className="hidden md:flex items-center gap-3">
          <BrandLogo imageClassName="h-7 w-7" />
        </div>
        <div className="flex-1" />
        <button
          onClick={() => setShowMobileDemoMenu((prev) => !prev)}
          className="rounded-lg border border-border bg-background p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:hidden"
          aria-label="Abrir menú de demo"
        >
          {showMobileDemoMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
        <DemoPanelNav className="hidden md:flex" compact />
      </header>

      <AnimatePresence>
        {isMobile && showMobileDemoMenu && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="border-b border-border bg-card px-4 py-3 md:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {demoDestinationItems.map((item) => (
                <Button
                  key={item.to}
                  variant={location.pathname === item.to ? "default" : "outline"}
                  size="sm"
                  className="justify-start rounded-xl"
                  onClick={() => {
                    setShowMobileDemoMenu(false);
                    navigate(item.to);
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex overflow-hidden relative">
        {/* MOBILE LAYOUT: Map full + floating elements */}
        {isMobile && (
          <>
            {/* Full-screen map */}
            <div className="absolute inset-0 z-0">
              <ProfessionalMapView
                professionals={sortedPros}
                selectedPro={selectedPro}
                onSelectPro={handleSelectPro}
                userLocation={userLocation}
                onLocateUser={handleLocateUser}
              />
            </div>

            {/* Floating search bar */}
            <div className="absolute top-3 left-3 right-3 z-10 space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar servicios..."
                    value={displayedSearchQuery}
                    onClick={openSearchEditor}
                    onChange={(e) => setDraftSearchQuery(e.target.value)}
                    className="pl-10 h-10 bg-card/95 backdrop-blur-md border-border/60 rounded-xl shadow-lg text-sm"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="relative h-10 w-10 shrink-0 bg-card/95 backdrop-blur-md border-border/60 shadow-lg rounded-xl"
                  onClick={() => {
                    setShowSearchEditor(false);
                    setShowMobileFilters(!showMobileFilters);
                  }}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {appliedFilterCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-primary-foreground">
                      {appliedFilterCount}
                    </span>
                  )}
                </Button>
              </div>

              <AnimatePresence>
                {showSearchEditor && (
                  renderSearchEditor(true)
                )}
              </AnimatePresence>

              {/* Category chips */}
              {!showSearchEditor && (
                <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
                <button
                  onClick={() => setActiveCategory(activeCategory === "Favoritos" ? null : "Favoritos")}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shadow-md transition-all ${
                    activeCategory === "Favoritos"
                      ? "bg-destructive text-destructive-foreground"
                      : "bg-card/95 backdrop-blur-md text-muted-foreground border border-border/60"
                  }`}
                >
                  <Heart className={`w-3 h-3 ${activeCategory === "Favoritos" ? "fill-destructive-foreground" : ""}`} />
                  Favoritos
                </button>
                {categoryChips.map((cat) => (
                  <button
                    key={cat.name}
                    onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shadow-md transition-all ${
                      activeCategory === cat.name
                        ? "bg-primary text-primary-foreground"
                        : "bg-card/95 backdrop-blur-md text-muted-foreground border border-border/60"
                    }`}
                  >
                    <cat.icon className="w-3 h-3" />
                    {cat.name}
                  </button>
                ))}
                </div>
              )}

              {professionalsQuery.isLoading && (
                <div className="rounded-xl bg-card/95 backdrop-blur-md border border-border/60 px-3 py-2 text-[11px] text-muted-foreground shadow-lg">
                  Cargando profesionales publicados…
                </div>
              )}
              {professionalsQuery.isError && (
                <div className="rounded-xl bg-card/95 backdrop-blur-md border border-destructive/20 px-3 py-2 text-[11px] text-destructive shadow-lg">
                  No se pudieron cargar los resultados del backend.
                </div>
              )}

              {/* Mobile filters dropdown */}
              <AnimatePresence>
                {showMobileFilters && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="bg-card/95 backdrop-blur-md rounded-xl border border-border/60 shadow-lg p-3 space-y-3"
                  >
                    <div>
                      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Ordenar por</label>
                      <div className="flex gap-1.5 flex-wrap">
                        {["relevancia", "precio", "puntuacion", "distancia"].map((s) => (
                          <button
                            key={s}
                            onClick={() => setSortBy(s)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition-colors ${
                              sortBy === s ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Price range mobile */}
                    <div>
                      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                        Precio: {priceRange[0]}€ — {priceRange[1]}€
                      </label>
                      <Slider min={0} max={200} step={5} value={priceRange} onValueChange={(val) => setPriceRange(val as [number, number])} />
                    </div>

                    {/* Rating mobile */}
                    <div>
                      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                        Calificación: {minRating > 0 ? `${minRating}+` : "Todas"}
                      </label>
                      <div className="flex gap-1 flex-wrap">
                        {[0, 4.0, 4.5, 4.8].map((r) => (
                          <button
                            key={r}
                            onClick={() => setMinRating(r)}
                            className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors ${
                              minRating === r ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                            }`}
                          >
                            {r === 0 ? "Todas" : `★ ${r}+`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Distance mobile */}
                    <div>
                      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                        Distancia: {maxDistance} km
                      </label>
                      <Slider min={0.5} max={10} step={0.5} value={[maxDistance]} onValueChange={(val) => setMaxDistance(val[0])} />
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowRequestModal(true)}
                        className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-lg bg-primary/10 text-primary text-[11px] font-semibold"
                      >
                        <Megaphone className="w-3.5 h-3.5" /> Publicar solicitud
                      </button>
                      <button
                        onClick={() => setShowEstimator(true)}
                        className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-lg bg-secondary text-muted-foreground text-[11px] font-semibold"
                      >
                        <Calculator className="w-3.5 h-3.5" /> Estimar costo
                      </button>
                    </div>

                    <button
                      onClick={() => { setPriceRange([0, 200]); setMinRating(0); setMaxDistance(10); setAvailabilityFilter("all"); setSortBy("relevancia"); }}
                      className="w-full text-[10px] text-primary hover:underline font-medium"
                    >
                      Limpiar filtros
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile results sheet */}
            {!showMobilePanel && sortedPros.length > 0 && (
              <div className="absolute bottom-4 left-3 right-3 z-10">
                <div className="rounded-2xl bg-card/95 backdrop-blur-md border border-border/60 shadow-xl overflow-hidden">
                  <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border/60">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {sortedPros.length} profesionales disponibles
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Toca una tarjeta para ver perfil y agendar.
                      </p>
                    </div>
                    {activeCategory && (
                      <Badge variant="secondary" className="rounded-full text-[10px]">
                        {activeCategory}
                      </Badge>
                    )}
                  </div>
                  <div className="max-h-[34vh] overflow-y-auto p-3 space-y-2">
                  {sortedPros.map((pro) => (
                    <motion.div
                      key={pro.id}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className={`rounded-2xl bg-card border p-3.5 cursor-pointer transition-all ${
                        selectedPro?.id === pro.id
                          ? "border-primary/40 ring-2 ring-primary/20"
                          : "border-border/60"
                      }`}
                      onClick={() => handleSelectPro(pro)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                          {pro.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <h3 className="font-heading font-semibold text-foreground text-sm truncate">{pro.name}</h3>
                            {pro.verified && <Shield className="w-3.5 h-3.5 text-success shrink-0" />}
                          </div>
                          <p className="text-[11px] text-muted-foreground">{pro.specialty}</p>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                            <span className="flex items-center gap-0.5">
                              <Star className="w-3 h-3 text-warning fill-warning" />
                              {pro.rating}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-3 h-3" />
                              {pro.distance}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <Clock className="w-3 h-3" />
                              {pro.available}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <button onClick={(e) => toggleFavorite(pro.id, e)} className="p-0.5">
                            <Heart className={`w-4 h-4 transition-colors ${
                              favoriteIds.has(pro.id) ? "text-destructive fill-destructive" : "text-muted-foreground"
                            }`} />
                          </button>
                          <div>
                            <span className="text-base font-heading font-bold text-primary">{pro.rate}€</span>
                            <span className="text-[10px] text-muted-foreground"> desde</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                </div>
              </div>
            )}
            {!showMobilePanel && !professionalsQuery.isLoading && !professionalsQuery.isError && sortedPros.length === 0 && (
              <div className="absolute bottom-4 left-3 right-3 z-10">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-card/95 backdrop-blur-md border border-border/60 shadow-xl p-4"
                >
                  <p className="font-heading font-semibold text-foreground text-sm mb-1">
                    Ajustemos la búsqueda
                  </p>
                  <p className="text-xs text-muted-foreground mb-3">
                    No vemos coincidencias con estos filtros. Puedes volver al recorrido base o publicar una solicitud.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 h-9 text-xs" onClick={handleResetToBaseResults}>
                      Ver resultados base
                    </Button>
                    <Button className="flex-1 h-9 text-xs gap-1.5" onClick={() => setShowRequestModal(true)}>
                      <Megaphone className="w-3.5 h-3.5" />
                      Publicar solicitud
                    </Button>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Mobile bookings floating pill */}
            {bookings.length > 0 && !showMobilePanel && (
              <button
                onClick={() => setShowMobileBookings(!showMobileBookings)}
                className="absolute bottom-[320px] right-3 z-10 flex items-center gap-1.5 px-3 py-2 rounded-full bg-card/95 backdrop-blur-md border border-border/60 shadow-lg"
              >
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span className="text-[11px] font-semibold text-foreground">{bookings.length} solicitud{bookings.length > 1 ? "es" : ""}</span>
                {bookings.some((b) => b.status === "pendiente") && (
                  <span className="w-2 h-2 rounded-full bg-warning animate-pulse" />
                )}
              </button>
            )}

            {/* Mobile bookings overlay */}
            <AnimatePresence>
              {showMobileBookings && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="absolute bottom-[360px] right-3 z-20 w-72 bg-card/95 backdrop-blur-md rounded-xl border border-border/60 shadow-xl p-3 max-h-48 overflow-y-auto"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-foreground">Solicitudes directas</span>
                    <button onClick={() => setShowMobileBookings(false)} className="p-0.5 rounded text-muted-foreground hover:bg-secondary">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {bookings.map((booking) => {
                      const stConfig = {
                        pendiente: { label: "Pendiente", color: "bg-warning/10 text-warning border-warning/20" },
                        aceptada: { label: "Aceptada", color: "bg-success/10 text-success border-success/20" },
                        rechazada: { label: "Rechazada", color: "bg-destructive/10 text-destructive border-destructive/20" },
                      };
                      const stc = stConfig[booking.status];
                      return (
                        <div key={booking.id} className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
                          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-[10px] shrink-0">
                            {booking.professionalInitials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-medium text-foreground truncate">{booking.professionalName}</p>
                            <p className="text-[9px] text-muted-foreground">{booking.date} · {booking.time}</p>
                          </div>
                          <Badge className={`text-[8px] px-1 py-0 ${stc.color}`}>{stc.label}</Badge>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Mobile profile/booking overlay */}
            <AnimatePresence mode="wait">
              {selectedPro && !showBooking && showMobilePanel && (
                <motion.div
                  key="profile"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="fixed inset-0 z-50 bg-card overflow-y-auto"
                >
                  <ProfessionalProfile
                    professional={selectedPro}
                    availabilityDays={availabilityDays}
                    availabilityLoading={availabilityQuery.isLoading}
                    onClose={handleClosePanel}
                    onBook={() => setShowBooking(true)}
                  />
                </motion.div>
              )}
              {selectedPro && showBooking && showMobilePanel && (
                <motion.div
                  key="booking"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="fixed inset-0 z-50 bg-card overflow-y-auto"
                >
                  <BookingPanel
                    professional={selectedPro}
                    availabilityDays={availabilityDays}
                    onBack={() => setShowBooking(false)}
                    onClose={handleClosePanel}
                    onBookingCreated={handleBookingCreated}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {/* DESKTOP LAYOUT: Sidebar + Map + Panel */}
        {!isMobile && (
          <>
            {/* Left sidebar */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="w-[380px] border-r border-border bg-card flex flex-col shrink-0"
            >
              {/* Search */}
              <div className="p-4 border-b border-border space-y-3">
                <div className="relative flex items-center gap-2">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar servicios..."
                      value={displayedSearchQuery}
                      onClick={openSearchEditor}
                      onChange={(e) => setDraftSearchQuery(e.target.value)}
                      className="pl-10 h-11 bg-secondary border-0 rounded-lg"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="relative h-11 w-11 shrink-0"
                    onClick={() => {
                      setShowSearchEditor(false);
                      setShowFilters(!showFilters);
                    }}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    {appliedFilterCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
                        {appliedFilterCount}
                      </span>
                    )}
                  </Button>
                </div>

                <AnimatePresence>
                  {showSearchEditor && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="pt-1">
                        {renderSearchEditor(false)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Categories */}
                {!showSearchEditor && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    <button
                      onClick={() => setActiveCategory(activeCategory === "Favoritos" ? null : "Favoritos")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                        activeCategory === "Favoritos"
                          ? "bg-destructive text-destructive-foreground"
                          : "bg-secondary text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${activeCategory === "Favoritos" ? "fill-destructive-foreground" : ""}`} />
                      Favoritos ({favoriteIds.size})
                    </button>
                    {categoryChips.map((cat) => (
                      <button
                        key={cat.name}
                        onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                          activeCategory === cat.name
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        <cat.icon className="w-3.5 h-3.5" />
                        {cat.name}
                      </button>
                    ))}
                    <button
                      onClick={() => setShowEstimator(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all bg-secondary text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      Estimar costo
                    </button>
                  </div>
                )}

                {/* Filters panel */}
                <AnimatePresence>
                  {showFilters && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2 space-y-4">
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Ordenar por</label>
                          <div className="flex gap-2 flex-wrap">
                            {["relevancia", "precio", "puntuacion", "distancia"].map((s) => (
                              <button
                                key={s}
                                onClick={() => setSortBy(s)}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                                  sortBy === s ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-accent"
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Price range */}
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                            Precio: {priceRange[0]}€ — {priceRange[1]}€
                          </label>
                          <Slider
                            min={0}
                            max={200}
                            step={5}
                            value={priceRange}
                            onValueChange={(val) => setPriceRange(val as [number, number])}
                            className="mt-2"
                          />
                        </div>

                        {/* Min rating */}
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                            Calificación mínima: {minRating > 0 ? `${minRating}+` : "Todas"}
                          </label>
                          <div className="flex gap-1.5">
                            {[0, 4.0, 4.5, 4.8].map((r) => (
                              <button
                                key={r}
                                onClick={() => setMinRating(r)}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                  minRating === r ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-accent"
                                }`}
                              >
                                {r === 0 ? "Todas" : <><Star className="w-3 h-3 fill-current" />{r}+</>}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Max distance */}
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                            Distancia máxima: {maxDistance} km
                          </label>
                          <Slider
                            min={0.5}
                            max={10}
                            step={0.5}
                            value={[maxDistance]}
                            onValueChange={(val) => setMaxDistance(val[0])}
                            className="mt-2"
                          />
                        </div>

                        {/* Availability */}
                        <div>
                          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Disponibilidad</label>
                          <div className="flex gap-1.5 flex-wrap">
                            {[
                              { key: "all", label: "Todas" },
                              { key: "now", label: "Ahora" },
                              { key: "today", label: "Hoy" },
                            ].map((opt) => (
                              <button
                                key={opt.key}
                                onClick={() => setAvailabilityFilter(opt.key)}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                  availabilityFilter === opt.key ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-accent"
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Reset filters */}
                        <button
                          onClick={() => { setPriceRange([0, 200]); setMinRating(0); setMaxDistance(10); setAvailabilityFilter("all"); setSortBy("relevancia"); }}
                          className="w-full text-xs text-primary hover:underline font-medium py-1"
                        >
                          Limpiar todos los filtros
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* CTA */}
              <div className="px-3 pt-2">
                <button
                  onClick={() => setShowRequestModal(true)}
                  className="w-full p-3 rounded-xl border border-dashed border-primary/30 bg-primary/[0.03] hover:bg-primary/[0.06] transition-colors flex items-center gap-3 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                    <Megaphone className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-foreground">Publicar solicitud</p>
                    <p className="text-[10px] text-muted-foreground">¿No encuentras? Publica lo que necesitas</p>
                  </div>
                </button>
              </div>

              {/* My Bookings */}
              <AnimatePresence>
                {bookings.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="px-3 pb-2"
                  >
                    <div className="p-3 text-xs text-muted-foreground font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Solicitudes directas ({bookings.length})
                    </div>
                    <div className="space-y-1.5">
                      {bookings.map((booking) => {
                        const statusCfg = {
                          pendiente: { label: "Pendiente", color: "bg-warning/10 text-warning border-warning/20" },
                          aceptada: { label: "Aceptada", color: "bg-success/10 text-success border-success/20" },
                          rechazada: { label: "Rechazada", color: "bg-destructive/10 text-destructive border-destructive/20" },
                        };
                        const st = statusCfg[booking.status];
                        return (
                          <motion.div
                            key={booking.id}
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="p-3 rounded-xl bg-accent/50 border border-border/60 flex items-center gap-3"
                          >
                            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xs shrink-0">
                              {booking.professionalInitials}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-foreground truncate">{booking.professionalName}</p>
                              <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-2.5 h-2.5" />
                                {booking.date} · {booking.time}
                              </p>
                            </div>
                            <Badge className={`text-[10px] px-1.5 py-0.5 ${st.color}`}>
                              {booking.status === "pendiente" && (
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-warning animate-pulse mr-1" />
                              )}
                              {booking.status === "aceptada" && (
                                <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                              )}
                              {st.label}
                            </Badge>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Results */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-3 text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  {professionalsQuery.isLoading ? "Cargando resultados" : `${sortedPros.length} profesionales encontrados`}
                </div>
                {professionalsQuery.isError && (
                  <div className="text-center py-10 px-4">
                    <Search className="w-10 h-10 text-destructive/40 mx-auto mb-3" />
                    <p className="font-heading font-semibold text-foreground mb-1">Error de conexión</p>
                    <p className="text-sm text-muted-foreground mb-4">La búsqueda no pudo cargar datos del backend.</p>
                  </div>
                )}
                {!professionalsQuery.isLoading && !professionalsQuery.isError && sortedPros.length === 0 && (
                  <EmptyState
                    icon={Search}
                    title="Ajustemos la búsqueda"
                    description="No vemos coincidencias con estos filtros. Puedes limpiar el refinamiento y volver al recorrido base de la demo."
                    actionLabel="Ver resultados base"
                    onAction={handleResetToBaseResults}
                    secondaryLabel="Publicar solicitud"
                    onSecondary={() => setShowRequestModal(true)}
                  />
                )}
                {professionalsQuery.isLoading && (
                  <div className="px-4 pb-4 text-sm text-muted-foreground">
                    Consultando profesionales listados y disponibilidad publicada…
                  </div>
                )}
                <div className="space-y-1 px-2 pb-4">
                  {sortedPros.map((pro) => (
                    <motion.div
                      key={pro.id}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => handleSelectPro(pro)}
                      className={`p-4 rounded-xl cursor-pointer transition-all ${
                        selectedPro?.id === pro.id
                          ? "bg-accent border border-primary/20 shadow-elegant"
                          : "hover:bg-secondary"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="pt-1 shrink-0" onClick={(e) => toggleCompare(pro, e)}>
                          <Checkbox
                            checked={!!compareList.find((p) => p.id === pro.id)}
                            className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                          />
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                          {pro.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <h3 className="font-heading font-semibold text-foreground text-sm truncate">{pro.name}</h3>
                            {pro.verified && <Shield className="w-3.5 h-3.5 text-success shrink-0" />}
                          </div>
                          <p className="text-xs text-muted-foreground mb-1">{pro.specialty}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                            <span className="flex items-center gap-1"><Star className="w-3 h-3 text-warning fill-warning" />{pro.rating}</span>
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{pro.available}</span>
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{pro.distance}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <button onClick={(e) => toggleFavorite(pro.id, e)} className="p-1 rounded-md hover:bg-secondary transition-colors">
                            <Heart className={`w-4 h-4 transition-colors ${
                              favoriteIds.has(pro.id) ? "text-destructive fill-destructive" : "text-muted-foreground"
                            }`} />
                          </button>
                          <div className="text-right">
                            <span className="text-lg font-heading font-bold text-primary">{pro.rate}€</span>
                            <span className="text-xs text-muted-foreground"> desde</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Map area */}
            <div className="flex-1 relative">
              <ProfessionalMapView
                professionals={sortedPros}
                selectedPro={selectedPro}
                onSelectPro={handleSelectPro}
                userLocation={userLocation}
                onLocateUser={handleLocateUser}
              />
            </div>

            {/* Right Panel */}
            <AnimatePresence mode="wait">
              {selectedPro && !showBooking && (
                <motion.div
                  key="profile"
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 50, opacity: 0 }}
                  className="w-[360px] shrink-0 border-l border-border bg-card overflow-y-auto"
                >
                  <ProfessionalProfile
                    professional={selectedPro}
                    availabilityDays={availabilityDays}
                    availabilityLoading={availabilityQuery.isLoading}
                    onClose={handleClosePanel}
                    onBook={() => setShowBooking(true)}
                  />
                </motion.div>
              )}
              {selectedPro && showBooking && (
                <motion.div
                  key="booking"
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 50, opacity: 0 }}
                  className="w-[360px] shrink-0 border-l border-border bg-card overflow-y-auto"
                >
                  <BookingPanel
                    professional={selectedPro}
                    availabilityDays={availabilityDays}
                    onBack={() => setShowBooking(false)}
                    onClose={handleClosePanel}
                    onBookingCreated={handleBookingCreated}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* Floating compare bar */}
      <AnimatePresence>
        {compareList.length >= 2 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-card border border-border rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3"
          >
            <div className="flex items-center gap-2">
              <GitCompareArrows className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">{compareList.length} seleccionados</span>
            </div>
            <div className="flex -space-x-2">
              {compareList.map((pro) => (
                <div key={pro.id} className="w-8 h-8 rounded-full bg-primary/10 border-2 border-card flex items-center justify-center text-primary text-xs font-bold">
                  {pro.avatar}
                </div>
              ))}
            </div>
            <Button size="sm" variant="hero" className="gap-1.5" onClick={() => setShowCompare(true)}>
              Comparar
            </Button>
            <button onClick={() => setCompareList([])} className="p-1 rounded-md hover:bg-secondary text-muted-foreground">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <ServiceRequestModal
        open={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        defaultCategory={activeCategory === "Favoritos" ? null : activeCategory}
      />

      <CostEstimator
        open={showEstimator}
        onClose={() => setShowEstimator(false)}
        onSearchPros={(category) => setActiveCategory(sanitizeSupportedCategoryLabel(category))}
      />

      <AnimatePresence>
        {showCompare && (
          <CompareModal
            professionals={compareList}
            onClose={() => setShowCompare(false)}
            onSelect={(pro) => { handleSelectPro(pro); setCompareList([]); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardPage;
