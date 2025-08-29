import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';

import PropertyCard from './components/PropertyCard';
import FilterPanel from './components/FilterPanel';
import MapView from './components/MapView';
import SortDropdown from './components/SortDropdown';

const PropertyListings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [sortBy, setSortBy] = useState('relevance');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef();

  // Mock property data localized for Kenyan market
  const mockProperties = [
    {
      id: 1,
      title: "Modern Westlands Apartment",
      price: 15000000,
      address: "Parklands Road, Westlands, Nairobi",
      bedrooms: 2,
      bathrooms: 2,
      sqm: 120,
      propertyType: "apartment",
      images: [
        "https://images.pexels.com/photos/2121121/pexels-photo-2121121.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
        "https://images.pixabay.com/photo/2016/11/18/17/46/house-1836070_1280.jpg",
        "https://images.unsplash.com/photo/1600596542815-ffad4c1539a9?w=800&h=600&fit=crop"
      ],
      agent: {
        name: "Amina Njeri",
        phone: "+254 712 345 678",
        avatar: "https://randomuser.me/api/portraits/women/32.jpg"
      },
      coordinates: { lat: -1.2675, lng: 36.8118 },
      isSaved: false,
      daysOnMarket: 15,
      amenities: ["Gym", "Pool", "Parking", "24/7 Security"],
      description: `Elegant 2-bedroom apartment in the vibrant Westlands area of Nairobi. Features modern finishes, spacious living areas, and large windows with city views. The building offers premium amenities including a rooftop pool, fitness center, and 24-hour security. Located near shopping malls, restaurants, and public transport.`
    },
    {
      id: 2,
      title: "Spacious Karen House",
      price: 45000000,
      address: "Ngong Road, Karen, Nairobi",
      bedrooms: 4,
      bathrooms: 3,
      sqm: 280,
      propertyType: "house",
      images: [
        "https://images.pixabay.com/photo/2017/04/10/22/28/residence-2219972_1280.jpg",
        "https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo/1564013799919-ab600027ffc6?w=800&h=600&fit=crop"
      ],
      agent: {
        name: "James Mwangi",
        phone: "+254 723 987 654",
        avatar: "https://randomuser.me/api/portraits/men/45.jpg"
      },
      coordinates: { lat: -1.3261, lng: 36.7136 },
      isSaved: true,
      daysOnMarket: 8,
      amenities: ["Garden", "Servant Quarters", "Borehole", "Gated Community"],
      description: `Luxurious 4-bedroom house in the serene Karen suburb. Features an open-plan layout, modern kitchen with granite countertops, and a large garden perfect for family living. Located in a gated community with excellent security and proximity to top schools and shopping centers.`
    },
    {
      id: 3,
      title: "Residential Plot in Kitengela",
      price: 3500000,
      address: "Namanga Road, Kitengela, Kajiado County",
      bedrooms: 0,
      bathrooms: 0,
      sqm: 500,
      propertyType: "land",
      images: [
        "https://images.unsplash.com/photo-1516156008625-3a9d6067fab5?w=800&h=600&fit=crop",
        "https://images.pexels.com/photos/1029599/pexels-photo-1029599.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop"
      ],
      agent: {
        name: "Grace Wambui",
        phone: "+254 733 456 789",
        avatar: "https://randomuser.me/api/portraits/women/28.jpg"
      },
      coordinates: { lat: -1.4743, lng: 36.9585 },
      isSaved: false,
      daysOnMarket: 22,
      amenities: ["Fenced", "Water Access", "Electricity Available"],
      description: `Prime 1/8-acre plot in the fast-growing Kitengela area, ideal for residential development. The plot is fully fenced with access to water and electricity, located near schools, shopping centers, and the Nairobi-Namanga highway.`
    },
    {
      id: 4,
      title: "Mombasa Beachfront Condo",
      price: 25000000,
      address: "Nyali Beach, Mombasa",
      bedrooms: 3,
      bathrooms: 2,
      sqm: 180,
      propertyType: "condo",
      images: [
        "https://images.pixabay.com/photo/2016/11/22/23/38/apartment-1851201_1280.jpg",
        "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop"
      ],
      agent: {
        name: "Ahmed Said",
        phone: "+254 711 321 098",
        avatar: "https://randomuser.me/api/portraits/men/35.jpg"
      },
      coordinates: { lat: -4.0482, lng: 39.6945 },
      isSaved: false,
      daysOnMarket: 5,
      amenities: ["Ocean View", "Balcony", "Swimming Pool", "Security"],
      description: `Luxurious 3-bedroom beachfront condo in Nyali, Mombasa. Offers stunning ocean views, a private balcony, and access to a shared swimming pool. Located in a secure estate close to beach resorts, restaurants, and shopping malls.`
    },
    {
      id: 5,
      title: "Kisumu Townhouse",
      price: 32000000,
      address: "Oginga Odinga Road, Kisumu",
      bedrooms: 4,
      bathrooms: 3,
      sqm: 300,
      propertyType: "townhouse",
      images: [
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&h=600&fit=crop",
        "https://images.pixabay.com/photo/2017/03/22/17/39/kitchen-2165756_1280.jpg"
      ],
      agent: {
        name: "Mary Atieno",
        phone: "+254 722 654 321",
        avatar: "https://randomuser.me/api/portraits/women/42.jpg"
      },
      coordinates: { lat: -0.0917, lng: 34.7680 },
      isSaved: true,
      daysOnMarket: 12,
      amenities: ["Private Garden", "Parking", "Security", "Modern Finishes"],
      description: `Elegant 4-bedroom townhouse in the heart of Kisumu. Features modern finishes, a private garden, and ample parking. Located near Lake Victoria, shopping centers, and top schools, ideal for family living.`
    },
    {
      id: 6,
      title: "Commercial Plot in Nakuru",
      price: 60000000,
      address: "Kenyatta Avenue, Nakuru",
      bedrooms: 0,
      bathrooms: 0,
      sqm: 1000,
      propertyType: "land",
      images: [
        "https://images.pexels.com/photos/417344/pexels-photo-417344.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1449844900896-6814d847e9b9?w=800&h=600&fit=crop"
      ],
      agent: {
        name: "Peter Kipchumba",
        phone: "+254 725 789 012",
        avatar: "https://randomuser.me/api/portraits/men/38.jpg"
      },
      coordinates: { lat: -0.3031, lng: 36.0800 },
      isSaved: false,
      daysOnMarket: 3,
      amenities: ["Prime Location", "Road Access", "Utilities Available"],
      description: `Prime commercial plot along Kenyatta Avenue in Nakuru, ideal for business development. Offers excellent road access and proximity to the city center, with utilities available for immediate development.`
    }
  ];

  // Initialize properties and apply filters
  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setProperties(mockProperties);
      applyFilters(mockProperties);
      setLoading(false);
    }, 1000);
  }, []);

  // Apply filters based on search params
  const applyFilters = (propertiesToFilter = properties) => {
    let filtered = [...propertiesToFilter];
    
    const query = searchParams?.get('query');
    const location = searchParams?.get('location');
    const propertyType = searchParams?.get('propertyType');
    const minPrice = searchParams?.get('minPrice');
    const maxPrice = searchParams?.get('maxPrice');
    const bedrooms = searchParams?.get('bedrooms');
    const bathrooms = searchParams?.get('bathrooms');

    if (query) {
      filtered = filtered?.filter(property =>
        property?.title?.toLowerCase()?.includes(query?.toLowerCase()) ||
        property?.address?.toLowerCase()?.includes(query?.toLowerCase()) ||
        property?.description?.toLowerCase()?.includes(query?.toLowerCase())
      );
    }

    if (location) {
      filtered = filtered?.filter(property =>
        property?.address?.toLowerCase()?.includes(location?.toLowerCase())
      );
    }

    if (propertyType && propertyType !== 'all') {
      filtered = filtered?.filter(property =>
        property?.propertyType === propertyType
      );
    }

    if (minPrice) {
      filtered = filtered?.filter(property =>
        property?.price >= parseInt(minPrice)
      );
    }

    if (maxPrice) {
      filtered = filtered?.filter(property =>
        property?.price <= parseInt(maxPrice)
      );
    }

    // Only apply bedroom and bathroom filters if propertyType is not 'land'
    if (propertyType !== 'land') {
      if (bedrooms) {
        filtered = filtered?.filter(property =>
          property?.bedrooms >= parseInt(bedrooms)
        );
      }

      if (bathrooms) {
        filtered = filtered?.filter(property =>
          property?.bathrooms >= parseInt(bathrooms)
        );
      }
    }

    // Apply sorting
    filtered = sortProperties(filtered, sortBy);
    
    setFilteredProperties(filtered);
  };

  // Sort properties
  const sortProperties = (propertiesToSort, sortOption) => {
    const sorted = [...propertiesToSort];
    
    switch (sortOption) {
      case 'price-low':
        return sorted?.sort((a, b) => a?.price - b?.price);
      case 'price-high':
        return sorted?.sort((a, b) => b?.price - a?.price);
      case 'newest':
        return sorted?.sort((a, b) => a?.daysOnMarket - b?.daysOnMarket);
      case 'oldest':
        return sorted?.sort((a, b) => b?.daysOnMarket - a?.daysOnMarket);
      case 'size':
        return sorted?.sort((a, b) => b?.sqm - a?.sqm);
      default:
        return sorted;
    }
  };

  // Handle sort change
  const handleSortChange = (newSortBy) => {
    setSortBy(newSortBy);
    const sorted = sortProperties(filteredProperties, newSortBy);
    setFilteredProperties(sorted);
  };

  // Handle filter changes
  const handleFilterChange = (filters) => {
    const newSearchParams = new URLSearchParams();
    
    Object.entries(filters)?.forEach(([key, value]) => {
      if (value && value !== '' && value !== 'all') {
        newSearchParams?.set(key, value);
      }
    });
    
    setSearchParams(newSearchParams);
    applyFilters();
  };

  // Handle property save/unsave
  const handlePropertySave = (propertyId, isSaved) => {
    setProperties(prev => prev?.map(property =>
      property?.id === propertyId ? { ...property, isSaved } : property
    ));
    setFilteredProperties(prev => prev?.map(property =>
      property?.id === propertyId ? { ...property, isSaved } : property
    ));
  };

  // Infinite scroll observer
  const lastPropertyElementRef = useRef();
  useEffect(() => {
    if (loading) return;
    
    if (observerRef?.current) observerRef?.current?.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    
    if (lastPropertyElementRef?.current) {
      observerRef?.current?.observe(lastPropertyElementRef?.current);
    }
  }, [loading, hasMore]);

  // Get breadcrumb items
  const getBreadcrumbs = () => {
    const breadcrumbs = [
      { label: 'Home', path: '/homepage' },
      { label: 'Properties', path: '/property-listings' }
    ];

    const location = searchParams?.get('location');
    const propertyType = searchParams?.get('propertyType');

    if (location) {
      breadcrumbs?.push({ label: location, path: null });
    }

    if (propertyType && propertyType !== 'all') {
      breadcrumbs?.push({ 
        label: propertyType?.charAt(0)?.toUpperCase() + propertyType?.slice(1), 
        path: null 
      });
    }

    return breadcrumbs;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16 lg:pt-18">
        {/* Breadcrumb */}
        <div className="bg-surface border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <nav className="flex items-center space-x-2 text-sm">
              {getBreadcrumbs()?.map((crumb, index) => (
                <React.Fragment key={index}>
                  {index > 0 && (
                    <Icon name="ChevronRight" size={14} className="text-text-secondary" />
                  )}
                  {crumb?.path ? (
                    <Link
                      to={crumb?.path}
                      className="text-text-secondary hover:text-text-primary transition-colors duration-200"
                    >
                      {crumb?.label}
                    </Link>
                  ) : (
                    <span className="text-text-primary font-medium">{crumb?.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>
        </div>

        {/* Search Results Header */}
        <div className="bg-surface border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-text-primary">
                  Properties for Sale
                </h1>
                <p className="text-text-secondary mt-1">
                  {loading ? 'Loading...' : `${filteredProperties?.length} properties found`}
                </p>
              </div>

              <div className="flex items-center space-x-3">
                {/* View Toggle (Mobile) */}
                <div className="flex lg:hidden bg-secondary-100 rounded-md p-1">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-1.5 rounded text-sm font-medium transition-all duration-200 ${
                      viewMode === 'list' ?'bg-surface text-text-primary shadow-sm' :'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <Icon name="List" size={16} className="inline mr-1" />
                    List
                  </button>
                  <button
                    onClick={() => setViewMode('map')}
                    className={`px-3 py-1.5 rounded text-sm font-medium transition-all duration-200 ${
                      viewMode === 'map' ?'bg-surface text-text-primary shadow-sm' :'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <Icon name="Map" size={16} className="inline mr-1" />
                    Map
                  </button>
                </div>

                {/* Sort Dropdown */}
                <SortDropdown value={sortBy} onChange={handleSortChange} />

                {/* Filter Toggle */}
                <button
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-700 transition-all duration-200 ease-out micro-interaction"
                >
                  <Icon name="SlidersHorizontal" size={16} />
                  <span className="hidden sm:inline">Filters</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto">
          <div className="flex">
            {/* Filter Panel */}
            <FilterPanel
              isOpen={isFilterOpen}
              onClose={() => setIsFilterOpen(false)}
              onFilterChange={handleFilterChange}
              initialFilters={{
                query: searchParams?.get('query') || '',
                location: searchParams?.get('location') || '',
                propertyType: searchParams?.get('propertyType') || '',
                minPrice: searchParams?.get('minPrice') || '',
                maxPrice: searchParams?.get('maxPrice') || '',
                bedrooms: searchParams?.get('bedrooms') || '',
                bathrooms: searchParams?.get('bathrooms') || ''
              }}
            />

            {/* Content Area */}
            <div className="flex-1 min-w-0">
              {/* Desktop Split View */}
              <div className="hidden lg:flex h-[calc(100vh-200px)]">
                {/* Property List */}
                <div className="w-3/5 overflow-y-auto">
                  <div className="p-6">
                    {loading ? (
                      <div className="grid grid-cols-1 gap-6">
                        {[...Array(6)]?.map((_, index) => (
                          <div key={index} className="card p-4">
                            <div className="animate-pulse">
                              <div className="flex space-x-4">
                                <div className="w-48 h-32 bg-secondary-200 rounded-md"></div>
                                <div className="flex-1 space-y-3">
                                  <div className="h-4 bg-secondary-200 rounded w-3/4"></div>
                                  <div className="h-3 bg-secondary-200 rounded w-1/2"></div>
                                  <div className="h-3 bg-secondary-200 rounded w-2/3"></div>
                                  <div className="flex space-x-2">
                                    <div className="h-3 bg-secondary-200 rounded w-16"></div>
                                    <div className="h-3 bg-secondary-200 rounded w-16"></div>
                                    <div className="h-3 bg-secondary-200 rounded w-16"></div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {filteredProperties?.map((property, index) => (
                          <div
                            key={property?.id}
                            ref={index === filteredProperties?.length - 1 ? lastPropertyElementRef : null}
                            onMouseEnter={() => setSelectedProperty(property)}
                            onMouseLeave={() => setSelectedProperty(null)}
                          >
                            <PropertyCard
                              property={property}
                              variant="list"
                              onSave={handlePropertySave}
                              isHighlighted={selectedProperty?.id === property?.id}
                            />
                          </div>
                        ))}
                        
                        {filteredProperties?.length === 0 && (
                          <div className="text-center py-12">
                            <Icon name="Search" size={48} className="text-secondary mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-text-primary mb-2">
                              No properties found
                            </h3>
                            <p className="text-text-secondary">
                              Try adjusting your search criteria or filters
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Map View */}
                <div className="w-2/5 border-l border-border">
                  <MapView
                    properties={filteredProperties}
                    selectedProperty={selectedProperty}
                    onPropertySelect={setSelectedProperty}
                  />
                </div>
              </div>

              {/* Mobile View */}
              <div className="lg:hidden">
                {viewMode === 'list' ? (
                  <div className="p-4">
                    {loading ? (
                      <div className="grid grid-cols-1 gap-4">
                        {[...Array(6)]?.map((_, index) => (
                          <div key={index} className="card p-4">
                            <div className="animate-pulse">
                              <div className="w-full h-48 bg-secondary-200 rounded-md mb-4"></div>
                              <div className="space-y-3">
                                <div className="h-4 bg-secondary-200 rounded w-3/4"></div>
                                <div className="h-3 bg-secondary-200 rounded w-1/2"></div>
                                <div className="h-3 bg-secondary-200 rounded w-2/3"></div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredProperties?.map((property, index) => (
                          <div
                            key={property?.id}
                            ref={index === filteredProperties?.length - 1 ? lastPropertyElementRef : null}
                          >
                            <PropertyCard
                              property={property}
                              variant="card"
                              onSave={handlePropertySave}
                            />
                          </div>
                        ))}
                        
                        {filteredProperties?.length === 0 && (
                          <div className="text-center py-12">
                            <Icon name="Search" size={48} className="text-secondary mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-text-primary mb-2">
                              No properties found
                            </h3>
                            <p className="text-text-secondary">
                              Try adjusting your search criteria or filters
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-[calc(100vh-200px)]">
                    <MapView
                      properties={filteredProperties}
                      selectedProperty={selectedProperty}
                      onPropertySelect={setSelectedProperty}
                      isMobile={true}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PropertyListings;