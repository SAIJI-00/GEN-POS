import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { type NavItem } from "@/types";
import { Link, usePage } from "@inertiajs/react";
import { ChevronDown } from "lucide-react";
import * as React from "react";

/**
 * Normalize href into a plain string (for matching against page.url).
 */
function getHrefString(href?: string | { url: string }): string | undefined {
  if (!href) return undefined;
  if (typeof href === "string") return href;
  return href.url;
}

export function NavMain({ items = [] }: { items: NavItem[] }) {
  const page = usePage();

  const isLinkActive = (href?: string | { url: string }) => {
    const url = getHrefString(href);
    return url ? page.url.startsWith(url) : false;
  };

  return (
    <SidebarGroup className="px-2 py-0">
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const hasChildren = "children" in item && item.children?.length;

          // manage dropdown state
          const [open, setOpen] = React.useState(
            item.children?.some((sub) => isLinkActive(sub.href)) || false
          );

          return (
            <SidebarMenuItem key={item.title}>
              {hasChildren ? (
                <>
                  <SidebarMenuButton
                    isActive={item.children?.some((sub) =>
                      isLinkActive(sub.href)
                    )}
                    tooltip={{ children: item.title }}
                    onClick={() => setOpen((prev) => !prev)}
                  >
                    {item.icon && <item.icon />}
                    <span className="flex-1">{item.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </SidebarMenuButton>

                  {open && (
                    <SidebarMenuSub>
                      {item.children?.map((sub) => (
                        <SidebarMenuSubItem key={sub.title}>
                          <SidebarMenuSubButton
                            asChild
                            isActive={isLinkActive(sub.href)}
                          >
                            <Link href={sub.href}>
                              {sub.icon && <sub.icon />}
                              <span>{sub.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  )}
                </>
              ) : (
                <SidebarMenuButton
                  asChild
                  isActive={isLinkActive(item.href)}
                  tooltip={{ children: item.title }}
                >
                  <Link href={item.href}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              )}
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
