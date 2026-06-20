"use client";

import { useEffect, useMemo, useState } from "react";
import type { Alert } from "@/types/alert";

type SeverityFilter = "all" | Alert["severity"];
type StatusFilter = "all" | Alert["status"];
type SortColumn = "severity" | "status" | "source" | "createdAt";
type SortDirection = "asc" | "desc";

const SEVERITY_ORDER: Record<Alert["severity"], number> = {
  low: 1,
  medium: 2,
  high: 3,
};

const STATUS_ORDER: Record<Alert["status"], number> = {
  open: 1,
  investigating: 2,
  resolved: 3,
};

const SEVERITY_BADGE: Record<Alert["severity"], string> = {
  low: "bg-slate-200 text-slate-800",
  medium: "bg-amber-200 text-amber-900",
  high: "bg-red-200 text-red-900",
};

const STATUS_BADGE: Record<Alert["status"], string> = {
  open: "bg-orange-200 text-orange-900",
  investigating: "bg-indigo-200 text-indigo-900",
  resolved: "bg-green-200 text-green-900",
};

function SeverityBadge({ severity }: { severity: Alert["severity"] }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${SEVERITY_BADGE[severity]}`}
    >
      {severity}
    </span>
  );
}

function StatusBadge({ status }: { status: Alert["status"] }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_BADGE[status]}`}
    >
      {status}
    </span>
  );
}

function SortIndicator({
  column,
  activeColumn,
  direction,
}: {
  column: SortColumn;
  activeColumn: SortColumn;
  direction: SortDirection;
}) {
  if (column !== activeColumn) return null;
  return <span className="ml-1">{direction === "asc" ? "↑" : "↓"}</span>;
}

const inputClassName =
  "rounded border border-gray-400 bg-white px-2 py-1 text-gray-900";

export default function Home() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortColumn, setSortColumn] = useState<SortColumn>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  useEffect(() => {
    fetch("/alerts.json")
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch alerts: ${res.status}`);
        return res.json();
      })
      .then((data: Alert[]) => {
        setAlerts(data);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    setSelectedIds(new Set());
  }, [severityFilter, statusFilter, sourceFilter, searchQuery]);

  const sources = useMemo(
    () => [...new Set(alerts.map((a) => a.source))].sort(),
    [alerts]
  );

  const selectedAlert = useMemo(
    () => alerts.find((a) => a.id === selectedAlertId) ?? null,
    [alerts, selectedAlertId]
  );

  const filteredAndSortedAlerts = useMemo(() => {
    let result = alerts.filter((alert) => {
      if (severityFilter !== "all" && alert.severity !== severityFilter) {
        return false;
      }
      if (statusFilter !== "all" && alert.status !== statusFilter) {
        return false;
      }
      if (sourceFilter !== "all" && alert.source !== sourceFilter) {
        return false;
      }
      if (
        searchQuery.trim() &&
        !alert.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    result = [...result].sort((a, b) => {
      let cmp = 0;
      switch (sortColumn) {
        case "severity":
          cmp = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
          break;
        case "status":
          cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
          break;
        case "source":
          cmp = a.source.localeCompare(b.source);
          break;
        case "createdAt":
          cmp =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });

    return result;
  }, [
    alerts,
    severityFilter,
    statusFilter,
    sourceFilter,
    searchQuery,
    sortColumn,
    sortDirection,
  ]);

  const visibleIds = useMemo(
    () => filteredAndSortedAlerts.map((a) => a.id),
    [filteredAndSortedAlerts]
  );

  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const someVisibleSelected =
    visibleIds.some((id) => selectedIds.has(id)) && !allVisibleSelected;
  const selectedCount = selectedIds.size;

  function handleSort(column: SortColumn) {
    if (sortColumn === column) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  }

  function handleStatusChange(id: string, status: Alert["status"]) {
    setAlerts((prev) =>
      prev.map((alert) => (alert.id === id ? { ...alert, status } : alert))
    );
  }

  function handleBulkStatusChange(status: Alert["status"]) {
    setAlerts((prev) =>
      prev.map((alert) =>
        selectedIds.has(alert.id) ? { ...alert, status } : alert
      )
    );
    setSelectedIds(new Set());
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (allVisibleSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        visibleIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        visibleIds.forEach((id) => next.add(id));
        return next;
      });
    }
  }

  if (loading) {
    return <p className="p-6 text-gray-900">Loading alerts...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-800">Error: {error}</p>;
  }

  return (
    <main className="relative bg-white p-6 text-gray-900">
      <h1 className="mb-4 text-2xl font-semibold">Security Alerts</h1>

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          Severity
          <select
            value={severityFilter}
            onChange={(e) =>
              setSeverityFilter(e.target.value as SeverityFilter)
            }
            className={inputClassName}
          >
            <option value="all">All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          Status
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className={inputClassName}
          >
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          Source
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className={inputClassName}
          >
            <option value="all">All</option>
            {sources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          Search title
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title..."
            className={inputClassName}
          />
        </label>
      </div>

      {selectedCount > 0 && (
        <div className="sticky top-0 z-30 mb-3 flex items-center gap-4 rounded border border-gray-300 bg-gray-100 px-4 py-3">
          <span className="text-sm font-medium text-gray-900">
            {selectedCount} selected
          </span>
          <button
            type="button"
            onClick={() => handleBulkStatusChange("open")}
            className="rounded bg-orange-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-700"
          >
            Mark Open
          </button>
          <button
            type="button"
            onClick={() => handleBulkStatusChange("investigating")}
            className="rounded bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Mark Investigating
          </button>
          <button
            type="button"
            onClick={() => handleBulkStatusChange("resolved")}
            className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
          >
            Mark Resolved
          </button>
        </div>
      )}

      <p className="mb-2 text-sm text-gray-700">
        Showing {filteredAndSortedAlerts.length} of {alerts.length} alerts
      </p>

      <table className="w-full border-collapse border border-gray-400">
        <thead>
          <tr className="bg-gray-200 text-gray-900">
            <th className="w-10 border border-gray-400 px-3 py-2">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someVisibleSelected;
                }}
                onChange={toggleSelectAll}
                aria-label="Select all visible alerts"
                className="h-4 w-4"
              />
            </th>
            <th className="border border-gray-400 px-3 py-2 text-left">ID</th>
            <th className="border border-gray-400 px-3 py-2 text-left">
              Title
            </th>
            <th
              className="cursor-pointer border border-gray-400 px-3 py-2 text-left select-none"
              onClick={() => handleSort("severity")}
            >
              Severity
              <SortIndicator
                column="severity"
                activeColumn={sortColumn}
                direction={sortDirection}
              />
            </th>
            <th
              className="cursor-pointer border border-gray-400 px-3 py-2 text-left select-none"
              onClick={() => handleSort("status")}
            >
              Status
              <SortIndicator
                column="status"
                activeColumn={sortColumn}
                direction={sortDirection}
              />
            </th>
            <th
              className="cursor-pointer border border-gray-400 px-3 py-2 text-left select-none"
              onClick={() => handleSort("source")}
            >
              Source
              <SortIndicator
                column="source"
                activeColumn={sortColumn}
                direction={sortDirection}
              />
            </th>
            <th
              className="cursor-pointer border border-gray-400 px-3 py-2 text-left select-none"
              onClick={() => handleSort("createdAt")}
            >
              Created At
              <SortIndicator
                column="createdAt"
                activeColumn={sortColumn}
                direction={sortDirection}
              />
            </th>
            <th className="border border-gray-400 px-3 py-2 text-left">
              Assignee
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredAndSortedAlerts.map((alert) => (
            <tr
              key={alert.id}
              onClick={() => setSelectedAlertId(alert.id)}
              className={`cursor-pointer hover:bg-gray-50 ${
                selectedAlertId === alert.id ? "bg-blue-100" : "bg-white"
              } ${selectedIds.has(alert.id) ? "ring-1 ring-inset ring-blue-400" : ""}`}
            >
              <td
                className="border border-gray-400 px-3 py-2"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.has(alert.id)}
                  onChange={() => toggleSelect(alert.id)}
                  aria-label={`Select alert ${alert.id}`}
                  className="h-4 w-4"
                />
              </td>
              <td className="border border-gray-400 px-3 py-2">{alert.id}</td>
              <td className="border border-gray-400 px-3 py-2">
                {alert.title}
              </td>
              <td className="border border-gray-400 px-3 py-2">
                <SeverityBadge severity={alert.severity} />
              </td>
              <td className="border border-gray-400 px-3 py-2">
                <StatusBadge status={alert.status} />
              </td>
              <td className="border border-gray-400 px-3 py-2">
                {alert.source}
              </td>
              <td className="border border-gray-400 px-3 py-2">
                {alert.createdAt}
              </td>
              <td className="border border-gray-400 px-3 py-2">
                {alert.assignee ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedAlert && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40"
            onClick={() => setSelectedAlertId(null)}
          />
          <aside
            className="fixed top-0 right-0 z-50 flex h-full w-96 flex-col border-l border-gray-400 bg-white p-6 text-gray-900 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Alert Details</h2>
              <button
                type="button"
                onClick={() => setSelectedAlertId(null)}
                className="rounded border border-gray-400 bg-white px-2 py-1 text-sm font-medium text-gray-900 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <dl className="flex flex-col gap-3 text-sm">
              <div>
                <dt className="font-medium text-gray-600">ID</dt>
                <dd className="text-gray-900">{selectedAlert.id}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Title</dt>
                <dd className="text-gray-900">{selectedAlert.title}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Severity</dt>
                <dd>
                  <SeverityBadge severity={selectedAlert.severity} />
                </dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Status</dt>
                <dd>
                  <StatusBadge status={selectedAlert.status} />
                </dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Source</dt>
                <dd className="text-gray-900">{selectedAlert.source}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Created At</dt>
                <dd className="text-gray-900">{selectedAlert.createdAt}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Assignee</dt>
                <dd className="text-gray-900">
                  {selectedAlert.assignee ?? "—"}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Update Status
              </label>
              <select
                value={selectedAlert.status}
                onChange={(e) =>
                  handleStatusChange(
                    selectedAlert.id,
                    e.target.value as Alert["status"]
                  )
                }
                className={`w-full ${inputClassName}`}
              >
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </aside>
        </>
      )}
    </main>
  );
}
