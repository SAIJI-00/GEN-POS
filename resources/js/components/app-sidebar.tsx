import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { currentStock, customerList, dailySalesSummary, dashboard, productList, returnsRefunds, salesPos, userList} from '@/routes';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BookOpen, Box, Coins, FileChartColumn, Folder, LayoutGrid, RefreshCcw, User, UserRoundCog, Warehouse } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
        icon: LayoutGrid,
    },
    {
        title: 'Sales/POS',
        href: salesPos().url,
        icon: Coins,
    },
    {
        title: 'Returns/Refunds',
        href: returnsRefunds().url,
        icon: RefreshCcw,
    },
    {
        title: 'Products',
        icon: Box,
        children: [
          { title: "Product List", href: productList().url },
          { title: "Add Product", href: "/add-product" },
          { title: "Categories", href: "/categories" },
        ],
    },
    {
        title: 'Inventory',
        icon: Warehouse,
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
        children: [
          { title: "Customer List", href: customerList().url },
          { title: "Purchase History", href: "/purchase-history" },
          { title: "Loyalty & Discounts", href: "/loyalt-discounts" },
        ],
    },
    {
        title: 'Reports',
        icon: FileChartColumn,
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
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                {/* <NavFooter items={footerNavItems} className="mt-auto" /> */}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
