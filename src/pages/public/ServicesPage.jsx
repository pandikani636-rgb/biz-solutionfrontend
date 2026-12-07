import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  Sparkles,
  Tag,
  Truck,
  ShieldCheck,
  FileSpreadsheet,
  Layers,
  ChevronRight,
  Filter,
  FolderOpen,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { Button } from '../../components/common/Button';
import { BackButton } from '../../components/common/BackButton';
import { PdfCatalogViewer } from '../../components/common/PdfCatalogViewer';
import {
  FOURTEEN_OFFICIAL_MAKES,
  INDUSTRIAL_CATEGORIES,
  getSectionsForBrandOrCategory,
} from '../../utils/officialBrandsData';

export const ServicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, settings } = useSite();

  const resolveBrandFromQuery = (q) => {
    const clean = (q || '').trim().toLowerCase();
    if (!clean) return null;
    return (
      FOURTEEN_OFFICIAL_MAKES.find(
        (m) =>
          m.code !== 'ALL' &&
          (m.code.toLowerCase() === clean ||
            m.name.toLowerCase() === clean ||
            m.code.toLowerCase().includes(clean) ||
            clean.includes(m.code.toLowerCase()))
      ) || null
    );
  };

  // Search and selection states
  const initialBrandParam = searchParams.get('brand');
  const initialSearchParam = searchParams.get('search') || '';
  const matchedFromSearch = !initialBrandParam ? resolveBrandFromQuery(initialSearchParam) : null;

  const [search, setSearch] = useState(matchedFromSearch ? '' : initialSearchParam);
  const [selectedBrand, setSelectedBrand] = useState(
    initialBrandParam || matchedFromSearch?.code || 'ALL'
  );
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'ALL');
  const [selectedSection, setSelectedSection] = useState('ALL');

  // Sync state if URL query params change
  useEffect(() => {
    const brandParam = searchParams.get('brand');
    const searchParam = searchParams.get('search');
    const categoryParam = searchParams.get('category');

    if (brandParam) {
      setSelectedBrand(brandParam);
      setSelectedCategory('ALL');
      setSearch('');
    } else if (searchParam) {
      const matched = resolveBrandFromQuery(searchParam);
      if (matched) {
        setSelectedBrand(matched.code);
        setSelectedCategory('ALL');
        setSearch('');
      } else {
        setSearch(searchParam);
      }
    }
    if (categoryParam) setSelectedCategory(categoryParam);
  }, [searchParams]);

  // Dynamic sections available for currently selected brand or category
  const currentSections = useMemo(() => {
    return getSectionsForBrandOrCategory(selectedBrand, selectedCategory);
  }, [selectedBrand, selectedCategory]);

  // When user searches for a specific brand in search bar
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = (search || '').trim().toLowerCase();
    if (!q) return;

    // Check if search matches any brand
    const matchedMake = resolveBrandFromQuery(q);

    if (matchedMake) {
      setSelectedBrand(matchedMake.code);
      setSelectedSection('ALL');
      setSelectedCategory('ALL');
      setSearch('');
    }
  };

  const handleBrandSelect = (brandCode) => {
    setSelectedBrand(brandCode);
    setSelectedSection('ALL');
    setSelectedCategory('ALL');
  };

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    setSelectedSection('ALL');
    if (catId === 'ALL') {
      setSelectedBrand('ALL');
    } else {
      const catObj = INDUSTRIAL_CATEGORIES.find((c) => c.id === catId);
      if (catObj && catObj.defaultBrand) {
        setSelectedBrand(catObj.defaultBrand);
      }
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedBrand('ALL');
    setSelectedCategory('ALL');
    setSelectedSection('ALL');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      {/* 1. TOP NAVIGATION: Back to Home */}
      <div className="flex items-center justify-between">
        <BackButton inline label="Back to Home" fallbackPath="/" />
      </div>

      <PdfCatalogViewer
        initialSearch={search}
        initialBrand={selectedBrand}
        initialCategory={selectedCategory}
        initialSection={selectedSection}
        onBrandSelect={(b) => handleBrandSelect(b)}
        onSearchChange={(s) => setSearch(s)}
        onSectionChange={(sec) => setSelectedSection(sec)}
      />

      {/* 2. HERO BANNER: Royal Blue Gradient with Search inside */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-600 to-blue-700 rounded-3xl p-6 sm:p-8 md:p-10 text-white shadow-xl border border-blue-400/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        {/* Left Side: Badges, Title, Subtitle */}
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black text-amber-300 uppercase tracking-widest bg-amber-400/20 px-3.5 py-1 rounded-full border border-amber-400/30">
              45% - 48% OFF MRP LIST
            </span>
            <span className="text-xs font-bold text-white bg-white/15 px-3.5 py-1 rounded-full border border-white/20">
              🚚 Free Delivery Included
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight tracking-tight">
            Industrial Bearings, Belts &amp; Motors
          </h1>

          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed max-w-xl">
            Direct B2B wholesale prices on genuine PIX, Diamond, Fenner, NBC, SKF, Timken, Siemens, ABB, and Shanthi Gears. Fast pan-India delivery, official GST invoices, and 100% manufacturer warranty.
          </p>
        </div>

        {/* Right Side: Search Input with Blue Search Button */}
        <form
          onSubmit={handleSearchSubmit}
          className="w-full md:w-96 relative flex items-center bg-white rounded-full p-1.5 shadow-xl border border-white/80"
        >
          <Search className="w-4 h-4 text-slate-400 ml-3 mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search part # or brand (e.g. PIX, Diamond, 08B-1, C-98)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full py-2 bg-transparent text-slate-900 text-xs sm:text-sm font-bold focus:outline-none placeholder:text-slate-400 pr-20"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-24 text-slate-400 hover:text-slate-600 text-xs font-bold px-1"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            className="absolute right-1 px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-sm transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* 3. AUTHORIZED INDUSTRIAL MAKES & BRANDS (14 OFFICIAL MAKES)
          ALL 14 MAKES ARE ALWAYS VISIBLE (PIX, FENNER, DIAMOND, NBC, SKF, SIEMENS, etc.) */}
      <div className="bg-[#1a2d5e] rounded-3xl p-5 sm:p-6 border border-blue-900/60 shadow-xl space-y-4">
        {/* Title Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-400" />
              <span>AUTHORIZED INDUSTRIAL MAKES &amp; BRANDS (14 OFFICIAL MAKES):</span>
            </span>
          </div>

          {(selectedBrand !== 'ALL' || selectedCategory !== 'ALL' || search) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-amber-300 hover:text-white font-bold flex items-center gap-1.5 cursor-pointer transition-colors self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* 14 Official Makes Brand Pills - ALL 14 ALWAYS DIRECTLY VISIBLE ON TOP! */}
        <div className="flex flex-wrap items-center gap-2.5">
          {FOURTEEN_OFFICIAL_MAKES.map((make) => {
            const isSelected = selectedBrand.toLowerCase() === make.code.toLowerCase();
            const isAll = make.code === 'ALL';

            if (isAll) {
              return (
                <button
                  key="ALL"
                  type="button"
                  onClick={() => handleBrandSelect('ALL')}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
                  }`}
                >
                  All Brands (14 Makes)
                </button>
              );
            }

            return (
              <button
                key={make.code}
                type="button"
                onClick={() => handleBrandSelect(make.code)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 shadow-lg ring-2 ring-amber-300 scale-105'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
                }`}
              >
                <span>{make.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-black ${
                    isSelected
                      ? 'bg-slate-950 text-amber-400'
                      : 'bg-amber-400/20 text-amber-300'
                  }`}
                >
                  {make.discountPct}% OFF
                </span>
              </button>
            );
          })}
        </div>

        {/* Category Shortcuts Row - quick jumps without hiding any brands */}
        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider flex items-center gap-1.5 mr-1">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>Category Shortcuts:</span>
          </span>
          {INDUSTRIAL_CATEGORIES.map((cat) => {
            const isCatActive = selectedCategory.toLowerCase() === cat.id.toLowerCase();
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  isCatActive
                    ? 'bg-amber-400 text-slate-950 font-black shadow-xs'
                    : 'bg-white/5 hover:bg-white/15 text-slate-300 border border-white/10'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Dynamic Sections Bar - Rendered directly underneath Category Shortcuts (User Requirement) */}
        {currentSections && currentSections.length > 0 && (
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs animate-fadeIn">
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 mr-1">
              <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Sections in {selectedBrand !== 'ALL' ? selectedBrand : 'Catalog'}:</span>
            </span>
            {currentSections.map((sec) => {
              const isSecActive =
                (selectedSection || 'ALL').toLowerCase() === sec.toLowerCase() ||
                (sec.toLowerCase().includes('all') && (!selectedSection || selectedSection === 'ALL'));
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSection(sec)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    isSecActive
                      ? 'bg-amber-400 text-slate-950 font-black shadow-xs ring-1 ring-amber-300 scale-102'
                      : 'bg-white/5 hover:bg-white/15 text-slate-300 border border-white/10'
                  }`}
                >
                  {sec}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. DIRECT BULK INQUIRIES & CUSTOM RFQ FOOTER BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 border border-blue-900/40 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl font-black text-white">
            Need a Specific Part Number or Custom Size?
          </h3>
          <p className="text-xs text-slate-300 max-w-2xl">
            We supply complete industrial ranges from PIX, Diamond, Fenner, SKF, Timken, NBC, Siemens, ABB, and Shanthi Gears with mill test certificates, OEM warranty, and factory pricing.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link to="/rfq">
            <Button
              variant="accent"
              size="md"
              className="font-black text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-500 shadow-md"
            >
              Submit Custom RFQ
            </Button>
          </Link>
          <Link to="/contact">
            <Button
              variant="secondary"
              size="md"
              className="font-bold text-xs bg-white/10 text-white hover:bg-white/20 border border-white/20"
            >
              Contact Sales Desk
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
