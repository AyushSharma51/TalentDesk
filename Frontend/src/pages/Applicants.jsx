
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getApplicants,
  updateApplicantStatus,
} from "../api/client";

const APPLICANT_STATUSES = [
  "applied",
  "screening",
  "shortlisted",
  "interview",
  "offered",
  "hired",
  "rejected",
];

function Applicants({ currentUser, onViewApplicant }) {
  const isSuperAdmin = currentUser?.global_role === "super_admin";

  const [selectedCompany, setSelectedCompany] = useState("");
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingApplicantId, setUpdatingApplicantId] = useState(null);
  const [statusUpdateError, setStatusUpdateError] = useState("");
  const [statusUpdateMessage, setStatusUpdateMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(
    isSuperAdmin ? "all" : ""
  );
  const [selectedJob, setSelectedJob] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const [sortBy, setSortBy] = useState("newest");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Get all active company assignments for this user.
  const assignedCompanies = useMemo(() => {
    return (currentUser?.company_assignments || [])
      .filter(
        (assignment) =>
          assignment.is_active !== false &&
          ["admin", "hr"].includes(
            String(assignment.role || "").toLowerCase()
          )
      )
      .map((assignment) => ({
        id: String(assignment.company_id),
        name:
          assignment.company_name ||
          assignment.company?.name ||
          `Company ${assignment.company_id}`,
      }));
  }, [currentUser]);

  // Set a valid default company when the user information loads.
const assignedCompanies = useMemo(() => {
  return (currentUser?.company_assignments || [])
    .filter((assignment) => {
      const role = String(assignment.role || "").toLowerCase();

      return (
        assignment.is_active !== false &&
        ["admin", "hr"].includes(role)
      );
    })
    .map((assignment) => ({
      id: assignment.company_id,
      name:
        assignment.company_name ||
        assignment.company?.name ||
        `Company ${assignment.company_id}`,
    }));
}, [currentUser]);

  useEffect(() => {
    if (isSuperAdmin) {
      setSelectedCompany("all");
      return;
    }

    setSelectedCompany((current) => {
      const stillAssigned = assignedCompanies.some(
        (company) => String(company.id) === current
      );

      if (stillAssigned) return current;

      return assignedCompanies.length
        ? String(assignedCompanies[0].id)
        : "";
    });
  }, [isSuperAdmin, assignedCompanies]);

  
  // Fetch applicants for the selected company.
  const fetchApplicants = useCallback(async () => {
    if (!isSuperAdmin && !selectedCompany) {
      setApplicants([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getApplicants({
        companyId:
          selectedCompany === "all"
            ? null
            : Number(selectedCompany),
      });

      setApplicants(Array.isArray(data) ? data : []);
    } catch (err) {
      setApplicants([]);
      setError(err.message || "Failed to fetch applicants.");
    } finally {
      setLoading(false);
    }
  }, [selectedCompany, isSuperAdmin]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  // Update applicant status.
  async function handleStatusChange(applicantId, newStatus) {
    const previousApplicant = applicants.find(
      (applicant) => applicant.id === applicantId
    );

    if (
      !previousApplicant ||
      previousApplicant.status === newStatus ||
      updatingApplicantId !== null
    ) {
      return;
    }

    try {
      setUpdatingApplicantId(applicantId);
      setStatusUpdateError("");
      setStatusUpdateMessage("");

      await updateApplicantStatus(applicantId, newStatus);

      setApplicants((previousApplicants) =>
        previousApplicants.map((applicant) =>
          applicant.id === applicantId
            ? { ...applicant, status: newStatus }
            : applicant
        )
      );

      setStatusUpdateMessage(
        `Status updated successfully for ${previousApplicant.full_name}.`
      );
    } catch (err) {
      setStatusUpdateError(
        err.message || "Failed to update applicant status."
      );
    } finally {
      setUpdatingApplicantId(null);
    }
  }

  // Build company options.
  const companies = useMemo(() => {
    if (!isSuperAdmin) {
      return assignedCompanies;
    }

    const uniqueCompanies = new Map();

    applicants.forEach((applicant) => {
      if (applicant.company_id != null) {
        uniqueCompanies.set(
          String(applicant.company_id),
          applicant.company_name || `Company ${applicant.company_id}`
        );
      }
    });

    return Array.from(uniqueCompanies, ([id, name]) => ({
      id,
      name,
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [applicants, isSuperAdmin, assignedCompanies]);

  // Get positions belonging to the selected company.
  const jobs = useMemo(() => {
    const uniqueJobs = new Map();

    applicants
      .filter(
        (applicant) =>
          selectedCompany === "all" ||
          String(applicant.company_id) === selectedCompany
      )
      .forEach((applicant) => {
        uniqueJobs.set(applicant.job_id, applicant.job_title);
      });

    return Array.from(uniqueJobs, ([id, title]) => ({
      id,
      title,
    })).sort((a, b) =>
      (a.title || "").localeCompare(b.title || "")
    );
  }, [applicants, selectedCompany]);

  // Apply search and filters.
  const filteredApplicants = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return applicants.filter((applicant) => {
      const matchesCompany =
        selectedCompany === "all" ||
        String(applicant.company_id) === selectedCompany;

      const matchesJob =
        selectedJob === "all" ||
        String(applicant.job_id) === selectedJob;

      const matchesStatus =
        selectedStatus === "all" ||
        applicant.status === selectedStatus;

      const matchesSearch =
        !normalizedSearch ||
        [
          applicant.full_name,
          applicant.email,
          applicant.phone,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(normalizedSearch)
        );

      return (
        matchesCompany &&
        matchesJob &&
        matchesStatus &&
        matchesSearch
      );
    });
  }, [
    applicants,
    selectedCompany,
    selectedJob,
    selectedStatus,
    searchTerm,
  ]);

  // Sort applicants.
  const sortedApplicants = useMemo(() => {
    const sorted = [...filteredApplicants];

    switch (sortBy) {
      case "oldest":
        return sorted.sort(
          (a, b) =>
            new Date(a.applied_at) - new Date(b.applied_at)
        );

      case "name_asc":
        return sorted.sort((a, b) =>
          (a.full_name || "").localeCompare(b.full_name || "")
        );

      case "name_desc":
        return sorted.sort((a, b) =>
          (b.full_name || "").localeCompare(a.full_name || "")
        );

      case "status":
        return sorted.sort((a, b) =>
          (a.status || "").localeCompare(b.status || "")
        );

      case "newest":
      default:
        return sorted.sort(
          (a, b) =>
            new Date(b.applied_at) - new Date(a.applied_at)
        );
    }
  }, [filteredApplicants, sortBy]);

  // Statistics.
  const statistics = {
    total: filteredApplicants.length,
    applied: filteredApplicants.filter(
      (a) => a.status === "applied"
    ).length,
    shortlisted: filteredApplicants.filter(
      (a) => a.status === "shortlisted"
    ).length,
    interviews: filteredApplicants.filter(
      (a) => a.status === "interview"
    ).length,
  };

  // Pagination.
  const totalPages = Math.max(
    1,
    Math.ceil(sortedApplicants.length / pageSize)
  );

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  const paginatedApplicants = sortedApplicants.slice(
    startIndex,
    endIndex
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    selectedCompany,
    selectedJob,
    selectedStatus,
    sortBy,
    pageSize,
  ]);

  function clearFilters() {
    setSearchTerm("");
    setSelectedJob("all");
    setSelectedStatus("all");
    setStatusUpdateError("");
    setStatusUpdateMessage("");
  }

  function handleCompanyChange(event) {
    setSelectedCompany(event.target.value);
    setSelectedJob("all");
  }

  function handlePageSizeChange(event) {
    setPageSize(Number(event.target.value));
    setCurrentPage(1);
  }

  function goToPreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function goToNextPage() {
    setCurrentPage((page) =>
      Math.min(totalPages, page + 1)
    );
  }

  return (
    <div className="applicants-page">
      <div className="applicants-header">
        <div>
          <h1>Applicants</h1>
          <p>Review and manage candidate applications.</p>
        </div>

        <button
          type="button"
          className="refresh-applicants-btn"
          onClick={fetchApplicants}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <p className="applicants-error">{error}</p>
      )}

      {statusUpdateMessage && (
        <p className="status-success">
          {statusUpdateMessage}
        </p>
      )}

      {statusUpdateError && (
        <p className="status-error">
          {statusUpdateError}
        </p>
      )}

      <div className="applicants-stats">
        <div className="applicant-stat-card">
          <span>Total Applicants</span>
          <h2>{statistics.total}</h2>
        </div>

        <div className="applicant-stat-card">
          <span>Applied</span>
          <h2>{statistics.applied}</h2>
        </div>

        <div className="applicant-stat-card">
          <span>Shortlisted</span>
          <h2>{statistics.shortlisted}</h2>
        </div>

        <div className="applicant-stat-card">
          <span>Interviews</span>
          <h2>{statistics.interviews}</h2>
        </div>
      </div>

      <div className="applicants-table-container">
        <div className="applicants-table-header">
          <div>
            <h2>All Applicants</h2>
            <p>
              Review candidate applications and their progress.
            </p>
          </div>
        </div>

        <div className="applicants-filters">
          <input
            type="search"
            placeholder="Search by name, email or phone..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            className="applicant-search-input"
          />

          {(isSuperAdmin || assignedCompanies.length > 1) && (
            <select
              value={selectedCompany}
              onChange={handleCompanyChange}
              disabled={loading}
              aria-label="Filter applicants by company"
            >
              {(isSuperAdmin || assignedCompanies.length > 0) && (
                <select
                  value={selectedCompany}
                  onChange={handleCompanyChange}
                  disabled={!isSuperAdmin && assignedCompanies.length === 1}
                >
                  {isSuperAdmin && (
                    <option value="all">All Companies</option>
                  )}

                  {(isSuperAdmin ? companies : assignedCompanies).map(
                    (company) => (
                      <option
                        key={company.id}
                        value={String(company.id)}
                      >
                        {company.name}
                      </option>
                    )
                  )}
                </select>
              )}

          <select
            value={selectedJob}
            onChange={(event) =>
              setSelectedJob(event.target.value)
            }
          >
            <option value="all">All Positions</option>

            {jobs.map((job) => (
              <option key={job.id} value={String(job.id)}>
                {job.title}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(event.target.value)
            }
          >
            <option value="all">All Statuses</option>
            <option value="applied">Applied</option>
            <option value="screening">Screening</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interview">Interview</option>
            <option value="offered">Offered</option>
            <option value="hired">Hired</option>
            <option value="rejected">Rejected</option>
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
            <option value="status">Status</option>
          </select>

          <button
            type="button"
            className="clear-filters-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        {loading ? (
          <p className="applicants-message">
            Loading applicants...
          </p>
        ) : error ? (
          <p className="applicants-message">
            Unable to load applicants.
          </p>
        ) : filteredApplicants.length === 0 ? (
          <div className="applicants-empty">
            <h3>No applicants found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <>
            <div className="applicants-results-count">
              Showing {startIndex + 1}–
              {Math.min(endIndex, sortedApplicants.length)} of{" "}
              {sortedApplicants.length} applicants
            </div>

            <div className="applicants-table-scroll">
              <table className="applicants-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Company</th>
                    <th>Position</th>
                    <th>Applied On</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedApplicants.map((applicant) => (
                    <tr
                      key={applicant.id}
                      onClick={() =>
                        onViewApplicant?.(applicant.id)
                      }
                      style={{ cursor: "pointer" }}
                    >
                      <td>
                        <strong>{applicant.full_name}</strong>
                      </td>

                      <td>{applicant.email}</td>
                      <td>{applicant.phone}</td>
                      <td>{applicant.company_name}</td>
                      <td>{applicant.job_title}</td>

                      <td>
                        {applicant.applied_at
                          ? new Date(
                              applicant.applied_at
                            ).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "N/A"}
                      </td>

                      <td
                        onClick={(event) =>
                          event.stopPropagation()
                        }
                      >
                        <select
                          className={`applicant-status ${applicant.status}`}
                          value={applicant.status}
                          aria-label={`Change status for ${applicant.full_name}`}
                          disabled={
                            updatingApplicantId !== null
                          }
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          onChange={(event) =>
                            handleStatusChange(
                              applicant.id,
                              event.target.value
                            )
                          }
                        >
                          {APPLICANT_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status.charAt(0).toUpperCase() +
                                status.slice(1)}
                            </option>
                          ))}
                        </select>

                        {updatingApplicantId === applicant.id && (
                          <span className="status-saving">
                            Saving...
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="applicants-pagination">
              <div className="pagination-page-size">
                <label htmlFor="applicantPageSize">
                  Rows per page:
                </label>

                <select
                  id="applicantPageSize"
                  value={pageSize}
                  onChange={handlePageSizeChange}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <div className="pagination-navigation">
                <span className="pagination-page-info">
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
    </div>
  );
}

export default Applicants;
