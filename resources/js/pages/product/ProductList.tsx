import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { productList } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Button, Checkbox, createTheme, ThemeProvider } from '@mui/material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Trash2 } from "lucide-react";

interface Product {
    id: number;
    name: string;
    sku: string;
    description: string;
    price: number;
    stock: number;
    is_active: boolean;
    category_id: number | null;
}
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Product/Product List',
        href: productList().url,
    },
];
export default function ProductList() {
    const [rows, setRows] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [darkMode, setDarkMode] = useState(false);
    const [paginationModel, setPaginationModel] = useState({
        pageSize: 10,
        page: 0,
    });
    // Detect dark mode from document
    useEffect(() => {
        const isDark = document.documentElement.classList.contains('dark');
        setDarkMode(isDark);
    }, []);

    // Fetch data from backend
    useEffect(() => {
        axios
            .get('/api/products')
            .then((res) => setRows(res.data.data))
            .catch((err) => console.error('Error fetching products:', err))
            .finally(() => setLoading(false));
    }, []);

    // Toggle individual row selection
    const handleToggleRow = (id: number) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    // Toggle all rows
    const handleToggleAll = () => {
        if (selectedIds.length === rows.length) {
            setSelectedIds([]); // unselect all
        } else {
            setSelectedIds(rows.map((row) => row.id)); // select all
        }
    };

    // Show selected product names
    const handleViewSelected = () => {
        const selectedProducts = rows.filter((row) => selectedIds.includes(row.id));
        if (!selectedProducts.length) {
            alert('No products selected!');
            return;
        }
        alert('Selected products:\n' + selectedProducts.map((p) => p.id).join(', '));
    };

    // Define columns
    const columns: GridColDef[] = [
        {
            field: 'select',
            headerName: '',
            width: 50,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            renderHeader: () => (
                <Checkbox
                    checked={selectedIds.length > 0 && selectedIds.length === rows.length}
                    indeterminate={selectedIds.length > 0 && selectedIds.length < rows.length}
                    onChange={handleToggleAll}
                />
            ),
            renderCell: (params: GridRenderCellParams) => (
                <Checkbox checked={selectedIds.includes(params.row.id)} onChange={() => handleToggleRow(params.row.id)} />
            ),
        },
        // { field: 'id', headerName: 'ID', width: 80 },
        { field: 'name', headerName: 'Name', flex: 1 },
        { field: 'sku', headerName: 'SKU', width: 120 },
        { field: 'price', headerName: 'Price', width: 120, type: 'number' },
        { field: 'stock', headerName: 'Stock', width: 120, type: 'number' },
        {
            field: 'category_id',
            headerName: 'Category',
            width: 140,
            valueGetter: (params) => params ?? '',
        },
    ];

    // Apply theme (dark/light)
    const theme = createTheme({
        palette: {
            mode: darkMode ? 'dark' : 'light',
        },
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Product List" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative flex-1 rounded-xl border border-sidebar-border/70 md:min-h-min dark:border-sidebar-border">
                    <ThemeProvider theme={theme}>
                        <div className="mt-4 flex justify-end">
                            <div className="mb-2 w-max bg-white pr-4 dark:bg-neutral-900">
                                <Button
                                    variant="contained"
                                    color="error"
                                    onClick={handleViewSelected}
                                    disabled={!selectedIds.length}
                                    startIcon={<Trash2 size={18} />}
                                >
                                    DELETE ALL
                                </Button>
                            </div>
                        </div>

                        <DataGrid
                            rows={rows}
                            columns={columns}
                            loading={loading}
                            pagination
                            pageSizeOptions={[10, 20, 40, rows.length]}
                            paginationModel={paginationModel}
                            onPaginationModelChange={(model) => setPaginationModel(model)}
                        />
                    </ThemeProvider>
                    <PlaceholderPattern className="pointer-events-none absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                </div>
            </div>
        </AppLayout>
    );
}
