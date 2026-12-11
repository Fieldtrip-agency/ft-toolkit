import { MoreHorizontal, Pencil, Plus, Settings, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { AppNav } from "../../src/components/app-nav";
import { AppShell, AppShellTitle } from "../../src/components/app-shell";
import { Badge } from "../../src/components/badge";
import { Breadcrumb } from "../../src/components/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../src/components/dropdown-menu";
import { IconButton } from "../../src/components/icon-button";
import { StatusDot } from "../../src/components/status-dot";
import { useActiveTitle } from "./app-fixtures";
import { PoolNavUser } from "./pool-shell";
import { MY_SESSIONS, TEAM_SESSIONS } from "./proof-agent-fixtures";

type Session = (typeof MY_SESSIONS)[number];

function SessionStatusIndicator({ status }: { status: Session["batchStatus"] }) {
  if (status === "processing")
    return (
      <StatusDot tone="info" pulse label={<span className="sr-only">Batch processing</span>} />
    );
  if (status === "complete")
    return <StatusDot tone="success" label={<span className="sr-only">Batch complete</span>} />;
  if (status === "error")
    return <StatusDot tone="destructive" label={<span className="sr-only">Batch errored</span>} />;
  return null;
}

function SessionActions({ title }: { title: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton variant="dots" label={`Actions for ${title}`}>
          <MoreHorizontal />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <Pencil />
          Rename
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** One of Proof's session groups: each session with its batch status, its client and a menu. */
export function SessionGroup({
  label,
  sessions,
  defaultOpen,
  markActive,
  renderLink,
}: {
  label: string;
  sessions: readonly Session[];
  defaultOpen?: boolean;
} & Pick<ReturnType<typeof useActiveTitle>, "markActive" | "renderLink">) {
  return (
    <AppNav
      label={label}
      collapsible
      defaultOpen={defaultOpen}
      items={markActive(
        sessions.map((session) => ({
          title: session.title,
          trailing: (
            <>
              <SessionStatusIndicator status={session.batchStatus} />
              <Badge variant="secondary" size="sm">
                {session.clientCode}
              </Badge>
            </>
          ),
          actions: <SessionActions title={session.title} />,
        })),
      )}
      renderLink={renderLink}
    />
  );
}

/** Proof in the sidebar shell, on one of its sessions: the frame its session stories sit in. */
export function ProofSidebarShell({
  active = MY_SESSIONS[0]?.title ?? "",
  children,
}: {
  active?: string;
  children: ReactNode;
}) {
  const { activeTitle, markActive, renderLink } = useActiveTitle(active);
  return (
    <AppShell
      sidebarHeader={<AppShellTitle>Proof</AppShellTitle>}
      sidebar={
        <>
          <AppNav items={[{ title: "New session", icon: Plus }]} renderLink={renderLink} />
          <SessionGroup
            label="My sessions"
            sessions={MY_SESSIONS}
            markActive={markActive}
            renderLink={renderLink}
          />
          <SessionGroup
            label="Team sessions"
            sessions={TEAM_SESSIONS}
            markActive={markActive}
            renderLink={renderLink}
          />
        </>
      }
      sidebarFooter={<PoolNavUser />}
      header={
        <>
          <Breadcrumb links={[]} page={activeTitle} />
          <IconButton label="Settings" variant="ghost" size="icon-sm">
            <Settings />
          </IconButton>
        </>
      }
    >
      {children}
    </AppShell>
  );
}
