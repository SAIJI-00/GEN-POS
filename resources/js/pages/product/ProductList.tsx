import { getBWDataGridTheme } from '@/components/theme/dataGridThemes';
import AppLayout from '@/layouts/app-layout';
import { productList } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Button,
    Checkbox,
    createTheme,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    ThemeProvider,
    Typography,
    useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import axios from 'axios';
import { BookOpen, ClipboardPen, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Product {
    id: number;
    name: string;
    sku: string;
    description: string;
    price: number;
    stock: number;
    is_active: boolean;
    category: string | null;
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
    const [paginationModel, setPaginationModel] = useState({ pageSize: 10, page: 0 });
    const [darkMode, setDarkMode] = useState(false);
    const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);

    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState<Product | null>(null);

    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'));

    // detect Tailwind dark mode
    useEffect(() => {
        setDarkMode(document.documentElement.classList.contains('dark'));
    }, []);

    // fetch products
    useEffect(() => {
        axios
            .get('/api/products')
            .then((res) => setRows(res.data.data))
            .catch((err) => console.error('Error fetching products:', err))
            .finally(() => setLoading(false));
    }, []);

    // fetch categories
    useEffect(() => {
        axios
            .get('/api/categories')
            .then((res) => setCategories(res.data))
            .catch((err) => console.error('Error fetching categories:', err));
    }, []);

    const handleToggleRow = (id: number) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const handleToggleAll = () => {
        setSelectedIds(selectedIds.length === rows.length ? [] : rows.map((row) => row.id));
    };

    const handleViewSelected = () => {
        const selectedProducts = rows.filter((row) => selectedIds.includes(row.id));
        if (!selectedProducts.length) {
            alert('No products selected!');
            return;
        }
        alert('Selected products:\n' + selectedProducts.map((p) => p.id).join(', '));
    };

    const handleOpenViewDialog = (row: Product) => {
        setSelectedRow(row);
        setViewDialogOpen(true);
    };

    const handleCloseViewDialog = () => {
        setViewDialogOpen(false);
        setTimeout(() => setSelectedRow(null), 300);
    };

    const columns: GridColDef<Product>[] = [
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
        { field: 'name', headerName: 'Name', flex: 1 },
        { field: 'sku', headerName: 'SKU', width: 120 },
        { field: 'price', headerName: 'Price', width: 120, type: 'number' },
        { field: 'stock', headerName: 'Stock', width: 120, type: 'number' },
        {
            field: 'category',
            headerName: 'Category',
            width: 160,
            type: 'singleSelect',
            valueOptions: categories.map((c) => c.name),
            editable: false,
        },
        {
            field: 'is_active',
            headerName: 'Active',
            width: 100,
            renderCell: (params: GridRenderCellParams) =>
                params.value ? <span className="font-light dark:text-green-400 text-green-600">Yes</span> : <span className="font-light dark:text-red-400 text-red-600">No</span>,
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 160,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            renderCell: (params: GridRenderCellParams) => (
                <div className="flex h-full w-full flex-row items-center justify-center gap-1">
                    <Button
                        variant="outlined"
                        color="warning"
                        onClick={() => alert(`Edit product ID: ${params.row.name}`)}
                        startIcon={<ClipboardPen size={18} />}
                    >
                        edit
                    </Button>
                    <Button variant="outlined" color="info" onClick={() => handleOpenViewDialog(params.row)} startIcon={<BookOpen size={18} />}>
                        view
                    </Button>
                </div>
            ),
        },
    ];
    const dialogTheme = darkMode ? createTheme({ palette: { mode: 'dark' } }) : createTheme({ palette: { mode: 'light' } });
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Product List" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative flex-1 rounded-xl md:min-h-min dark:border-sidebar-border">
                    <ThemeProvider theme={getBWDataGridTheme(darkMode)}>
                        <div className="mt-4 flex justify-end">
                            <div className="mr-4 mb-2 w-max bg-white dark:bg-neutral-900">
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
                </div>
            </div>

            {/* View Dialog with Dark Theme */}
            <ThemeProvider theme={dialogTheme}>
                <Dialog open={viewDialogOpen} onClose={handleCloseViewDialog} fullScreen={fullScreen} maxWidth="sm" fullWidth>
                    <DialogTitle>Product Details</DialogTitle>
                    <DialogContent dividers>
                        {selectedRow && (
                            <div className="gap-1 space-y-2">
                                <Typography className="m-2 rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]" sx={{ margin: 1 }}>
                                    <strong>Name:</strong> {selectedRow.name}
                                </Typography>
                                <Typography className="m-2 rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]" sx={{ margin: 1 }}>
                                    <strong>SKU:</strong> {selectedRow.sku}
                                </Typography>
                                <Typography className="m-2 rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]" sx={{ margin: 1 }}>
                                    <strong>Description:</strong> {selectedRow.description}
                                </Typography>
                                <div className="flex w-full flex-row gap-2">
                                    <div className="w-1/2 rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]">
                                        <strong>Price:</strong> ${selectedRow.price}
                                    </div>
                                    <Typography className="w-1/2 rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]">
                                        <strong>Stock:</strong> {selectedRow.stock}
                                    </Typography>
                                </div>
                                <div className="flex w-full flex-row gap-2">
                                    <Typography className="w-1/2 rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]">
                                        <strong>Active:</strong> {selectedRow.is_active ? 'Yes' : 'No'}
                                    </Typography>
                                    <Typography className="w-1/2 rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]">
                                        <strong>Category:</strong> {selectedRow.category || '-'}
                                    </Typography>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseViewDialog} variant="contained">
                            Close
                        </Button>
                    </DialogActions>
                </Dialog>
            </ThemeProvider>
        </AppLayout>
    );
}
