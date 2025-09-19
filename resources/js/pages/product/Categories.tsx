import { getBWDataGridTheme } from '@/components/theme/dataGridThemes';
import AppLayout from '@/layouts/app-layout';
import { categories as categoriesRoute } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Alert,
    Button,
    Checkbox,
    CircularProgress,
    createTheme,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Drawer,
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem as MuiMenuItem,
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
import { Edit, EllipsisVertical, Filter, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

// Small local ActionsMenu component used by Categories
function ActionsMenu({
    loading,
    deleting,
    onOpenFilters,
    onRefresh,
    onCreate,
    hasActiveFilters,
}: {
    loading: boolean;
    deleting: boolean;
    onOpenFilters: () => void;
    onRefresh: () => void;
    onCreate: () => void;
    hasActiveFilters?: boolean;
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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Category List',
        href: categoriesRoute().url,
    },
];

interface Category {
    id: number;
    name: string;
    description?: string | null;
    created_at?: string | null;
    // API sometimes returns `added` instead of `created_at` (see controller mapping)
    added?: string | null;
}

export default function Categories() {
    const [rows, setRows] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [paginationModel, setPaginationModel] = useState({ pageSize: 10, page: 0 });
    const [darkMode, setDarkMode] = useState(false);

    // const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState<Category | null>(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editForm, setEditForm] = useState<Partial<Category>>({});
    const [editing, setEditing] = useState(false);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [createForm, setCreateForm] = useState<Partial<Category>>({});
    const [creating, setCreating] = useState(false);

    const [filtersOpen, setFiltersOpen] = useState(false);
    const [nameFilter, setNameFilter] = useState('');
    const [descriptionFilter, setDescriptionFilter] = useState('');
    const [addedFromFilter, setAddedFromFilter] = useState('');
    const [addedToFilter, setAddedToFilter] = useState('');
    // today's date in YYYY-MM-DD to prevent selecting future dates
    const getTodayString = () => {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    };
    const todayStr = getTodayString();

    const [snackOpen, setSnackOpen] = useState(false);
    const [snackMessage, setSnackMessage] = useState('');
    const [snackSeverity, setSnackSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');

    const showSnack = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'info') => {
        setSnackMessage(message);
        setSnackSeverity(severity);
        setSnackOpen(true);
    };

    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'));

    useEffect(() => {
        setDarkMode(document.documentElement.classList.contains('dark'));
    }, []);

    useEffect(() => {
        fetchCategories();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchCategories = async (overrides: { search?: string; description?: string; added_from?: string; added_to?: string } | null = null) => {
        setLoading(true);
        try {
            const params: any = {};
            // prefer explicit overrides when provided (used by Reset to avoid stale state)
            const useSearch = overrides && Object.prototype.hasOwnProperty.call(overrides, 'search') ? overrides.search : nameFilter;
            const useDescription =
                overrides && Object.prototype.hasOwnProperty.call(overrides, 'description') ? overrides.description : descriptionFilter;
            const useAddedFrom = overrides && Object.prototype.hasOwnProperty.call(overrides, 'added_from') ? overrides.added_from : addedFromFilter;
            const useAddedTo = overrides && Object.prototype.hasOwnProperty.call(overrides, 'added_to') ? overrides.added_to : addedToFilter;

            if (useSearch) params.search = useSearch;
            if (useDescription) params.description = useDescription;
            if (useAddedFrom) params.added_from = useAddedFrom;
            if (useAddedTo) params.added_to = useAddedTo;

            const res = await axios.get('/api/categories', { params });
            const payload = res?.data ?? res;
            // Normalize payload to ensure every row has an `added` field
            let items: any[] = [];
            if (Array.isArray(payload)) items = payload;
            else if (payload && Array.isArray(payload.data)) items = payload.data;
            else if (payload && payload.id)
                items = [payload]; // single-object response
            else if (payload && payload.data && payload.data.id) items = [payload.data]; // single-object in data

            console.debug('fetchCategories payload:', payload, 'normalized items:', items);

            const formatDate = (raw: string | null) => {
                if (!raw) return null;
                // convert 'YYYY-MM-DD HH:mm:ss' to ISO-ish 'YYYY-MM-DDTHH:mm:ss' for reliable parsing
                const iso = raw.replace(' ', 'T');
                const d = new Date(iso);
                if (Number.isNaN(d.getTime())) return raw; // fallback to raw string
                return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: '2-digit' }).format(d);
            };

            const normalized = items.map((it: any) => {
                const raw = it.added ?? it.created_at ?? it.added_at ?? null;
                const formatted = formatDate(raw) ?? raw ?? 'Unknown';
                return {
                    id: it.id,
                    name: it.name,
                    description: it.description ?? null,
                    // always provide a string so DataGrid shows something
                    added: formatted,
                };
            });

            console.log('Setting categories rows:', normalized);
            setRows(normalized);
        } catch (err) {
            const e = err as any;
            console.error('Error fetching categories:', e?.message ?? e);
            showSnack('Failed to fetch categories', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleRow = (id: number) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const handleToggleAll = () => {
        setSelectedIds(selectedIds.length === rows.length ? [] : rows.map((r) => r.id));
    };

    const handleOpenCreateDialog = () => setCreateDialogOpen(true);

    const handleCreate = async () => {
        setCreating(true);
        try {
            await axios.post('/categories', { name: createForm.name, description: createForm.description?.trim() || "N/A" });
            await fetchCategories();
            setCreateDialogOpen(false);
            setCreateForm({});
            showSnack('Category created', 'success');
        } catch (err) {
            const e = err as any;
            showSnack(e?.response?.data?.message ?? e?.message ?? 'Failed to create category', 'error');
        } finally {
            setCreating(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!selectedIds.length) return;
        setDeleting(true);
        try {
            await axios.post('/categories/delete', { ids: selectedIds });
            await fetchCategories();
            setSelectedIds([]);
            setConfirmDeleteOpen(false);
            showSnack('Selected categories deleted', 'success');
        } catch (err) {
            const e = err as any;
            showSnack(e?.response?.data?.message ?? e?.message ?? 'Failed to delete', 'error');
        } finally {
            setDeleting(false);
        }
    };

    const handleSaveEdit = async () => {
        if (!selectedRow) return;
        setEditing(true);
        try {
            await axios.patch(`/categories/${selectedRow.id}`, { name: editForm.name, description: editForm.description?.trim() || "N/A" });
            showSnack('Category updated', 'success');
            setEditDialogOpen(false);
            setSelectedRow(null);
            setEditForm({});
            await fetchCategories();
        } catch (err) {
            const e = err as any;
            showSnack(e?.response?.data?.message ?? e?.message ?? 'Failed to update category', 'error');
        } finally {
            setEditing(false);
        }
    };

    const columns: GridColDef<Category>[] = [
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
        { field: 'description', headerName: 'Description', width: 300 },
        {
            field: 'added',
            headerName: 'Added',
            width: 180,
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 140,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            renderCell: (params: GridRenderCellParams) => (
                <div className="flex h-full w-full flex-row items-center justify-center gap-1">
                    <Button
                        variant="outlined"
                        color="warning"
                        onClick={() => {
                            setSelectedRow(params.row as Category);
                            setEditForm(params.row as Partial<Category>);
                            setEditDialogOpen(true);
                        }}
                        startIcon={<Edit size={16} />}
                    >
                        Edit
                    </Button>
                </div>
            ),
        },
    ];

    const dialogTheme = darkMode ? createTheme({ palette: { mode: 'dark' } }) : createTheme({ palette: { mode: 'light' } });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Category List" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="relative flex-1 rounded-xl md:min-h-min dark:border-sidebar-border">
                    <ThemeProvider theme={getBWDataGridTheme(darkMode)}>
                        <div className="mt-4 flex items-center justify-end">
                            <div className="mr-2 mb-2 w-max bg-white dark:bg-neutral-900">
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
                                loading={loading}
                                deleting={deleting}
                                onOpenFilters={() => setFiltersOpen(true)}
                                onRefresh={fetchCategories}
                                onCreate={() => setCreateDialogOpen(true)}
                                hasActiveFilters={!!nameFilter || !!descriptionFilter || !!addedFromFilter || !!addedToFilter}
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
                                    onPaginationModelChange={(m) => setPaginationModel(m)}
                                />
                            );
                        })()}
                        {/* Filters Drawer */}
                        <ThemeProvider theme={dialogTheme}>
                            <Drawer anchor="left" open={filtersOpen} onClose={() => setFiltersOpen(false)}>
                                <div className="w-80 p-4">
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        Filters
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        label="Name"
                                        value={nameFilter}
                                        onChange={(e) => setNameFilter(e.target.value)}
                                        sx={{ mb: 2 }}
                                    />
                                    <TextField
                                        fullWidth
                                        label="Description"
                                        value={descriptionFilter}
                                        onChange={(e) => setDescriptionFilter(e.target.value)}
                                        sx={{ mb: 2 }}
                                    />
                                    <div className="mb-2 flex gap-2">
                                        <TextField
                                            fullWidth
                                            type="date"
                                            label="Added from"
                                            value={addedFromFilter}
                                            onChange={(e) => setAddedFromFilter(e.target.value)}
                                            InputLabelProps={{ shrink: true }}
                                            inputProps={{ max: todayStr }}
                                        />
                                        <TextField
                                            fullWidth
                                            type="date"
                                            label="Added to"
                                            value={addedToFilter}
                                            onChange={(e) => setAddedToFilter(e.target.value)}
                                            InputLabelProps={{ shrink: true }}
                                            inputProps={{ max: todayStr }}
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            onClick={() => {
                                                // clear filters (update UI) and immediately fetch with empty filters to avoid stale state
                                                setNameFilter('');
                                                setDescriptionFilter('');
                                                setAddedFromFilter('');
                                                setAddedToFilter('');
                                                setFiltersOpen(false);
                                                // call fetchCategories with explicit empty overrides so it doesn't read the old state
                                                void fetchCategories({ search: '', description: '', added_from: '', added_to: '' });
                                            }}
                                        >
                                            Reset
                                        </Button>
                                        <Button
                                            variant="contained"
                                            onClick={() => {
                                                // clamp future dates before applying
                                                if (addedFromFilter && addedFromFilter > todayStr) setAddedFromFilter(todayStr);
                                                if (addedToFilter && addedToFilter > todayStr) setAddedToFilter(todayStr);
                                                setFiltersOpen(false);
                                                fetchCategories();
                                            }}
                                        >
                                            Apply
                                        </Button>
                                    </div>
                                </div>
                            </Drawer>
                        </ThemeProvider>
                    </ThemeProvider>
                </div>
            </div>

            {/* Create Dialog */}
            <ThemeProvider theme={dialogTheme}>
                <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} fullScreen={fullScreen} maxWidth="sm" fullWidth>
                    <DialogTitle>Create Category</DialogTitle>
                    <DialogContent dividers>
                        <div className="mt-1 space-y-3">
                            <TextField
                                fullWidth
                                label="Name (required)"
                                value={createForm.name ?? ''}
                                onChange={(e) => setCreateForm((s) => ({ ...s, name: e.target.value }))}
                                sx={{ mb: 1.5 }}
                            />
                            <TextField
                                fullWidth
                                label="Description"
                                value={createForm.description ?? ''}
                                onChange={(e) => setCreateForm((s) => ({ ...s, description: e.target.value }))}
                            />
                        </div>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setCreateDialogOpen(false)} disabled={creating}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCreate}
                            variant="contained"
                            disabled={creating}
                            startIcon={creating ? <CircularProgress size={18} /> : <Plus size={16} />}
                        >
                            {creating ? 'Creating...' : 'Create'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </ThemeProvider>

            {/* Edit Dialog */}
            <ThemeProvider theme={dialogTheme}>
                <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullScreen={fullScreen} maxWidth="sm" fullWidth>
                    <DialogTitle>Edit Category</DialogTitle>
                    <DialogContent dividers>
                        <div className="mt-1 space-y-3">
                            <TextField
                                fullWidth
                                label="Name (required)"
                                value={editForm.name ?? ''}
                                onChange={(e) => setEditForm((s) => ({ ...s, name: e.target.value }))}
                                sx={{ mb: 1.5 }}
                            />
                            <TextField
                                fullWidth
                                label="Description"
                                value={editForm.description ?? ''}
                                onChange={(e) => setEditForm((s) => ({ ...s, description: e.target.value }))}
                            />
                        </div>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setEditDialogOpen(false)} disabled={editing}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveEdit}
                            variant="contained"
                            disabled={editing}
                            startIcon={editing ? <CircularProgress size={18} /> : <Edit size={16} />}
                        >
                            {editing ? 'Saving...' : 'Save'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </ThemeProvider>

            {/* Confirm Delete */}
            <ThemeProvider theme={dialogTheme}>
                <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)} fullScreen={fullScreen} maxWidth="xs" fullWidth>
                    <DialogTitle>{selectedIds.length > 1 ? 'Delete Selected Categories' : 'Delete Category'}</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Are you sure you want to{' '}
                            {selectedIds.length > 1 ? `delete these ${selectedIds.length} categories` : 'delete this category'}? This action cannot be
                            undone.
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
