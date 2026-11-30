import React from 'react';
import { PdfCatalogDataView } from '../../components/common/PdfCatalogDataView';

export const PriceListPage = () => (
  <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
    <header>
      <h1 className="text-2xl font-black text-navy">Product Price List</h1>
      <p className="mt-1 text-sm text-slate-600">
        Browse product names and prices from the PDFs uploaded by the administrator.
      </p>
    </header>
    <PdfCatalogDataView />
  </main>
);

export default PriceListPage;
