import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  AppShell,
  AppShellHeaderActions,
  AppShellNav,
  AppShellTitle,
} from "../src/components/app-shell";
import { Badge } from "../src/components/badge";
import { DropdownMenuItem } from "../src/components/dropdown-menu";
import { NavUser, NavUserMenu } from "../src/components/nav-user";
import { SidebarMenuButton, SidebarProvider } from "../src/components/sidebar";
import { TooltipProvider } from "../src/components/tooltip";

describe("AppShell", () => {
  it("keeps the sidebar layout by default", () => {
    const markup = renderToStaticMarkup(
      <AppShell sidebarHeader="Pool" sidebar={null}>
        Page
      </AppShell>,
    );

    expect(markup).toContain('data-slot="sidebar"');
    expect(markup).not.toContain('data-layout="topbar"');
  });

  it("sets the sidebar on the grey canvas beside the inset panel, collapsing to an icon rail", () => {
    const markup = renderToStaticMarkup(
      <AppShell sidebarHeader="Pool" sidebar={null} defaultOpen={false}>
        Page
      </AppShell>,
    );

    expect(markup).toMatch(
      /data-collapsible="icon" data-variant="inset" data-side="left" data-slot="sidebar"/,
    );
    expect(markup).toMatch(/data-slot="app-shell-content" class="[^"]*\bscroll-area\b/);
  });

  it("renders the top bar without a sidebar, its links inline from md", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <AppShell
          layout="topbar"
          topbarBrand="inBeat"
          topbarNav={
            <AppShellNav
              items={[{ title: "Clients", isActive: true }, { title: "Database" }]}
              renderLink={(item, content) => <a href={`/${item.title}`}>{content}</a>}
            />
          }
          topbarActions={<button type="button">Account</button>}
        >
          Page
        </AppShell>
      </TooltipProvider>,
    );

    expect(markup).toContain('data-layout="topbar"');
    expect(markup).not.toContain('data-slot="sidebar"');
    expect(markup).toMatch(/<nav aria-label="Main" class="hidden[^"]*md:flex/);
    expect(markup).toMatch(/data-slot="nav-links" data-orientation="horizontal"/);
    expect(markup).toContain("Open menu");
  });

  it("lets a long app name end in an ellipsis in the phone top bar", () => {
    const markup = renderToStaticMarkup(
      <AppShell layout="topbar" topbarBrand={<AppShellTitle>Impact & Recognition</AppShellTitle>}>
        Page
      </AppShell>,
    );
    const brandClasses = (
      markup.match(/<div class="([^"]*)"><span data-slot="app-shell-title"/)?.[1] ?? ""
    ).split(" ");
    const titleClasses = (
      markup.match(/data-slot="app-shell-title" class="([^"]*)"/)?.[1] ?? ""
    ).split(" ");

    expect(brandClasses).toEqual(expect.arrayContaining(["min-w-0", "md:shrink-0"]));
    expect(brandClasses).not.toContain("shrink-0");
    expect(titleClasses).toEqual(expect.arrayContaining(["min-w-0", "text-ellipsis"]));
  });

  it("shows header actions inline from md and a menu trigger below it", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <AppShellHeaderActions menu={null}>
          <button type="button">Language</button>
        </AppShellHeaderActions>
      </TooltipProvider>,
    );

    expect(markup).toMatch(
      /<div class="hidden[^"]*md:flex"><button type="button">Language<\/button><\/div>/,
    );
    expect(markup).toMatch(/<button[^>]*class="[^"]*md:hidden"[^>]*aria-label="More actions"/);
  });

  it("sizes every topbar piece from the one control-sm height", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <AppShell
          layout="topbar"
          topbarBrand="The Album"
          topbarNav={
            <AppShellNav
              items={[{ title: "Mission", isActive: true }]}
              renderLink={(item, content) => <a href={`/${item.title}`}>{content}</a>}
            />
          }
          topbarActions={
            <>
              <Badge size="lg">5 / 19</Badge>
              <NavUser
                variant="avatar"
                name="Ana Ferreira"
                email="ana@example.com"
                onSignOut={() => {}}
              />
            </>
          }
        >
          Page
        </AppShell>
      </TooltipProvider>,
    );

    expect(markup).toMatch(/data-slot="nav-link"[^>]*class="[^"]*\bh-control-sm\b/);
    expect(markup).toMatch(/data-slot="badge"[^>]*class="[^"]*\bh-control-sm\b/);
    expect(markup).toMatch(/data-slot="avatar"[^>]*class="[^"]*\bsize-control-sm\b/);
    expect(markup).not.toMatch(/\b(?:h|size)-9\b/);
  });

  it("fills the active sidebar item with ink and rings it in white", () => {
    const markup = renderToStaticMarkup(
      <SidebarProvider>
        <SidebarMenuButton isActive>Collaborations</SidebarMenuButton>
      </SidebarProvider>,
    );
    const buttonClass = (
      markup.match(/data-slot="sidebar-menu-button"[^>]*class="([^"]*)"/)?.[1] ?? ""
    ).replaceAll("&amp;", "&");

    expect(buttonClass.split(" ")).toEqual(
      expect.arrayContaining([
        "data-[active=true]:bg-primary",
        "data-[active=true]:text-primary-foreground",
        "data-[active=true]:hover:bg-primary",
        "data-[active=true]:focus-visible:outline-primary-foreground",
        "data-[active=true]:[&_svg:not([data-slot=badge]_svg)]:text-primary-foreground!",
      ]),
    );
    expect(buttonClass).not.toContain("data-[active=true]:text-foreground");
    expect(buttonClass).not.toContain("data-[active=true]:bg-card");
  });

  it("shows the app's monogram in place of its name when the sidebar collapses", () => {
    const monogramOf = (markup: string) =>
      markup.match(
        /<span aria-hidden="true" data-slot="app-shell-monogram"[^>]*>([^<]*)<\/span>/,
      )?.[1];

    expect(monogramOf(renderToStaticMarkup(<AppShellTitle>Pool</AppShellTitle>))).toBe("P");
    expect(
      monogramOf(
        renderToStaticMarkup(
          <AppShellTitle asChild>
            <a href="/">Impact &amp; Recognition</a>
          </AppShellTitle>,
        ),
      ),
    ).toBe("I");
    expect(
      monogramOf(renderToStaticMarkup(<AppShellTitle monogram="IR">Impact</AppShellTitle>)),
    ).toBe("IR");
    expect(
      renderToStaticMarkup(
        <AppShellTitle asChild>
          <a href="/">Pool</a>
        </AppShellTitle>,
      ),
    ).toMatch(/^<a href="\/"[^>]*>Pool<span aria-hidden="true" data-slot="app-shell-monogram"/);
  });
});

describe("NavUserMenu", () => {
  it("lists text-only account items with no separator, since Sign out is not destructive", () => {
    const markup = renderToStaticMarkup(
      <DropdownMenuPrimitive.Root open>
        <DropdownMenuPrimitive.Content>
          <NavUserMenu name="Maya Thompson" email="maya@inbeat.agency" onSignOut={() => {}}>
            <DropdownMenuItem>Account</DropdownMenuItem>
          </NavUserMenu>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Root>,
    );
    const labelClass = markup.match(/data-slot="dropdown-menu-label" class="([^"]*)"/)?.[1] ?? "";

    expect(markup).toMatch(/data-slot="dropdown-menu-item"[^>]*>Sign out<\/div>/);
    expect(markup).not.toContain('data-slot="dropdown-menu-separator"');
    expect(markup).not.toMatch(/data-slot="dropdown-menu-item"[^>]*>[^<]*<svg/);
    expect(labelClass.split(" ")).toContain("px-3");
  });
});
