
import { useCallback, useEffect, useMemo, useState } from "react";
import { getEnquiries } from "../api/client";


function Enquiries({ currentUser, selectedCompany }) {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  // Resolve the selected company using the shared company selection.
  const selectedAssignment = useMemo(() => {
    return (currentUser?.company_assignments || []).find(
      (assignment) =>
        assignment.is_active !== false &&
        String(assignment.company_id) === String(selectedCompany)
    );
  }, [currentUser, selectedCompany]);

  const companySlug = selectedAssignment?.company_slug;

  // Fetch enquiries for the currently selected company.
  const fetchEnquiries = useCallback(async (isActive = () => true) => {
    if (!companySlug) {
      if (isActive()) {
        setEnquiries([]);
        setLoading(false);
      }
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getEnquiries(companySlug);

      if (isActive()) {
        setEnquiries(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (isActive()) {
        setEnquiries([]);
        setError(err.message || "Failed to fetch enquiries.");
      }
    } finally {
      if (isActive()) {
        setLoading(false);
      }
    }
  }, [companySlug]);

  useEffect(() => {
    let isActive = true;

    setSelectedEnquiry(null);

    if (!selectedCompany) {
      setEnquiries([]);
      setError("");
      setLoading(false);
    } else if (!companySlug) {
      setEnquiries([]);
      setLoading(false);
      setError("The selected company does not have a company slug. Please check the /auth/me response.");
    } else {
      fetchEnquiries(() => isActive);
    }

    return () => {
      isActive = false;
    };
  }, [selectedCompany, companySlug, fetchEnquiries]);

  // Filter enquiries using the search term and category.
  const filteredEnquiries = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return enquiries.filter((enquiry) => {
      const matchesCategory =
        selectedCategory === "all" ||
        enquiry.category === selectedCategory;

      const matchesSearch =
        !normalizedSearch ||
        [
          enquiry.name,
          enquiry.email,
          enquiry.organisation,
          enquiry.message,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(normalizedSearch)
        );

      return matchesCategory && matchesSearch;
    });
  }, [enquiries, searchTerm, selectedCategory]);

  // Sort enquiries by submission date or name.
  const sortedEnquiries = useMemo(() => {
    const sorted = [...filteredEnquiries];

    switch (sortBy) {
      case "oldest":
        return sorted.sort(
          (a, b) =>
            new Date(a.created_at) - new Date(b.created_at)
        );

      case "name_asc":
        return sorted.sort((a, b) =>
          (a.name || "").localeCompare(b.name || "")
        );

      case "name_desc":
        return sorted.sort((a, b) =>
          (b.name || "").localeCompare(a.name || "")
        );

      case "newest":
      default:
        return sorted.sort(
          (a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        );
    }
  }, [filteredEnquiries, sortBy]);

  // Enquiry statistics.
  const statistics = {
    total: enquiries.length,
    new: enquiries.filter(
      (enquiry) => enquiry.status === "new"
    ).length,
    research: enquiries.filter(
      (enquiry) => enquiry.category === "Research"
    ).length,
    partnership: enquiries.filter(
      (enquiry) => enquiry.category === "Partnership"
    ).length,
  };

  // Pagination.
  const totalPages = Math.max(
    1,
    Math.ceil(sortedEnquiries.length / pageSize)
  );

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  const paginatedEnquiries = sortedEnquiries.slice(
    startIndex,
    endIndex
  );

  // Reset pagination when filters change.
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, sortBy, pageSize]);

  function clearFilters() {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortBy("newest");
    setCurrentPage(1);
  }

  function formatDate(dateValue) {
    if (!dateValue) return "N/A";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function goToPreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function goToNextPage() {
    setCurrentPage((page) =>
      Math.min(totalPages, page + 1)
    );
  }

  // Enquiries are company-specific, so require an individual selection.
  if (!selectedCompany) {
    return (
      <div className="enquiries-page">
        <div className="enquiries-header">
          <div>
            <h1>Website Enquiries</h1>
            <p>
              View and manage enquiries submitted through the company website.
            </p>
          </div>
        </div>

        <div className="enquiries-message">
          Please select an individual company from the Dashboard before viewing enquiries.
        </div>
      </div>
    );
  }

  if (!companySlug) {
    return (
      <div className="enquiries-page">
        <div className="enquiries-header">
          <div>
            <h1>Website Enquiries</h1>
            <p>
              View and manage enquiries submitted through the company website.
            </p>
          </div>
        </div>

        <p className="enquiries-error">
          The selected company could not be identified. Make sure its company_slug is included in the /auth/me response.
        </p>
      </div>
    );
  }

  return (
    <div className="enquiries-page">
      {/* Page Header */}
      <div className="enquiries-header">
        <div>
          <h1>Website Enquiries</h1>
          <p>
            View and manage enquiries submitted through the selected company website.
          </p>
        </div>

        <button
          type="button"
          className="refresh-enquiries-btn"
          onClick={fetchEnquiries}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <p className="enquiries-error">{error}</p>
      )}

      {/* Statistics */}
      <div className="enquiries-stats">
        <div className="enquiry-stat-card">
          <span>Total Enquiries</span>
          <h2>{statistics.total}</h2>
        </div>

        <div className="enquiry-stat-card">
          <span>New Enquiries</span>
          <h2>{statistics.new}</h2>
        </div>

        <div className="enquiry-stat-card">
          <span>Research</span>
          <h2>{statistics.research}</h2>
        </div>

        <div className="enquiry-stat-card">
          <span>Partnership</span>
          <h2>{statistics.partnership}</h2>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="enquiries-table-container">
        <div className="enquiries-table-header">
          <div>
            <h2>All Enquiries</h2>
            <p>
              Review messages and contact details submitted by visitors.
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="enquiries-filters">
          <input
            type="search"
            placeholder="Search by name, email or organisation..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            className="enquiry-search-input"
          />

          <select
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value)
            }
          >
            <option value="all">All Categories</option>
            <option value="Research">Research</option>
            <option value="Analytics">Analytics</option>
            <option value="Public systems">Public systems</option>
            <option value="Partnership">Partnership</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value)
            }
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name_asc">Name: A–Z</option>
            <option value="name_desc">Name: Z–A</option>
          </select>

          <button
            type="button"
            className="clear-enquiry-filters-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        {/* Table Content */}
        {loading ? (
          <p className="enquiries-message">
            Loading enquiries...
          </p>
        ) : error ? (
          <p className="enquiries-message">
            Unable to load enquiries.
          </p>
        ) : filteredEnquiries.length === 0 ? (
          <div className="enquiries-empty">
            <h3>No enquiries found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <>
            <div className="enquiries-results-count">
              Showing {startIndex + 1}–
              {Math.min(endIndex, sortedEnquiries.length)} of{" "}
              {sortedEnquiries.length} enquiries
            </div>

            <div className="enquiries-table-scroll">
              <table className="enquiries-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Organisation</th>
                    <th>Source Company</th>
                    <th>Category</th>
                    <th>Submitted On</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedEnquiries.map((enquiry) => (
                    <tr key={enquiry.id}>
                      <td>
                        <strong>{enquiry.name}</strong>
                      </td>

                      <td>{enquiry.email}</td>

                      <td>{enquiry.organisation || "—"}</td>

                      <td>{enquiry.company?.name || "Unknown"}</td>

                      <td>
                        <span className="enquiry-category">
                          {enquiry.category}
                        </span>
                      </td>

                      <td>{formatDate(enquiry.created_at)}</td>

                      <td>
                        <span
                          className={`enquiry-status ${
                            enquiry.status || "new"
                          }`}
                        >
                          {enquiry.status || "new"}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="view-enquiry-btn"
                          onClick={() =>
                            setSelectedEnquiry(enquiry)
                          }
                        >
                          View Message
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="enquiries-pagination">
              <div className="enquiry-page-size">
                <label htmlFor="enquiryPageSize">
                  Rows per page:
                </label>

                <select
                  id="enquiryPageSize"
                  value={pageSize}
                  onChange={(event) =>
                    setPageSize(Number(event.target.value))
                  }
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <div className="enquiry-pagination-navigation">
                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={goToNextPage}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Enquiry Message Modal */}
      {selectedEnquiry && (
        <div
          className="enquiry-modal-overlay"
          onClick={() => setSelectedEnquiry(null)}
        >
          <div
            className="enquiry-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquiry-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="enquiry-modal-header">
              <div>
                <h2 id="enquiry-modal-title">
                  Enquiry Details
                </h2>
                <p>
                  Submitted on{" "}
                  {formatDate(selectedEnquiry.created_at)}
                </p>
              </div>

              <button
                type="button"
                className="close-enquiry-modal"
                aria-label="Close enquiry details"
                onClick={() => setSelectedEnquiry(null)}
              >
                ×
              </button>
            </div>

            <div className="enquiry-modal-details">
              <div>
                <span>Name</span>
                <strong>{selectedEnquiry.name}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedEnquiry.email}</strong>
              </div>

              <div>
                <span>Organisation</span>
                <strong>
                  {selectedEnquiry.organisation || "Not provided"}
                </strong>
              </div>

              <div>
                <span>Source Company</span>
                <strong>{selectedEnquiry.company?.name || "Unknown"}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{selectedEnquiry.category}</strong>
              </div>
            </div>

            <div className="enquiry-message-section">
              <h3>Message</h3>
              <p>{selectedEnquiry.message}</p>
            </div>

            <div className="enquiry-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Enquiries;
