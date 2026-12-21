"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Alert,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { EmptyState, LoadingSkeleton, PageHeader, SectionCard } from "@/components/ui";

type SignupRequestRow = {
  id: string;
  email: string;
  full_name: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

type LoginRequestRow = {
  id: string;
  email: string;
  role: "agency_admin" | "agency_staff" | "client";
  accepted_at: string | null;
  expires_at: string;
  created_at: string;
};

type AccountType = "client" | "staff" | "";

function accountTypeLabel(role: LoginRequestRow["role"]) {
  if (role === "agency_staff") return "Staff";
  if (role === "client") return "Client";
  return role;
}

export function SignupRequestsView({
  canSendLoginRequest = false,
}: {
  canSendLoginRequest?: boolean;
}) {
  const [rows, setRows] = useState<SignupRequestRow[]>([]);
  const [loginRequests, setLoginRequests] = useState<LoginRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(canSendLoginRequest);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("");
  const [sending, setSending] = useState(false);
  const [createdLoginUrl, setCreatedLoginUrl] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/signup-requests?status=pending");
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error?.message ?? "Failed to load signup requests.");
      }
      setRows(body.requests ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Failed to load.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadLoginRequests = useCallback(async () => {
    if (!canSendLoginRequest) {
      setLoginRequests([]);
      setLoginLoading(false);
      return;
    }

    setLoginLoading(true);
    try {
      const res = await fetch("/api/v1/login-requests");
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error?.message ?? "Failed to load login requests.");
      }
      setLoginRequests(body.requests ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Failed to load login requests.");
      setLoginRequests([]);
    } finally {
      setLoginLoading(false);
    }
  }, [canSendLoginRequest]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void loadLoginRequests();
  }, [loadLoginRequests]);

  async function decide(id: string, action: "approve" | "reject") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/v1/signup-requests/${id}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error?.message ?? `Failed to ${action} request.`);
      }
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : `Failed to ${action}.`);
    } finally {
      setBusyId(null);
    }
  }

  async function sendLoginRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    setNotice(null);
    setCreatedLoginUrl(null);
    try {
      if (accountType !== "client" && accountType !== "staff") {
        throw new Error("Select Client or Staff before sending the login request.");
      }

      const res = await fetch("/api/v1/login-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail,
          fullName: inviteName,
          accountType,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error?.message ?? "Failed to send login request.");
      }

      setNotice(
        `Login request created for ${inviteEmail.trim()}. Share the login link below. They must open it, reset the password, and then sign in.`,
      );
      setCreatedLoginUrl(
        typeof body.loginUrl === "string" ? body.loginUrl : null,
      );
      setInviteEmail("");
      setInviteName("");
      setAccountType("");
      await loadLoginRequests();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Failed to send login request.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Signup requests"
        description="Client self-signups wait here until agency admin or staff verify and activate the account."
        actions={
          <Button variant="outlined" onClick={() => void load()} disabled={loading}>
            Refresh
          </Button>
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      {notice ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          {notice}
          {createdLoginUrl ? (
            <Stack spacing={1} sx={{ mt: 1.5 }}>
              <Typography variant="body2" sx={{ wordBreak: "break-all" }}>
                {createdLoginUrl}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                onClick={() => void navigator.clipboard.writeText(createdLoginUrl)}
              >
                Copy login link
              </Button>
            </Stack>
          ) : null}
        </Alert>
      ) : null}

      <Stack spacing={2}>
      {canSendLoginRequest ? (
        <SectionCard
          title="Send login request"
          subheader="Invite a client or staff member. Share the login link, then they reset the password before signing in."
        >
          <Stack
            component="form"
            spacing={2}
            onSubmit={(event) => void sendLoginRequest(event)}
            sx={{ mb: 3 }}
          >
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <TextField
                label="Full name"
                value={inviteName}
                onChange={(event) => setInviteName(event.target.value)}
                fullWidth
              />
              <TextField
                label="Email"
                type="email"
                required
                value={inviteEmail}
                onChange={(event) => setInviteEmail(event.target.value)}
                fullWidth
              />
              <FormControl fullWidth required>
                <InputLabel id="login-request-account-type">Account type</InputLabel>
                <Select
                  labelId="login-request-account-type"
                  label="Account type"
                  value={accountType}
                  onChange={(event) =>
                    setAccountType(event.target.value as AccountType)
                  }
                >
                  <MenuItem value="client">Client</MenuItem>
                  <MenuItem value="staff">Staff</MenuItem>
                </Select>
              </FormControl>
            </Stack>
            <Stack direction="row" justifyContent="flex-end">
              <Button type="submit" variant="contained" disabled={sending}>
                {sending ? "Sending…" : "Send login request"}
              </Button>
            </Stack>
          </Stack>

          {loginLoading ? <LoadingSkeleton variant="table" /> : null}
          {!loginLoading && loginRequests.length === 0 ? (
            <EmptyState
              title="No login requests sent"
              description="Sent client and staff login requests appear here."
            />
          ) : null}
          {!loginLoading && loginRequests.length > 0 ? (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Email</TableCell>
                  <TableCell>Account type</TableCell>
                  <TableCell>Sent</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loginRequests.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{accountTypeLabel(row.role)}</TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(row.created_at).toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={row.accepted_at ? "Password set" : "Waiting for password reset"}
                        color={row.accepted_at ? "success" : "warning"}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : null}
        </SectionCard>
      ) : null}

      <SectionCard title="Pending verification">
        {loading ? <LoadingSkeleton variant="table" /> : null}
        {!loading && rows.length === 0 ? (
          <EmptyState
            title="No pending signups"
            description="When a client requests access, it appears here for approval."
          />
        ) : null}
        {!loading && rows.length > 0 ? (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Requested</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.full_name || "—"}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(row.created_at).toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={row.status} color="warning" />
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        size="small"
                        variant="contained"
                        disabled={busyId === row.id}
                        onClick={() => void decide(row.id, "approve")}
                      >
                        Approve
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        disabled={busyId === row.id}
                        onClick={() => void decide(row.id, "reject")}
                      >
                        Reject
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
      </SectionCard>
      </Stack>
    </>
  );
}
