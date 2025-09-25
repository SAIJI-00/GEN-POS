import ProductDialog from '@/components/dialogs/ProductDialog';
import { getBWDataGridTheme } from '@/components/theme/dataGridThemes';
import AppLayout from '@/layouts/app-layout';
import { productList } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Alert,
    Button,
    Checkbox,
    createTheme,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Drawer,
    FormControl,
    IconButton,
    InputLabel,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    MenuItem as MuiMenuItem,
    Select,
    Snackbar,
    TextField,
    ThemeProvider,
    Tooltip,
    Typography,
    useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import axios from 'axios';
import { Edit, EllipsisVertical, Eye, Filter, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

// Small local ActionsMenu component used by ProductList
function ActionsMenu({
    hasActiveFilters,
    loading,
    deleting,
    onOpenFilters,
    onRefresh,
    onCreate,
}: {
    hasActiveFilters: boolean;
    loading: boolean;
    deleting: boolean;
    onOpenFilters: () => void;
    onRefresh: () => void;
    onCreate: () => void;
}) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    return (
        <div className="mr-2 mb-2 flex w-max items-center justify-center bg-white dark:bg-neutral-900">
            <Tooltip title="Other options">
                <IconButton aria-label="Other options" size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
                    <EllipsisVertical size={18} />
                </IconButton>
            </Tooltip>
            <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
                <MuiMenuItem
                    onClick={() => {
                        setAnchorEl(null);
                        onOpenFilters();
                    }}
                >
                    <ListItemIcon>
                        <Filter size={16} />
                    </ListItemIcon>
                    <ListItemText>{hasActiveFilters ? 'Filters (active)' : 'Filters'}</ListItemText>
                </MuiMenuItem>
                <MuiMenuItem
                    onClick={() => {
                        setAnchorEl(null);
                        onRefresh();
                    }}
                    disabled={loading || deleting}
                >
                    <ListItemIcon>
                        <RefreshCw size={16} />
                    </ListItemIcon>
                    <ListItemText>Refresh</ListItemText>
                </MuiMenuItem>
                <MuiMenuItem
                    onClick={() => {
                        setAnchorEl(null);
                        onCreate();
                    }}
                    disabled={loading || deleting}
                >
                    <ListItemIcon>
                        <Plus size={16} />
                    </ListItemIcon>
                    <ListItemText>Create</ListItemText>
                </MuiMenuItem>
            </Menu>
        </div>
    );
}

interface Product {
    id: number;
    name: string;
    sku: string;
    description: string;
    product_image?: string | null;
    price: number | null;
    stock: number | null;
    is_active: boolean;
    category: string | null;
    category_id?: number | null;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Product/Product List',
        href: productList().url,
    },
];

export default function ProductList() {
    const [rows, setRows] = useState<Product[]>([]); // products for table

    const [loading, setLoading] = useState(true); // table loading state

    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [paginationModel, setPaginationModel] = useState({ pageSize: 10, page: 0 });
    const [darkMode, setDarkMode] = useState(false);
    const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);

    // filter states
    const [nameFilter, setNameFilter] = useState(''); // name search filter
    const [minPriceFilter, setMinPriceFilter] = useState<number | ''>(''); // min price filter
    const [maxPriceFilter, setMaxPriceFilter] = useState<number | ''>(''); // max price filter
    const [skuFilter, setSkuFilter] = useState(''); // sku search filter
    const [categoryFilter, setCategoryFilter] = useState<string | number>(''); // category filter
    const [activeFilter, setActiveFilter] = useState<'any' | '1' | '0'>('any'); // active status filter
    // drawer states
    const [filtersOpen, setFiltersOpen] = useState(false); // filters drawer open
    // Snapshot to allow restoring table to previous state when resetting filters
    const [prevRows, setPrevRows] = useState<Product[] | null>(null); // previous rows
    const [prevPaginationModel, setPrevPaginationModel] = useState<typeof paginationModel | null>(null); // previous pagination
    const [prevSelectedIds, setPrevSelectedIds] = useState<number[] | null>(null); // previous selected ids

    // view dialog states
    const [viewDialogOpen, setViewDialogOpen] = useState(false); // view dialog open
    const [selectedRow, setSelectedRow] = useState<Product | null>(null); // selected row for view dialog

    // delete states
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false); // confirm delete dialog
    const [deleting, setDeleting] = useState(false); // deletion in progress

    // separate states for create/edit dialogs
    const [createDialogOpen, setCreateDialogOpen] = useState(false); // separate state for create dialog
    const [editDialogOpen, setEditDialogOpen] = useState(false); // separate state for edit dialog

    // product being edited
    const [editProduct, setEditProduct] = useState<Product | null>(null); // product being edited

    // snack state
    const [snackOpen, setSnackOpen] = useState(false);
    const [snackMessage, setSnackMessage] = useState('');
    const [snackSeverity, setSnackSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');

    // zoom image state
    const [zoomImage, setZoomImage] = useState<string | null>(null);

    // MUI theme and media query
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
    // function to show snack with message and severity
    const showSnack = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'info') => {
        setSnackMessage(message);
        setSnackSeverity(severity);
        setSnackOpen(true);
    };
    //filter dialog - check if any filter is active
    const hasActiveFilters = !!(
        nameFilter ||
        skuFilter ||
        minPriceFilter !== '' ||
        maxPriceFilter !== '' ||
        categoryFilter !== '' ||
        activeFilter !== 'any'
    );
    // create MUI theme for dialogs based on dark mode
    const dialogTheme = darkMode ? createTheme({ palette: { mode: 'dark' } }) : createTheme({ palette: { mode: 'light' } });
    // define columns for DataGrid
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
        {
            field: 'product_image',
            headerName: 'Image',
            width: 100,
            renderCell: (params) =>
                params.value ? (
                    <img
                        src={params.value}
                        alt="Product"
                        className="h-12 w-12 cursor-pointer rounded object-cover hover:opacity-80"
                        onClick={() => setZoomImage(params.value)}
                    />
                ) : (
                    '—'
                ),
        },
        { field: 'name', headerName: 'Name', flex: 1, minWidth: 200 },
        { field: 'sku', headerName: 'SKU', width: 120 },
        { field: 'price', headerName: 'Price', width: 120, type: 'number' },
        /* { field: 'stock', headerName: 'Stock', width: 120, type: 'number' }, */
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
                params.value ? (
                    <span className="font-light text-green-600 dark:text-green-400">Yes</span>
                ) : (
                    <span className="font-light text-red-600 dark:text-red-400">No</span>
                ),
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
                    <Button variant="outlined" color="warning" onClick={() => handleOpenEditDialog(params.row)} startIcon={<Edit size={18} />}>
                        edit
                    </Button>
                    <Button variant="outlined" color="info" onClick={() => handleOpenViewDialog(params.row)} startIcon={<Eye size={18} />}>
                        view
                    </Button>
                </div>
            ),
        },
    ];

    // detect Tailwind dark mode
    useEffect(() => {
        setDarkMode(document.documentElement.classList.contains('dark'));
    }, []);
    // fetch products for table
    useEffect(() => {
        fetchProducts();
    }, []);
    // fetch categories for category filter
    const handleToggleRow = (id: number) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };
    // toggle all rows
    const handleToggleAll = () => {
        setSelectedIds(selectedIds.length === rows.length ? [] : rows.map((row) => row.id));
    };
    // open view dialog and set selected row
    const handleOpenViewDialog = (row: Product) => {
        setSelectedRow(row);
        setViewDialogOpen(true);
    };
    // open edit dialog and set product to edit
    const handleOpenEditDialog = (row: Product) => {
        // map category name (from row) to category id if possible
        const categoryObj = categories.find((c) => c.name === row.category);
        setEditProduct({
            ...row,
            category_id: categoryObj ? categoryObj.id : null,
        });
        setEditDialogOpen(true);
    };
    // close view dialog and clear selected row after animation
    const handleCloseViewDialog = () => {
        setViewDialogOpen(false);
        setTimeout(() => setSelectedRow(null), 300);
    };

    // fetch products function with optional overrides for filters
    const fetchProducts = async (
        overrides: {
            search?: string;
            sku?: string;
            min_price?: string | number;
            max_price?: string | number;
            category_id?: string | number;
            is_active?: string;
        } | null = null,
    ) => {
        setLoading(true);
        try {
            const params: any = {};

            // prefer explicit overrides when provided
            const useSearch = overrides && Object.prototype.hasOwnProperty.call(overrides, 'search') ? overrides.search : nameFilter;

            const useSku = overrides && Object.prototype.hasOwnProperty.call(overrides, 'sku') ? overrides.sku : skuFilter;

            const useMinPrice = overrides && Object.prototype.hasOwnProperty.call(overrides, 'min_price') ? overrides.min_price : minPriceFilter;

            const useMaxPrice = overrides && Object.prototype.hasOwnProperty.call(overrides, 'max_price') ? overrides.max_price : maxPriceFilter;

            const useCategory = overrides && Object.prototype.hasOwnProperty.call(overrides, 'category_id') ? overrides.category_id : categoryFilter;

            const useActive = overrides && Object.prototype.hasOwnProperty.call(overrides, 'is_active') ? overrides.is_active : activeFilter;

            // apply only if truthy / not default
            if (useSearch) params.search = useSearch;
            if (useSku) params.sku = useSku;
            if (useMinPrice !== '') params.min_price = useMinPrice;
            if (useMaxPrice !== '') params.max_price = useMaxPrice;
            if (useCategory !== '') params.category_id = typeof useCategory === 'string' ? Number(useCategory) : useCategory;
            if (useActive !== 'any') params.is_active = useActive === '1' ? 1 : 0;

            // fetch products
            const res = await axios.get('/api/products', { params });

            const payload = res?.data ?? res;
            let items: any[] = [];
            if (Array.isArray(payload)) items = payload;
            else if (payload && Array.isArray(payload.data)) items = payload.data;
            else if (payload && payload.id) items = [payload];
            else if (payload && payload.data && payload.data.id) items = [payload.data];

            const mappedItems = items.map((item) => ({
                ...item,
                product_image: item.product_image
                    ? item.product_image.startsWith('http')
                        ? item.product_image
                        : `/storage/${item.product_image}`
                    : null,
            }));

            setRows(mappedItems);
        } catch (err) {
            const e = err as any;
            console.error('Error fetching products:', e?.message ?? e);
            showSnack('Failed to fetch products', 'error');
        } finally {
            setLoading(false);
        }
    };
    // handle confirm delete
    const handleConfirmDelete = async () => {
        if (!selectedIds.length) return;
        setDeleting(true);
        try {
            await axios.post('/products/delete', { ids: selectedIds });

            // refetch products and clear selection
            await fetchProducts();
            setSelectedIds([]);
            setConfirmDeleteOpen(false);
            showSnack('Selected products deleted successfully.', 'success');
        } catch (err) {
            const e = err as any;
            console.error('Error deleting products:', e);
            // try to show server error message if available
            const serverMessage = e?.response?.data?.message ?? e?.message ?? 'Failed to delete selected products.';
            showSnack(serverMessage, 'error');
        } finally {
            setDeleting(false);
        }
    };

    // main render
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Product List" />
            {/* main content area */}
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative flex-1 rounded-xl md:min-h-min dark:border-sidebar-border">
                    <ThemeProvider theme={getBWDataGridTheme(darkMode)}>
                        {/* Buttons */}
                        <div className="mt-4 flex items-center justify-end">
                            <div className="mr-2 mb-2 ml-2 w-max bg-white dark:bg-neutral-900">
                                <Button
                                    variant="contained"
                                    color="error"
                                    onClick={() => setConfirmDeleteOpen(true)}
                                    disabled={!selectedIds.length || deleting}
                                    startIcon={<Trash2 size={18} />}
                                >
                                    {deleting ? 'Deleting...' : selectedIds.length > 1 ? 'Delete All' : 'Delete'}
                                </Button>
                            </div>
                            <ActionsMenu
                                hasActiveFilters={hasActiveFilters}
                                loading={loading}
                                deleting={deleting}
                                onOpenFilters={() => setFiltersOpen(true)}
                                onRefresh={fetchProducts}
                                onCreate={() => setCreateDialogOpen(true)}
                            />
                        </div>
                        {(() => {
                            const baseOptions = [10, 20, 40];
                            const total = rows?.length ?? 0;
                            const options = [...baseOptions];
                            if (total > 0 && !options.includes(total)) options.push(total);
                            return (
                                <DataGrid
                                    rows={rows}
                                    columns={columns}
                                    loading={loading}
                                    pagination
                                    pageSizeOptions={options}
                                    paginationModel={paginationModel}
                                    onPaginationModelChange={(model) => setPaginationModel(model)}
                                />
                            );
                        })()}
                    </ThemeProvider>
                </div>
            </div>

            {/* Edit Dialog */}
            <ProductDialog
                open={editDialogOpen}
                onClose={() => setEditDialogOpen(false)}
                onSaved={fetchProducts}
                fullScreen={fullScreen}
                dialogTheme={dialogTheme}
                showSnack={showSnack}
                zoomImage={setZoomImage}
                product={editProduct}
            />

            {/* Create Dialog */}
            <ProductDialog
                open={createDialogOpen}
                onClose={() => setCreateDialogOpen(false)}
                onSaved={fetchProducts}
                fullScreen={fullScreen}
                dialogTheme={dialogTheme}
                showSnack={showSnack}
                zoomImage={setZoomImage}
                product={null}
            />

            {/* View Dialog*/}
            <ThemeProvider theme={dialogTheme}>
                <Dialog open={viewDialogOpen} onClose={handleCloseViewDialog} fullScreen={fullScreen} maxWidth="sm" fullWidth>
                    <DialogTitle>Product Details</DialogTitle>
                    <DialogContent dividers>
                        {selectedRow && (
                            <div className="gap-1 space-y-2">
                                <Typography sx={{ margin: 1 }}>
                                    {selectedRow.product_image ? (
                                        <img
                                            src={selectedRow.product_image}
                                            alt="Product"
                                            className="h-40 w-40 cursor-pointer rounded object-cover hover:opacity-80"
                                            onClick={() => setZoomImage(selectedRow.product_image || '')}
                                        />
                                    ) : (
                                        <span className="text-gray-400 italic">No image available</span>
                                    )}
                                </Typography>
                                <Typography className="rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]" sx={{ margin: 1 }}>
                                    <strong>Name:</strong> {selectedRow.name}
                                </Typography>
                                <Typography className="rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]" sx={{ margin: 1 }}>
                                    <strong>SKU:</strong> {selectedRow.sku}
                                </Typography>
                                <Typography className="rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]" sx={{ margin: 1 }}>
                                    <strong>Description:</strong> {selectedRow.description}
                                </Typography>
                                <Typography className="rounded-md bg-[#e9e9e9] p-2 dark:bg-[#363636]" sx={{ margin: 1 }}>
                                    <strong>Price:</strong> ${selectedRow.price}
                                </Typography>
                                <div className="mt-2 mr-2 ml-2 flex flex-row gap-2">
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

            {/* Filters Drawer */}
            <ThemeProvider theme={dialogTheme}>
                <Drawer anchor="left" open={filtersOpen} onClose={() => setFiltersOpen(false)}>
                    <div className="w-80 p-4">
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Filters
                        </Typography>
                        <TextField fullWidth label="Name" value={nameFilter} onChange={(e) => setNameFilter(e.target.value)} sx={{ mb: 2 }} />
                        <TextField fullWidth label="SKU" value={skuFilter} onChange={(e) => setSkuFilter(e.target.value)} sx={{ mb: 2 }} />
                        <div className="mb-2 flex gap-2">
                            <TextField
                                fullWidth
                                type="number"
                                label="Min Price"
                                value={minPriceFilter}
                                onChange={(e) => setMinPriceFilter(e.target.value === '' ? '' : Number(e.target.value))}
                            />
                            <TextField
                                fullWidth
                                type="number"
                                label="Max Price"
                                value={maxPriceFilter}
                                onChange={(e) => setMaxPriceFilter(e.target.value === '' ? '' : Number(e.target.value))}
                            />
                        </div>
                        <FormControl fullWidth sx={{ mb: 2 }}>
                            <InputLabel id="filter-category-label">Category</InputLabel>
                            <Select
                                labelId="filter-category-label"
                                value={categoryFilter}
                                label="Category"
                                onChange={(e) => {
                                    const val = e.target.value as string;
                                    setCategoryFilter(val === '' ? '' : val);
                                }}
                            >
                                <MenuItem value="">-</MenuItem>
                                {categories.map((c) => (
                                    <MenuItem key={c.id} value={c.id}>
                                        {c.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl fullWidth sx={{ mb: 2 }}>
                            <InputLabel id="filter-active-label">Active</InputLabel>
                            <Select
                                labelId="filter-active-label"
                                value={activeFilter}
                                label="Active"
                                onChange={(e) => setActiveFilter(e.target.value as 'any' | '1' | '0')}
                            >
                                <MenuItem value="any">Any</MenuItem>
                                <MenuItem value="1">Active</MenuItem>
                                <MenuItem value="0">Inactive</MenuItem>
                            </Select>
                        </FormControl>
                        <div className="flex justify-end gap-2">
                            <Button
                                onClick={() => {
                                    setNameFilter('');
                                    setSkuFilter('');
                                    setMinPriceFilter('');
                                    setMaxPriceFilter('');
                                    setCategoryFilter('');
                                    setActiveFilter('any');
                                    setFiltersOpen(false);
                                    void fetchProducts({
                                        search: '',
                                        sku: '',
                                        min_price: '',
                                        max_price: '',
                                        category_id: '',
                                        is_active: 'any',
                                    });
                                }}
                            >
                                Reset
                            </Button>
                            <Button
                                variant="contained"
                                onClick={() => {
                                    // snapshot current table state before applying filters
                                    setPrevRows(rows);
                                    setPrevPaginationModel(paginationModel);
                                    setPrevSelectedIds(selectedIds);
                                    setFiltersOpen(false);
                                    fetchProducts();
                                }}
                            >
                                Apply
                            </Button>
                        </div>
                    </div>
                </Drawer>
            </ThemeProvider>

            {/* Confirm Delete Dialog */}
            <ThemeProvider theme={dialogTheme}>
                <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)} fullScreen={fullScreen} maxWidth="xs" fullWidth>
                    <DialogTitle>{selectedIds.length > 1 ? 'Delete Selected Products' : 'Delete Product'}</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Are you sure you want to{' '}
                            {selectedIds.length > 1 ? 'delete these ' + selectedIds.length + ' products' : 'delete this product'}? This action cannot
                            be undone.
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setConfirmDeleteOpen(false)} disabled={deleting}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmDelete} variant="contained" color="error" disabled={deleting}>
                            {deleting ? 'Deleting...' : selectedIds.length > 1 ? 'Delete All' : 'Delete'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </ThemeProvider>

            {/*Zoom Dialog */}
            <Dialog open={!!zoomImage} onClose={() => setZoomImage(null)} maxWidth="md">
                <DialogContent className="flex justify-center bg-black">
                    {zoomImage && (
                        <img
                            src={zoomImage}
                            alt="Zoomed Product"
                            className="max-h-[80vh] rounded-lg object-contain"
                            onClick={() => setZoomImage(null)}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Snackbar/Alert */}
            <Snackbar
                open={snackOpen}
                autoHideDuration={4000}
                onClose={() => setSnackOpen(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={() => setSnackOpen(false)} severity={snackSeverity} sx={{ width: '100%' }}>
                    {snackMessage}
                </Alert>
            </Snackbar>
        </AppLayout>
    );
}
