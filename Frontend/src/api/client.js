
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

// Add the JWT token to protected API requests.
function getAuthHeaders(extraHeaders = {}) {
  const token = localStorage.getItem("access_token");

  return {
    ...extraHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Fetch companies
export async function getCompanies() {
  const response = await fetch(`${API_BASE_URL}/companies`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || `Failed to fetch companies: ${response.status}`
    );
  }

  return data;
}

// Create a company
export async function createCompany(companyData) {
  const response = await fetch(`${API_BASE_URL}/companies`, {
    method: "POST",
    headers: getAuthHeaders({
      "Content-Type": "application/json",
    }),
    body: JSON.stringify(companyData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create company.");
  }

  return data;
}

// Update a company
export async function updateCompany(companyId, companyData) {
  const response = await fetch(
    `${API_BASE_URL}/companies/${companyId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(companyData),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update company.");
  }

  return data;
}

// Delete a company
export async function deleteCompany(companyId) {
  const response = await fetch(
    `${API_BASE_URL}/companies/${companyId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to delete company.");
  }

  return data;
}



/* ==============================
   USER MANAGEMENT API
============================== */

// Get users belonging to a company
export async function getCompanyUsers(companyId, isActive = null) {
  const params = new URLSearchParams();

  if (isActive !== null) {
    params.set("is_active", String(isActive));
  }

  const query = params.toString();
  const url = `${API_BASE_URL}/users/company/${companyId}${
    query ? `?${query}` : ""
  }`;

  const response = await fetch(url, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch company users.");
  }

  return data;
}

// Create a user and assign them to a company
export async function createUser(userData) {
  const response = await fetch(`${API_BASE_URL}/users/`, {
    method: "POST",
    headers: getAuthHeaders({
      "Content-Type": "application/json",
    }),
    body: JSON.stringify(userData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create user.");
  }

  return data;
}

// Change a user's role within a company
export async function updateCompanyUserRole(
  userId,
  companyId,
  role
) {
  const response = await fetch(
    `${API_BASE_URL}/users/${userId}/companies/${companyId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({ role }),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update user role.");
  }

  return data;
}

// Remove a user's assignment from a company
export async function removeUserFromCompany(userId, companyId) {
  const response = await fetch(
    `${API_BASE_URL}/users/${userId}/companies/${companyId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || "Failed to remove user from company.");
  }

  return true;
}


/* ==============================
   RESTORE REMOVED USERS
============================== */

// Get users removed from a company
export async function getRemovedCompanyUsers(companyId) {
  const response = await fetch(
    `${API_BASE_URL}/users/company/${companyId}/removed`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to fetch removed company users."
    );
  }

  return data;
}

// Restore a user's previous company assignment
export async function restoreUserToCompany(userId, companyId) {
  const response = await fetch(
    `${API_BASE_URL}/users/${userId}/companies/${companyId}/restore`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to restore user to company."
    );
  }

  return data;
}



/* ==============================
   JOB MANAGEMENT API
============================== */

// Get jobs
// Super Admin: all companies
// Admin / HR / Interviewer: their assigned companies

// Get jobs with filters and server-side pagination
export async function getJobs({
  companyId = null,
  page = 1,
  pageSize = 10,
  search = "",
  status = "",
  employmentType = "",
  workMode = "",
  department = "",
} = {}) {
  const params = new URLSearchParams();

  if (companyId !== null && companyId !== "") {
    params.set("company_id", String(companyId));
  }

  params.set("page", String(page));
  params.set("page_size", String(pageSize));

  if (search.trim()) params.set("search", search.trim());
  if (status) params.set("status", status);
  if (employmentType) {
    params.set("employment_type", employmentType);
  }
  if (workMode) params.set("work_mode", workMode);
  if (department.trim()) {
    params.set("department", department.trim());
  }

  const response = await fetch(
    `${API_BASE_URL}/jobs/?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch jobs.");
  }

  return data;
}


// Get a single job
export async function getJobById(jobId) {
  const response = await fetch(
    `${API_BASE_URL}/jobs/${jobId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch job details.");
  }

  return data;
}


// Create a job
export async function createJob(jobData) {
  const response = await fetch(
    `${API_BASE_URL}/jobs/`,
    {
      method: "POST",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(jobData),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create job.");
  }

  return data;
}


// Update a job
export async function updateJob(jobId, jobData) {
  const response = await fetch(
    `${API_BASE_URL}/jobs/${jobId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(jobData),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update job.");
  }

  return data;
}


// Publish a job
export async function publishJob(jobId) {
  const response = await fetch(
    `${API_BASE_URL}/jobs/${jobId}/publish`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to publish job.");
  }

  return data;
}


// Close a job
export async function closeJob(jobId) {
  const response = await fetch(
    `${API_BASE_URL}/jobs/${jobId}/close`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to close job.");
  }

  return data;
}


// Delete a draft job
export async function deleteJob(jobId) {
  const response = await fetch(
    `${API_BASE_URL}/jobs/${jobId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to delete job.");
  }

  return true;

}



/* ==============================
   APPLICANT MANAGEMENT API
============================== */

// Get applicants with optional filters and pagination
export async function getApplicants({
  companyId = null,
  jobId = null,
  status = null,
  skip = 0,
  limit = 50,
} = {}) {
  const params = new URLSearchParams();

  if (companyId !== null) {
    params.set("company_id", String(companyId));
  }

  if (jobId !== null) {
    params.set("job_id", String(jobId));
  }

  if (status !== null) {
    params.set("status", status);
  }

  params.set("skip", String(skip));
  params.set("limit", String(limit));

  const response = await fetch(
    `${API_BASE_URL}/applicants/?${params.toString()}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch applicants.");
  }

  return data;
}


// Get a single applicant
export async function getApplicantById(applicantId) {
  const response = await fetch(
    `${API_BASE_URL}/applicants/${applicantId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch applicant details.");
  }

  return data;
}


// Update applicant status
export async function updateApplicantStatus(applicantId, newStatus) {
  const response = await fetch(
    `${API_BASE_URL}/applicants/${applicantId}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({ status: newStatus }),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update applicant status.");
  }

  return data;
}

// Get a temporary signed URL for an applicant's resume
export async function getApplicantResume(applicantId) {
  const response = await fetch(
    `${API_BASE_URL}/applicants/${applicantId}/resume`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const text = await response.text();

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `Server returned a non-JSON response (HTTP ${response.status}). ` +
        "Check API_BASE_URL and the route prefix."
    );
  }

  if (!response.ok) {
    throw new Error(data.detail || "Failed to access applicant resume.");
  }

  return data;
}
/* ==============================
   INTERVIEW MANAGEMENT API
============================== */

// Get interviews with optional filters
export async function getInterviews({
  companyId = null,
  applicantId = null,
  status = null,
} = {}) {
  const params = new URLSearchParams();

  if (companyId !== null) {
    params.set("company_id", String(companyId));
  }

  if (applicantId !== null) {
    params.set("applicant_id", String(applicantId));
  }

  if (status !== null) {
    params.set("interview_status", status);
  }

  const query = params.toString();

  const response = await fetch(
    `${API_BASE_URL}/interviews/${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch interviews.");
  }

  return data;
}


// Get a single interview
export async function getInterviewById(interviewId) {
  const response = await fetch(
    `${API_BASE_URL}/interviews/${interviewId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch interview details.");
  }

  return data;
}


// Schedule an interview
export async function createInterview(interviewData) {
  const response = await fetch(
    `${API_BASE_URL}/interviews/`,
    {
      method: "POST",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(interviewData),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to schedule interview.");
  }

  return data;
}


// Update interview details or feedback
export async function updateInterview(interviewId, interviewData) {
  const response = await fetch(
    `${API_BASE_URL}/interviews/${interviewId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(interviewData),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update interview.");
  }

  return data;
}

export async function getDashboard(companyId = null) {
  const params = new URLSearchParams();

  if (companyId !== null) {
    params.append("company_id", companyId);
  }

  const query = params.toString();

  const response = await fetch(
    `${API_BASE_URL}/dashboard/${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to load dashboard");
  }

  return response.json();
}


/* ==============================
   WEBSITE ENQUIRIES API
============================== */

// Get all enquiries submitted through the NBMC website

// Get enquiries for the selected company
export async function getEnquiries(companySlug) {
  if (!companySlug) {
    throw new Error("Please select a company to view enquiries.");
  }

  const response = await fetch(
    `${API_BASE_URL}/public/${companySlug}/enquiries/`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch enquiries.");
  }

  return data;
}