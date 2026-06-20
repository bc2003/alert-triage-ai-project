export type Alert = {
  id: string;
  title: string;
  severity: "low" | "medium" | "high";
  status: "open" | "investigating" | "resolved";
  source: string;
  createdAt: string;
  assignee: string | null;
};
