"use client";

import { useEffect, useState } from "react";
import type { Alert } from "@/types/alert";

export default function Home() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  if (loading) {
    return <p>Loading alerts...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  return (
    <main>
      <h1>Security Alerts</h1>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Source</th>
            <th>Created At</th>
            <th>Assignee</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr key={alert.id}>
              <td>{alert.id}</td>
              <td>{alert.title}</td>
              <td>{alert.severity}</td>
              <td>{alert.status}</td>
              <td>{alert.source}</td>
              <td>{alert.createdAt}</td>
              <td>{alert.assignee ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
