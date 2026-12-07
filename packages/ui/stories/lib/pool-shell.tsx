import { Bell, Settings, UserRound } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { AppNav } from "../../src/components/app-nav";
import { AppShell, AppShellTitle } from "../../src/components/app-shell";
import { Breadcrumb } from "../../src/components/breadcrumb";
import { DropdownMenuItem } from "../../src/components/dropdown-menu";
import { IconButton } from "../../src/components/icon-button";
import { NavUser } from "../../src/components/nav-user";
import { POOL_NAV, POOL_USER, useActiveTitle } from "./app-fixtures";

function AccountItems() {
  return (
    <>
      <DropdownMenuItem>
        <UserRound />
        Account
      </DropdownMenuItem>
      <DropdownMenuItem>
        <Settings />
        Settings
      </DropdownMenuItem>
    </>
  );
}

export function PoolNavUser({ variant }: { variant?: "sidebar" | "avatar" }) {
  return (
    <NavUser {...POOL_USER} variant={variant} onSignOut={() => undefined}>
      <AccountItems />
    </NavUser>
  );
}

export const POOL_TITLE = <AppShellTitle>Pool</AppShellTitle>;

export type PoolSidebarShellProps = Partial<
  Pick<
    ComponentProps<typeof AppShell>,
    "variant" | "headerVariant" | "collapsible" | "defaultOpen" | "sidebarWidth"
  >
> & {
  sidebarHeader?: ReactNode;
  header?: (activeTitle: string) => ReactNode;
  children: ReactNode;
};

/** Pool in the sidebar shell, on its Collaborations page: the frame every list-page story sits in. */
export function PoolSidebarShell({
  sidebarHeader = POOL_TITLE,
  header,
  children,
  ...shellProps
}: PoolSidebarShellProps) {
  const { activeTitle, markActive, renderLink } = useActiveTitle("Collaborations");
  return (
    <AppShell
      {...shellProps}
      sidebarHeader={sidebarHeader}
      sidebar={<AppNav items={markActive(POOL_NAV)} renderLink={renderLink} />}
      sidebarFooter={<PoolNavUser />}
      header={
        header?.(activeTitle) ?? (
          <>
            <Breadcrumb links={[{ label: "Pool", href: "#pool" }]} page={activeTitle} />
            <IconButton label="Notifications" variant="ghost" size="icon-sm">
              <Bell />
            </IconButton>
          </>
        )
      }
    >
      {children}
    </AppShell>
  );
}
