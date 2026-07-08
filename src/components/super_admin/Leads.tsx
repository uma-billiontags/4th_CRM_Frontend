import { useEffect, useState, useCallback } from "react";
import { Table, Button, Input, Modal } from "antd";
import {
    SearchOutlined, ReloadOutlined, EyeOutlined,
    MailOutlined, LinkOutlined, CloseOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// ── Types ─────────────────────────────────────────────────────────────────────
interface Lead {
    id: number;
    sender: string;
    receiver: string;
    subject: string;
    body: string;
    thread_id: string;
    mail_link: string;
    received_at: string;
    created_at: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmtDateTime(v?: string) {
    if (!v) return "—";
    return new Date(v).toLocaleString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
    });
}

function truncate(text: string, len: number) {
    if (!text) return "—";
    return text.length > len ? text.slice(0, len) + "…" : text;
}

function isToday(v?: string) {
    if (!v) return false;
    const d = new Date(v);
    const today = new Date();
    return (
        d.getFullYear() === today.getFullYear() &&
        d.getMonth() === today.getMonth() &&
        d.getDate() === today.getDate()
    );
}

function parseSender(raw: string): { name: string; email: string } {
    if (!raw) return { name: "—", email: "" };
    const match = raw.match(/^(.*?)\s*<(.+)>\s*$/);
    if (match) {
        return { name: match[1].trim() || match[2], email: match[2].trim() };
    }
    // No angle brackets — could be a bare email or bare name
    return raw.includes("@") ? { name: raw, email: raw } : { name: raw, email: "" };
}

// ── Sender / Receiver Cell — "Name" on top, gray email below ─────────────────
function SenderCell({ raw }: { raw: string }) {
    const { name, email } = parseSender(raw);
    return (
        <div style={{ lineHeight: 1.4 }}>
            <div style={{
                fontSize: 13, fontWeight: 700, color: "var(--text-primary)",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
                {name}
            </div>
            {email && email !== name && (
                <div style={{
                    fontSize: 12, color: "var(--text-muted)", marginTop: 2,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                    {email}
                </div>
            )}
        </div>
    );
}

// ── Stat Card — flat style matching Platform Overview cards ──────────────────
function StatCard({ label, value, changeLabel, changeType }: {
    label: string; value: number; changeLabel: string; changeType: "up" | "down" | "neutral";
}) {
    return (
        <div className="db-stat-card">
            <div className="db-stat-label">{label}</div>
            <div className="db-stat-value">{value}</div>
            <div
                className={`db-stat-change ${changeType === "neutral" ? "" : changeType}`}
                style={changeType === "neutral" ? { color: "var(--text-muted)" } : undefined}
            >
                {changeLabel}
            </div>
        </div>
    );
}

// ── Lead Detail Modal ──────────────────────────────────────────────────────────
function LeadDetailModal({ lead, onClose }: { lead: Lead | null; onClose: () => void }) {
    if (!lead) return null;

    return (
        <Modal
            open={!!lead}
            onCancel={onClose}
            footer={null}
            width={680}
            centered
            destroyOnClose
            closeIcon={
                <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: "rgba(255,255,255,0.12)", border: "1.5px solid rgba(255,255,255,0.28)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#fff", fontSize: 14, cursor: "pointer",
                }}>
                    <CloseOutlined style={{ fontSize: 13 }} />
                </div>
            }
            style={{ padding: 10, borderRadius: 16, overflow: "hidden" }}
            className="lead-detail-modal"
        >
            {/* Header */}
            <div style={{
                background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
                padding: "22px 28px 18px", display: "flex", alignItems: "flex-start", gap: 14,
            }}>
                <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: "rgba(79,70,229,0.25)", border: "1.5px solid rgba(79,70,229,0.5)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0,
                }}>
                    <MailOutlined style={{ color: "#93C5FD" }} />
                </div>
                <div style={{ minWidth: 0 }}>
                    <div style={{
                        fontSize: 16, fontWeight: 800, color: "#fff",
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                        {lead.subject || "(No subject)"}
                    </div>
                    <div style={{ fontSize: 12, color: "#93C5FD", marginTop: 4, fontWeight: 600 }}>
                        {parseSender(lead.sender).name}
                    </div>
                </div>
            </div>

            {/* Body */}
            <div style={{ padding: "20px 28px", background: "var(--bg-page)", maxHeight: "56vh", overflowY: "auto" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
                    <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                            From
                        </div>
                        <SenderCell raw={lead.sender} />
                    </div>
                    <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                            To
                        </div>
                        <SenderCell raw={lead.receiver} />
                    </div>
                    <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                            Received At
                        </div>
                        <div style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 600 }}>{fmtDateTime(lead.received_at)}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                            Thread ID
                        </div>
                        <span style={{
                            fontSize: 11, fontWeight: 700, color: "var(--blue)",
                            background: "var(--blue-bg)", border: "1px solid var(--blue)",
                            padding: "2px 8px", borderRadius: 6, display: "inline-block",
                        }}>
                            {lead.thread_id}
                        </span>
                    </div>
                </div>

                <div style={{ marginBottom: 8 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
                        Message Body
                    </div>
                    <div style={{
                        fontSize: 13, color: "var(--text-primary)", lineHeight: 1.6,
                        whiteSpace: "pre-wrap", background: "var(--bg-card)",
                        border: "1px solid var(--border)", borderRadius: 10, padding: "14px 16px",
                    }}>
                        {lead.body || "—"}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div style={{
                padding: "14px 28px", background: "var(--bg-card)", borderTop: "1px solid var(--border)",
                display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    Added {fmtDateTime(lead.created_at)}
                </span>
                <div style={{ display: "flex", gap: 10 }}>
                    {lead.mail_link && (
                        <a href={lead.mail_link} target="_blank" rel="noopener noreferrer">
                            <Button
                                icon={<LinkOutlined />}
                                style={{
                                    height: 36, borderRadius: 8, fontSize: 12, fontWeight: 700,
                                    color: "var(--accent)", borderColor: "var(--accent)", background: "var(--accent-light)",
                                }}
                            >
                                Open Mail
                            </Button>
                        </a>
                    )}
                    <Button
                        onClick={onClose}
                        style={{ height: 36, borderRadius: 8, border: "1px solid var(--border)", color: "var(--text-muted)", fontSize: 12, fontWeight: 600 }}
                    >
                        Close
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Leads() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

    const fetchLeads = useCallback(() => {
        setLoading(true);
        fetch(`${BASE_URL}/api/leads/get_leads/`, { headers: { "ngrok-skip-browser-warning": "1" } })
            .then((r) => {
                if (!r.ok) throw new Error();
                return r.json();
            })
            .then((data) => {
                const list: Lead[] = Array.isArray(data) ? data : data.leads || [];
                setLeads(list);
            })
            .catch(() => setLeads([]))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchLeads(); }, [fetchLeads]);

    const totalCount = leads.length;
    const todayCount = leads.filter((l) => isToday(l.received_at)).length;
    const uniqueSenders = new Set(leads.map((l) => l.sender)).size;

    const filtered = leads.filter((l) => {
        const q = search.toLowerCase();
        if (!q) return true;
        return (
            l.sender?.toLowerCase().includes(q) ||
            l.receiver?.toLowerCase().includes(q) ||
            l.subject?.toLowerCase().includes(q) ||
            l.thread_id?.toLowerCase().includes(q) ||
            l.body?.toLowerCase().includes(q)
        );
    });

    const columns: ColumnsType<Lead> = [
        {
            title: "Sender",
            dataIndex: "sender",
            key: "sender",
            width: 220,
            render: (v: string) => <SenderCell raw={v} />,
        },
        {
            title: "Receiver",
            dataIndex: "receiver",
            key: "receiver",
            width: 200,
            render: (v: string) => <SenderCell raw={v} />,
        },
        {
            title: "Subject",
            dataIndex: "subject",
            key: "subject",
            width: 260,
            render: (v: string) => (
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
                    {truncate(v, 60)}
                </span>
            ),
        },
        {
            title: "Body Preview",
            dataIndex: "body",
            key: "body",
            width: 260,
            render: (v: string) => (
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {truncate(v?.replace(/\s+/g, " "), 70)}
                </span>
            ),
        },
        {
            title: "Thread ID",
            dataIndex: "thread_id",
            key: "thread_id",
            width: 160,
            render: (v: string) => (
                <span style={{
                    fontSize: 11, fontWeight: 700, color: "var(--blue)",
                    background: "var(--blue-bg)", border: "1px solid var(--blue)",
                    padding: "2px 10px", borderRadius: 6, display: "inline-block", whiteSpace: "nowrap",
                }}>
                    {v}
                </span>
            ),
        },
        {
            title: "Received At",
            dataIndex: "received_at",
            key: "received_at",
            width: 160,
            render: (v: string) => (
                <span style={{ fontSize: 12, fontWeight: 500, color: "var(--text-secondary)" }}>
                    {fmtDateTime(v)}
                </span>
            ),
        },
        {
            title: "Actions",
            key: "actions",
            width: 130,
            fixed: "right",
            render: (_: any, record: Lead) => (
                <Button
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => setSelectedLead(record)}
                    style={{
                        fontSize: 11, fontWeight: 600, color: "var(--text-primary)",
                        background: "var(--accent-light)", border: "1px solid var(--border-strong)", borderRadius: 6,
                    }}
                >
                    View
                </Button>
            ),
        },
    ];

    return (
        <div>
            {/* ── Page Header ── */}
            <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", marginBottom: 18, borderBottom: "1px solid var(--border)", paddingBottom: 8,
            }}>
                <div>
                    <h1 style={{ fontSize: 17, fontWeight: 600, margin: 0, color: "var(--text-primary)" }}>
                        Leads
                    </h1>
                    <p style={{
                        fontSize: 9, color: "var(--text-muted)", margin: "4px 0 0",
                        fontWeight: 500, letterSpacing: "0.04em", textTransform: "uppercase",
                    }}>
                        Incoming email leads
                    </p>
                </div>
            </div>

            {/* ── Stat Cards ── */}
            <div className="db-stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                <StatCard
                    label="Total Leads"
                    value={totalCount}
                    changeLabel={`${todayCount} received today`}
                    changeType={todayCount > 0 ? "up" : "neutral"}
                />
                <StatCard
                    label="Received Today"
                    value={todayCount}
                    changeLabel={todayCount > 0 ? "New activity" : "No leads today"}
                    changeType={todayCount > 0 ? "up" : "neutral"}
                />
                <StatCard
                    label="Unique Senders"
                    value={uniqueSenders}
                    changeLabel="Distinct contacts"
                    changeType="neutral"
                />
            </div>

            {/* ── Search + Refresh ── */}
            <div style={{
                background: "var(--bg-card)", borderRadius: 12, padding: "14px 18px",
                border: "1px solid var(--border)", marginBottom: 16, marginTop: 4,
                display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
            }}>
                <Input
                    placeholder="Search by sender, receiver, subject, thread ID…"
                    prefix={<SearchOutlined style={{ color: "var(--text-muted)" }} />}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    allowClear
                    style={{ flex: 1, minWidth: 240, height: 36 }}
                />
                <Button
                    onClick={fetchLeads}
                    icon={<ReloadOutlined />}
                    className="db-card-action"
                    style={{ height: 36, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, paddingInline: 14 }}
                >
                    Refresh
                </Button>
                <span style={{ fontSize: 12, color: "var(--text-muted)", marginLeft: "auto" }}>
                    {filtered.length} of {leads.length} leads
                </span>
            </div>

            {/* ── Table ── */}
            <div style={{
                background: "var(--bg-card)", borderRadius: 14, border: "1px solid var(--border)",
                overflow: "hidden", boxShadow: "var(--shadow-card)",
            }}>
                <Table
                    columns={columns}
                    dataSource={filtered}
                    rowKey="id"
                    loading={loading}
                    scroll={{ x: 1200 }}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        pageSizeOptions: ["10", "20", "50"],
                        showTotal: (total, range) => `${range[0]}–${range[1]} of ${total} leads`,
                        style: { padding: "12px 16px" },
                    }}
                    rowClassName={() => "client-table-row"}
                    style={{ fontSize: 13 }}
                />
            </div>

            <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)} />

            <style>{`
                .lead-detail-modal .ant-modal-content {
                    padding: 0 !important;
                    border-radius: 16px !important;
                    overflow: hidden !important;
                    border: none !important;
                }
                .lead-detail-modal .ant-modal-header { display: none !important; }
                .lead-detail-modal .ant-modal-close { display: none !important; }
                .lead-detail-modal .ant-modal-body { padding: 0 !important; }
            `}</style>
        </div>
    );
}