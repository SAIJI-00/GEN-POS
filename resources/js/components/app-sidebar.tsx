import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { currentStock, customerList, dailySalesSummary, dashboard, productList, returnsRefunds, salesPos, userList} from '@/routes';
import { type NavItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { BookOpen, Box, Coins, FileChartColumn, Folder, LayoutGrid, RefreshCcw, User, UserRoundCog, Warehouse } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
        icon: LayoutGrid,
        roles: ['admin', 'manager'],
    },
    {
        title: 'Sales/POS',
        href: salesPos().url,
        icon: Coins,
        roles: ['cashier', 'manager', 'admin'],
    },
    {
        title: 'Returns/Refunds',
        href: returnsRefunds().url,
        icon: RefreshCcw,
    },
    {
        title: 'Products',
        icon: Box,
        roles: ['admin', 'manager'],
        children: [
          { title: "Product List", href: productList().url },
          { title: "Add Product", href: "/add-product" },
          { title: "Categories", href: "/categories" },
        ],
    },
    {
        title: 'Inventory',
        icon: Warehouse,
        roles: ['admin', 'manager'],
        children: [
          { title: "Current Stock", href: currentStock().url},
          { title: "Stock Adjustment", href: "/stock-adjustment" },
          { title: "Transfers", href: "/transfers" },
          { title: "Supplier Management", href: "/supplier-management" },
        ],
    },
    {
        title: 'Customer',
        icon: User,
        roles: ['admin', 'manager'],
        children: [
          { title: "Customer List", href: customerList().url },
          { title: "Purchase History", href: "/purchase-history" },
          { title: "Loyalty & Discounts", href: "/loyalt-discounts" },
        ],
    },
    {
        title: 'Reports',
        icon: FileChartColumn,
        roles: ['admin', 'manager'],
        children: [
          { title: "Daily Sales Summary", href: dailySalesSummary().url },
          { title: "Sales by Cashier", href: "/sales-by-cashier" },
          { title: "Top-Selling Products", href: "/top-selling-products" },
          { title: "Profit Margins", href: "/profit-margins" },
          { title: "Inventory Valuation", href: "/inventory-valuation" },
        ],
    },
    {
        title: 'Users & Roles',
        icon: UserRoundCog,
        roles: ['admin'],
        children: [
          { title: "User List", href: userList().url },
          { title: "Add/Edit Users", href: "/add-edit-user" },
          { title: "Roles Permissions", href: "/role-permissions" },
          { title: "Profit Margins", href: "/profit-margins" },
          { title: "Inventory Valuation", href: "/inventory-valuation" },
        ],
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props as any;
    const role = auth?.user?.role ?? 'guest';

    const filterByRole = (items: NavItem[]): NavItem[] =>
        items
            .map(item => {
                if (item.roles && !item.roles.includes(role)) {
                    return null;
                }
                if (item.children) {
                    const filteredChildren = filterByRole(item.children);
                    if (filteredChildren.length > 0) {
                        return { ...item, children: filteredChildren };
                    }
                }
                return item;
            })
            .filter(Boolean) as NavItem[];

    const filteredNavItems = filterByRole(mainNavItems);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard().url} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={filteredNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
