import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AvatarGroupCount } from "../src/components/avatar";
import { MemberAvatarStack, memberSummary } from "../src/components/member-avatar-stack";
import { TooltipProvider } from "../src/components/tooltip";

describe("memberSummary", () => {
  it("names the first two by first name and counts the rest", () => {
    const members = [
      { name: "Maya Chen" },
      { name: "Theo Grant" },
      { name: "Sam Lee" },
      { name: "Riley Park" },
    ];

    expect(memberSummary(members)).toBe("Maya, Theo +2");
  });

  it("falls back to the email's local part and counts members without either", () => {
    expect(memberSummary([{ name: null, email: "maya@inbeat.co" }, { name: null }])).toBe(
      "maya +1",
    );
  });

  it("is empty when nobody has a name or email", () => {
    expect(memberSummary([{ name: null }])).toBe("");
  });
});

describe("MemberAvatarStack", () => {
  it("says Empty without members, or the label the app gives", () => {
    expect(renderToStaticMarkup(<MemberAvatarStack members={[]} />)).toContain(">Empty<");
    expect(
      renderToStaticMarkup(<MemberAvatarStack members={null} emptyLabel="No team" />),
    ).toContain(">No team<");
  });

  it("sizes the +N count by the avatars beside it, with no size of its own", () => {
    const members = ["Maya Chen", "Theo Grant", "Sam Lee", "Riley Park"].map((name) => ({
      id: name,
      name,
      imageUrl: null,
    }));
    const countClass = (markup: string) =>
      markup.match(/data-slot="avatar-group-count" class="([^"]+)"/)?.[1];

    expect(
      countClass(
        renderToStaticMarkup(
          <TooltipProvider>
            <MemberAvatarStack members={members} />
          </TooltipProvider>,
        ),
      ),
    ).toBe(countClass(renderToStaticMarkup(<AvatarGroupCount />)));
  });
});
