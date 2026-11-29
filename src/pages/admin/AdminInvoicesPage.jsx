import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Search,
  FileText,
  CheckCircle2,
  Clock,
  Eye,
  Mail,
  Plus,
  RefreshCw,
  Printer,
  Download,
  Building2,
  User,
  Phone,
  FileCheck,
  X,
  Filter,
} from 'lucide-react';
import api from '../../services/api';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { Pagination } from '../../components/common/Pagination';
import { ProductsTableDropdown } from '../../components/common/ProductsTableDropdown';
import { BalumuniInvoice } from '../../components/common/BalumuniInvoice';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { showSuccessAlert, showErrorAlert, showToast } from '../../utils/alerts';

export const AdminInvoicesPage = () => {
  const [quotations, setQuotations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [invoiceFilter, setInvoiceFilter] = useState(''); // '' | 'generated' | 'pending'
  const [page, setPage] = useState(1);

  // Invoice / Quotation Document Modal State
  const [viewingQuotation, setViewingQuotation] = useState(null);
  const [viewMode, setViewMode] = useState('invoice'); // 'invoice' | 'quotation'
  const [generatingId, setGeneratingId] = useState(null);

  // Fetch Quotations & Invoices (10 per page)
  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const params = {
        type: 'rfq',
        page,
        limit: 10,
        search: search.trim() || undefined,
      };

      if (invoiceFilter === 'generated') {
        params.invoiceGenerated = 'true';
      } else if (invoiceFilter === 'pending') {
        params.invoiceGenerated = 'false';
      }

      const res = await api.get('/enquiries', { params });
      if (res.data?.success) {
        setQuotations(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      }
    } catch (err) {
      console.error('[Admin Invoices Fetch Error]', err);
      showErrorAlert('Load Failed', err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [page, invoiceFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchInvoices();
  };

  // Generate Invoice handler for customer quotation
  const handleGenerateInvoice = async (quotationId) => {
    setGeneratingId(quotationId);
    try {
      showToast('Generating official GST tax invoice...');
      const res = await api.post(`/enquiries/${quotationId}/generate-invoice`);
      if (res.data?.success) {
        showSuccessAlert(
          'Tax Invoice Generated!',
          `Invoice ${res.data.data?.invoiceNumber || ''} created successfully.`
        );
        setViewingQuotation(res.data.data);
        setViewMode('invoice');
        fetchInvoices();
      }
    } catch (err) {
      showErrorAlert('Invoice Generation Failed', err.response?.data?.message || err.message);
    } finally {
      setGeneratingId(null);
    }
  };

  // Send Email handler
  const handleSendEmail = async (quotation) => {
    const targetEmail = quotation.email || prompt('Enter recipient email address:');
    if (!targetEmail) return;

    try {
      showToast('Dispatching tax invoice PDF via email...');
      const res = await api.post(`/enquiries/${quotation._id}/send-email`, {
        recipientEmail: targetEmail,
      });
      if (res.data?.success) {
        showSuccessAlert(
          'Invoice Emailed!',
          `Invoice document dispatched to ${targetEmail} from balumuniandassociates@gmail.com.`
        );
      }
    } catch (err) {
      showErrorAlert('Email Dispatch Failed', err.response?.data?.message || err.message);
    }
  };

  // Open Document Modal
  const handleOpenDocModal = (q, mode = 'invoice') => {
    setViewingQuotation(q);
    setViewMode(mode);
  };

  // Format Quotation Number
  const formatQuotationNumber = (q) => {
    if (!q) return 'QT-1-11-26';
    if (q.quotationNumber) {
      const cleaned = q.quotationNumber
        .replace(/^ENQ\s*No:?\s*/i, '')
        .replace(/^QT[:-]?\s*/i, '')
        .replace(/\//g, '-')
        .replace(/^-+/, '');
      return `QT-${cleaned}`;
    }
    const seq = q.monthlySequence || 1;
    const d = q.createdAt ? new Date(q.createdAt) : new Date();
    const month = d.getMonth() + 1;
    const year = String(d.getFullYear()).slice(-2);
    return `QT-${seq}-${month}-${year}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-primary/10 text-primary rounded-xl">
              <Receipt className="w-6 h-6" />
            </span>
            <h1 className="text-xl md:text-2xl font-black text-navy uppercase tracking-tight">
              Customer Invoices &amp; Billing
            </h1>
          </div>
          <p className="text-xs text-secondaryText mt-1">
            Generate and manage official GST tax invoices for all customer quotation requests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchInvoices}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
            title="Refresh Invoices"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search Invoice #, Quotation #, customer, company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <Button variant="secondary" size="sm" type="submit">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <select
            value={invoiceFilter}
            onChange={(e) => {
              setInvoiceFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
          >
            <option value="">ALL INVOICE STATUSES</option>
            <option value="generated">INVOICE READY (GENERATED)</option>
            <option value="pending">AWAITING INVOICE CREATION</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center">
            <Spinner size="lg" />
          </div>
        ) : quotations.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-navy font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3.5 px-4 whitespace-nowrap min-w-[170px]">INVOICE STATUS / NO</th>
                    <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">QUOTATION REF</th>
                    <th className="py-3.5 px-4 min-w-[200px]">CUSTOMER / COMPANY</th>
                    <th className="py-3.5 px-4 whitespace-nowrap min-w-[210px]">PRODUCTS &amp; ITEMS</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap">INVOICE TOTAL</th>
                    <th className="py-3.5 px-4 text-center whitespace-nowrap">DATE</th>
                    <th className="py-3.5 px-4 text-left whitespace-nowrap min-w-[250px]">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quotations.map((q) => {
                    const totalAmt = q.totalAmount || q.approvedPrice || q.targetPrice || 0;
                    const isGenerated = Boolean(q.invoiceGenerated);

                    return (
                      <tr key={q._id} className="hover:bg-slate-50/70 transition-colors">
                        {/* Invoice Status / No */}
                        <td className="py-3.5 px-4">
                          {isGenerated ? (
                            <div>
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono font-black text-xs shadow-2xs">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>{q.invoiceNumber || 'INV-READY'}</span>
                              </span>
                              {q.invoiceDate && (
                                <span className="text-[10px] text-slate-500 font-medium block mt-1">
                                  Issued: {formatDate(q.invoiceDate)}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[11px]">
                                <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                                <span>Pending Invoice</span>
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Quotation Ref */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenDocModal(q, 'quotation')}
                            className="font-mono font-bold text-navy hover:text-primary hover:underline text-xs flex items-center gap-1 cursor-pointer"
                            title="Click to view quotation"
                          >
                            <FileText className="w-3.5 h-3.5 text-slate-400" />
                            <span>{formatQuotationNumber(q)}</span>
                          </button>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            Enq: {q.enquiryNumber || 'Direct'}
                          </span>
                        </td>

                        {/* Customer / Company */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-navy text-xs">{q.name || 'Anonymous User'}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate max-w-[220px]">
                            {q.companyName ? `${q.companyName} • ` : ''}{q.phone || q.email}
                          </p>
                          {q.gstin && (
                            <span className="text-[10px] text-slate-500 font-mono font-semibold block">
                              GST: {q.gstin}
                            </span>
                          )}
                        </td>

                        {/* Products Dropdown Component */}
                        <td className="py-3.5 px-4 whitespace-nowrap min-w-[210px]">
                          <ProductsTableDropdown quotation={q} />
                        </td>

                        {/* Total Amount */}
                        <td className="py-3.5 px-4 text-right font-mono font-black text-navy text-sm">
                          {totalAmt > 0 ? formatCurrency(totalAmt) : 'Best Wholesale'}
                        </td>

                        {/* Date */}
                        <td className="py-3.5 px-4 text-center text-secondaryText text-[11px] whitespace-nowrap">
                          {formatDate(q.createdAt)}
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-left whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {isGenerated ? (
                              <>
                                {/* View Invoice Button */}
                                <button
                                  type="button"
                                  onClick={() => handleOpenDocModal(q, 'invoice')}
                                  className="px-3 py-1.5 rounded-xl bg-navy hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                  title="View & Print Official GST Tax Invoice"
                                >
                                  <Receipt className="w-3.5 h-3.5" />
                                  <span>View Invoice</span>
                                </button>

                                {/* Email Invoice Button */}
                                <button
                                  type="button"
                                  onClick={() => handleSendEmail(q)}
                                  className="p-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-primary transition-all cursor-pointer"
                                  title="Email invoice to customer"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              /* Create Invoice Button */
                              <button
                                type="button"
                                onClick={() => handleGenerateInvoice(q._id)}
                                disabled={generatingId === q._id}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                title="Create Official Tax Invoice for this Quotation"
                              >
                                {generatingId === q._id ? (
                                  <Spinner size="xs" />
                                ) : (
                                  <Plus className="w-3.5 h-3.5" />
                                )}
                                <span>Create Invoice</span>
                              </button>
                            )}

                            {/* View Quotation Button */}
                            <button
                              type="button"
                              onClick={() => handleOpenDocModal(q, 'quotation')}
                              className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold text-xs transition-all flex items-center gap-1 cursor-pointer"
                              title="View Quotation Details"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Quotation</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Component - strictly 10 per page */}
            <Pagination
              page={page}
              totalPages={pagination.pages}
              totalItems={pagination.total}
              onPageChange={setPage}
              itemName="invoices"
            />
          </>
        ) : (
          <div className="p-16 text-center text-slate-500 text-xs">
            No quotation requests or invoices match your filter criteria.
          </div>
        )}
      </div>

      {/* Invoice & Quotation Viewer Modal with BalumuniInvoice */}
      {viewingQuotation && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden print:shadow-none print:w-full print:max-w-none">
            {/* Modal Top Bar */}
            <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-3">
                <Receipt className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-sm tracking-wide">
                  {viewMode === 'invoice' ? 'OFFICIAL TAX INVOICE' : 'OFFICIAL GST QUOTATION'}
                </span>
                <div className="flex items-center gap-1 ml-4 bg-slate-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setViewMode('invoice')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'invoice'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Invoice View
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('quotation')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'quotation'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Quotation View
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setViewingQuotation(null)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Master BalumuniInvoice Component */}
            <BalumuniInvoice
              data={viewingQuotation}
              mode={viewMode}
              onClose={() => setViewingQuotation(null)}
              onGenerateInvoice={() => handleGenerateInvoice(viewingQuotation._id)}
              onSendEmail={() => handleSendEmail(viewingQuotation)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInvoicesPage;
