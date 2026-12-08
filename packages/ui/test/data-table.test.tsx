import type { ColumnDef } from "@tanstack/react-table";
import { DownloadIcon, FolderPlusIcon, LinkIcon } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DataTable, getSelectionColumn } from "../src/components/data-table";
import {
  type DataTableSelectionAction,
  DataTableSelectionBar,
} from "../src/components/data-table-selection-bar";
import { DataTableShell } from "../src/components/data-table-shell";
import {
  Table,
  TableBody,
  TableCell,
  TableGroupRow,
  TableHead,
  TableHeader,
  TableRow,
} from "../src/components/table";
import { TooltipProvider } from "../src/components/tooltip";

type Creator = { id: string; name: string; followers: number };

const CREATORS: Creator[] = [
  { id: "maya", name: "Maya Okafor", followers: 284_000 },
  { id: "lucas", name: "Lucas Ferreira", followers: 1_240_000 },
];

const COLUMNS: ColumnDef<Creator>[] = [
  getSelectionColumn<Creator>(),
  { accessorKey: "name", header: "Creator", meta: { sticky: "start" } },
  { accessorKey: "followers", header: "Followers", meta: { numeric: true } },
  { id: "actions", header: "Actions", meta: { sticky: "end" } },
];

describe("DataTable", () => {
  it("freezes columns with each start column offset by the frozen columns before it", () => {
    const markup = renderToStaticMarkup(<DataTable columns={COLUMNS} data={CREATORS} />);

    expect(markup).toMatch(
      /data-sticky="start"[^>]*style="width:48px;min-width:48px;max-width:48px"/,
    );
    expect(markup).toMatch(/data-sticky="start"[^>]*style="--table-sticky-offset:48px"/);
    expect(markup).not.toContain('data-state="false"');
    expect(markup).toContain('data-sticky="end"');
    expect(markup).toContain('data-numeric="true"');
  });

  it("renders skeleton rows under the header while loading", () => {
    const markup = renderToStaticMarkup(
      <DataTable columns={COLUMNS} data={[]} isLoading loadingRowCount={3} />,
    );

    expect(markup).toContain('aria-busy="true"');
    expect(markup.match(/data-placeholder="true"/g)).toHaveLength(3);
    expect(markup).toContain(">Creator</th>");
    expect(markup).not.toContain("No results.");
  });

  it("shows the error in place of the rows and of the empty message", () => {
    const markup = renderToStaticMarkup(
      <DataTable columns={COLUMNS} data={CREATORS} error="Couldn't load creators" />,
    );

    expect(markup).toContain("Couldn&#x27;t load creators");
    expect(markup).not.toContain("Maya Okafor");
  });

  it("renders a custom empty state when there are no rows", () => {
    const markup = renderToStaticMarkup(
      <DataTable
        columns={COLUMNS}
        data={[]}
        empty={<button type="button">Clear filters</button>}
      />,
    );

    expect(markup).toContain('data-slot="data-table-status"');
    expect(markup).toContain("Clear filters");
  });

  it("replaces the table, header included, with the empty or error state", () => {
    const empty = renderToStaticMarkup(<DataTable columns={COLUMNS} data={[]} />);
    const failed = renderToStaticMarkup(
      <DataTable columns={COLUMNS} data={CREATORS} error="Couldn't load creators" />,
    );

    expect(empty).not.toContain("<table");
    expect(failed).not.toContain("<table");
  });

  it("makes rows focusable targets when onRowClick is set", () => {
    const markup = renderToStaticMarkup(
      <DataTable columns={COLUMNS} data={CREATORS} onRowClick={() => {}} />,
    );

    expect(markup.match(/<tr[^>]*tabindex="0"/g)).toHaveLength(CREATORS.length);
  });
});

function classesOf(markup: string, slot: string): string[] {
  const tag = markup.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";
  return (tag.match(/class="([^"]*)"/)?.[1] ?? "").replaceAll("&amp;", "&").split(" ");
}

describe("Table rhythm", () => {
  const markup = renderToStaticMarkup(
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Creator</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Maya Okafor</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );

  it("sets rows at 56px, which the 6px row spacing makes a 62px pitch, under a 38px header", () => {
    expect(classesOf(markup, "table-cell")).toContain("h-14");
    expect(classesOf(markup, "table-head")).toContain("h-9.5");
    expect(classesOf(markup, "table-head")).toContain("text-sm");
    expect(classesOf(markup, "table-head")).toContain("text-subtle-foreground");
  });

  it("hovers rows with the context's fill and rests controls in a cell on its chip", () => {
    expect(classesOf(markup, "table")).toContain("[--table-row-hover:var(--hover)]");
    expect(classesOf(markup, "table")).toContain("[&_td]:[--control:var(--chip)]");
  });
});

describe("truncating column", () => {
  it("takes the spare width and cuts its text inside the cell, down to a 192px floor", () => {
    const markup = renderToStaticMarkup(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell truncate>Winter launch for the northern stores</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(classesOf(markup, "table-cell")).toEqual(
      expect.arrayContaining(["w-full", "max-w-0", "min-w-48"]),
    );
    expect(markup).toContain(
      '<span class="block truncate">Winter launch for the northern stores</span>',
    );
  });

  it("is a column option in DataTable", () => {
    const markup = renderToStaticMarkup(
      <DataTable
        columns={[{ accessorKey: "name", header: "Creator", meta: { truncate: true } }]}
        data={CREATORS}
      />,
    );

    expect(markup.match(/data-truncate="true"/g)).toHaveLength(CREATORS.length);
  });

  it("leaves other cells at their content width", () => {
    const markup = renderToStaticMarkup(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Maya Okafor</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(classesOf(markup, "table-cell")).not.toContain("max-w-0");
    expect(markup).not.toContain("block truncate");
  });
});

describe("column hiding", () => {
  it("drops a column below its breakpoint in the header and every cell", () => {
    const markup = renderToStaticMarkup(
      <DataTable
        columns={[
          { accessorKey: "name", header: "Creator" },
          { accessorKey: "followers", header: "Followers", meta: { hideBelow: "md" } },
        ]}
        data={CREATORS}
      />,
    );

    expect(markup.match(/max-md:hidden/g)).toHaveLength(CREATORS.length + 1);
  });
});

describe("TableGroupRow", () => {
  it("titles a group of rows with a header cell that spans the row", () => {
    const markup = renderToStaticMarkup(
      <Table>
        <TableBody>
          <TableGroupRow colSpan={4} count={3}>
            Negotiating
          </TableGroupRow>
          <tr>
            <TableCell>Maya Okafor</TableCell>
          </tr>
        </TableBody>
      </Table>,
    );

    expect(markup).toMatch(
      /<tr data-slot="table-group-row"><th scope="rowgroup" colSpan="4"[^>]*><span[^>]*>Negotiating<span[^>]*>3<\/span><\/span><\/th><\/tr>/,
    );
  });
});

describe("DataTableSelectionBar", () => {
  it("stays above the list while nothing is selected and counts against the total", () => {
    const bar = (selectedCount: number) =>
      renderToStaticMarkup(
        <DataTableSelectionBar
          variant="inline"
          selectedCount={selectedCount}
          totalCount={5}
          onSelectAll={() => undefined}
          onClear={() => undefined}
          summary="$4,080 a year"
        />,
      );

    expect(bar(0)).toContain("None selected");
    expect(bar(2)).toContain("2 of 5 selected");
    expect(bar(2)).toContain('aria-checked="mixed"');
    expect(bar(5)).toContain('aria-checked="true"');
    expect(bar(2)).toContain("$4,080 a year");
  });

  const actions: DataTableSelectionAction[] = [
    { label: "Export", icon: <DownloadIcon />, onSelect: () => undefined, primary: true },
    { label: "Add to campaign", icon: <FolderPlusIcon />, onSelect: () => undefined },
    { label: "Copy shareable link", icon: <LinkIcon />, onSelect: () => undefined },
  ];
  const inlineBar = (barActions: DataTableSelectionAction[]) =>
    renderToStaticMarkup(
      <TooltipProvider>
        <DataTableSelectionBar
          variant="inline"
          selectedCount={2}
          totalCount={5}
          onSelectAll={() => undefined}
          onClear={() => undefined}
          actions={barActions}
        />
      </TooltipProvider>,
    );

  const namedButtonClasses = (markup: string, label: string) => {
    const tag = markup.match(new RegExp(`<button[^>]*aria-label="${label}"[^>]*>`))?.[0] ?? "";
    return (tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
  };

  it("stays one line on a narrow bar instead of wrapping its actions under the count", () => {
    const classes = classesOf(inlineBar(actions), "data-table-selection-bar");

    expect(classes).toContain("@container/selection-bar");
    expect(classes).toContain("rounded-full");
    expect(classes).not.toContain("flex-wrap");
    expect(inlineBar(actions)).not.toContain("max-sm:w-full");
  });

  it("labels each action on a wide bar and turns it into a named round icon button on a narrow one", () => {
    const markup = inlineBar(actions.slice(0, 2));

    expect(markup).toMatch(
      /@max-3xl\/selection-bar:hidden"><svg[^>]*lucide-download[^>]*>.*?<\/svg>Export<\/button>/,
    );
    expect(namedButtonClasses(markup, "Export")).toContain("@3xl/selection-bar:hidden");
    expect(namedButtonClasses(markup, "Add to campaign")).toContain("@3xl/selection-bar:hidden");
    expect(markup).not.toContain('aria-label="More actions"');
  });

  it("keeps the first of three or more actions as a button on a narrow bar and puts the rest in a menu", () => {
    const markup = inlineBar(actions);

    expect(namedButtonClasses(markup, "Export")).toContain("@3xl/selection-bar:hidden");
    expect(markup).not.toContain('aria-label="Add to campaign"');
    expect(namedButtonClasses(markup, "More actions")).toContain("@3xl/selection-bar:hidden");
  });

  it("names Clear on a narrow screen, where the floating bar shows it as an icon", () => {
    const markup = renderToStaticMarkup(
      <TooltipProvider>
        <DataTableSelectionBar selectedCount={3} onClear={() => undefined} actions={actions} />
      </TooltipProvider>,
    );

    expect(markup).toContain("3 selected");
    expect(namedButtonClasses(markup, "Clear")).toContain("@2xl/selection-bar:hidden");
    expect(markup).not.toContain('data-slot="separator"');
  });

  it("renders only its empty live region while floating with no selection", () => {
    expect(
      renderToStaticMarkup(<DataTableSelectionBar selectedCount={0} onClear={() => undefined} />),
    ).toBe('<span aria-live="polite" class="sr-only"></span>');
  });
});

describe("DataTableShell", () => {
  it("floats the table by default and frames it when asked", () => {
    const framed = renderToStaticMarkup(<DataTableShell frame />);
    const bare = renderToStaticMarkup(<DataTableShell />);

    expect(framed).toContain('data-frame="true"');
    expect(framed).toContain("border-border");
    expect(bare).not.toContain("data-frame");
    expect(bare).not.toContain("border");
  });
});

describe("DataTableShell height", () => {
  it("grows into the page's room only while it holds an empty, no-results or error state", () => {
    const markup = renderToStaticMarkup(<DataTableShell />);

    expect(markup).toContain("has-data-[slot=data-table-status]:grow");
    expect(markup).toContain("*:shrink-0");
  });

  it("drops its frame and surface while it holds one, so the message sits on the page", () => {
    const markup = renderToStaticMarkup(<DataTableShell frame />);

    expect(markup).toContain("has-data-[slot=data-table-status]:border-0");
    expect(markup).toContain("has-data-[slot=data-table-status]:bg-transparent");
  });
});
