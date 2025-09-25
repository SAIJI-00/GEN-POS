import { yupResolver } from '@hookform/resolvers/yup';
import {
    Button,
    Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import axios from 'axios';
import { Plus, Save } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// ✅ Schema Validation
const schema = yup.object().shape({
    name: yup.string().required('Name is required'),
    price: yup.number().typeError('Price must be a number').positive('Price must be greater than 0').required('Price is required'),
    category_id: yup.number().required('Category is required'),
    description: yup.string().nullable(),
    sku: yup.string().nullable(),
    stock: yup.number().nullable(),
    is_active: yup.boolean().default(true),
});

// ✅ Product type
export interface Product {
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

// ✅ Component Props
interface ProductDialogProps {
    open: boolean;
    onClose: () => void;
    onSaved: () => void;
    dialogTheme: any;
    fullScreen?: boolean;
    showSnack: (msg: string, severity: 'success' | 'error') => void;
    zoomImage: any;
    product?: Product | null; // -> switch between create(null)/edit(value) mode
}

const ProductDialog: React.FC<ProductDialogProps> = ({ open, onClose, onSaved, dialogTheme, fullScreen, showSnack, zoomImage, product }) => {
    const isEdit = !!product; // determine mode based on presence of product
    
    const [image, setImage] = useState<File | null>(null); // selected image file
    const [preview, setPreview] = useState<string | null>(null); // image preview URL
    const [saving, setSaving] = useState(false); // form submission state
    const [categories, setCategories] = useState<{ id: number; name: string }[]>([]); // fetched categories
    const [backendErrors, setBackendErrors] = useState<Record<string, string>>({}); // backend validation errors

    // React Hook Form
    const {
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            name: '',
            sku: '',
            description: '',
            price: 0,
            stock: 0,
            category_id: 0,
            is_active: true,
        },
    });

    // Prefill form when editing
    useEffect(() => {
        if (product) {
            let resolvedCategoryId = product.category_id;

            if (!resolvedCategoryId && product.category) {
                const found = categories.find((c) => c.name === product.category);
                resolvedCategoryId = found ? found.id : undefined;
            }
            reset({
                name: product.name,
                sku: product.sku ?? '',
                description: product.description ?? '',
                price: product.price ?? 0,
                stock: product.stock ?? 0,
                category_id: product.category_id ?? undefined,
                is_active: product.is_active,
            });
            if (product.product_image) setPreview(product.product_image);
        } else {
            reset(); // reset when switching to create mode
            setPreview(null);
            setImage(null);
        }
    }, [product, reset]);

    // Image Preview Cleanup
    useEffect(() => {
        if (!image) return;
        const objectUrl = URL.createObjectURL(image);
        setPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [image]);

    // fetch list of categories -> create/edit form dropdown
    useEffect(() => {
        axios
            .get('/api/categories')
            .then((res) => {
                const payload = res?.data ?? res;
                if (Array.isArray(payload)) setCategories(payload);
                else if (Array.isArray(payload.data)) setCategories(payload.data);
                else setCategories([]);
            })
            .catch((err) => {
                const e = err as any;
                console.error('Error fetching categories:', e?.message ?? e);
                setCategories([]);
            });
    }, []);

    // Handle Submit
    const onSubmit = async (data: any) => {
        setSaving(true);
        
        setBackendErrors({});
        try {
            const formData = new FormData();
            formData.append('name', data.name);
            formData.append('sku', data.sku || 'N/A');
            formData.append('description', data.description || 'N/A');
            formData.append('price', String(data.price));
            formData.append('stock', String(data.stock || 0));
            formData.append('is_active', data.is_active ? '1' : '0');
            formData.append('category_id', String(data.category_id));
            if (image) formData.append('product_image', image);

            if (isEdit && product) {
                // update
                await axios.post(`/products/${product.id}?_method=PATCH`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                showSnack('Product updated successfully.', 'success');
            } else {
                // create
                await axios.post('/products', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                showSnack('Product created successfully.', 'success');
            }

            onSaved();
            reset();
            setImage(null);
            onClose();
        } catch (err: any) {
            if (err.response?.status === 422 && err.response?.data?.errors) {
                const fieldErrors = err.response.data.errors;
                Object.keys(fieldErrors).forEach((field) => {
                    setError(field as any, {
                        type: 'server',
                        message: fieldErrors[field][0],
                    });
                });
                setBackendErrors(fieldErrors);
            } else {
                showSnack(err?.response?.data?.message ?? err?.message ?? 'Failed to save product.', 'error');
            }
        } finally {
            setSaving(false);
        }
    };

    // Reset when dialog closes
    const handleClose = () => {
        setTimeout(() => {
            reset();
            setImage(null);
            setPreview(null);
        }, 200);
        setBackendErrors({});
        onClose();
    };

    return (
        <ThemeProvider theme={dialogTheme}>
            <Dialog open={open} onClose={handleClose} fullScreen={fullScreen} maxWidth="sm" fullWidth>
                <DialogTitle>{isEdit ? 'Edit Product' : 'Create Product'}</DialogTitle>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogContent dividers>
                        <div className="mt-1 space-y-3">
                            {/* Image Upload */}
                            <div className="mt-2">
                                <label
                                    htmlFor="product-image"
                                    className="flex w-full cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-2 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:border-gray-600 dark:bg-[#2c2c2c] dark:text-gray-300 dark:hover:bg-[#3a3a3a]"
                                >
                                    {image || preview ? 'Change Image' : 'Upload Image'}
                                </label>
                                <input
                                    id="product-image"
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={(e) => setImage(e.target.files ? e.target.files[0] : null)}
                                />

                                {preview && (
                                    <div className="mt-3 text-center">
                                        <img
                                            src={preview}
                                            alt="Preview"
                                            className="mx-auto h-24 w-24 cursor-pointer rounded-lg border object-cover hover:opacity-80 dark:border-gray-600"
                                            onClick={() => zoomImage(preview)}
                                        />
                                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Preview</p>
                                    </div>
                                )}
                            </div>

                            {/* Name */}
                            <Controller
                                name="name"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        fullWidth
                                        label="Name (required)"
                                        error={!!errors.name}
                                        helperText={errors.name?.message}
                                        sx={{ mb: 2 }}
                                    />
                                )}
                            />

                            {/* SKU */}
                            <Controller
                                name="sku"
                                control={control}
                                render={({ field }) => <TextField {...field} fullWidth label="SKU" sx={{ mb: 2 }} />}
                            />

                            {/* Description */}
                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => <TextField {...field} fullWidth multiline label="Description" sx={{ mb: 2 }} />}
                            />

                            {/* Price & Stock */}
                            <div className="mb-3 flex gap-2">
                                <Controller
                                    name="price"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            type="number"
                                            label="Price (required)"
                                            error={!!errors.price}
                                            helperText={errors.price?.message}
                                        />
                                    )}
                                />
                                <Controller
                                    name="stock"
                                    control={control}
                                    render={({ field }) => <TextField {...field} type="number" label="Stock" />}
                                />
                            </div>

                            {/* Category */}
                            <FormControl fullWidth error={!!errors.category_id} className="mb-3">
                                <InputLabel id="create-category-label">Category (required)</InputLabel>
                                <Controller
                                    name="category_id"
                                    control={control}
                                    render={({ field }) => (
                                        <Select {...field} labelId="create-category-label" label="Category (required)" value={field.value || ''}>
                                            <MenuItem disabled value="">
                                                <em>Select Category</em>
                                            </MenuItem>
                                            {categories.map((c) => (
                                                <MenuItem key={c.id} value={c.id}>
                                                    {c.name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    )}
                                />
                                {errors.category_id && <p className="mt-1 text-xs text-red-500">{errors.category_id.message as string}</p>}
                            </FormControl>

                            {/* Active */}
                            <Controller
                                name="is_active"
                                control={control}
                                render={({ field }) => (
                                    <FormControlLabel
                                        control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                                        label="Active"
                                    />
                                )}
                            />
                        </div>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleClose} disabled={saving}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={saving}
                            color="primary"
                            startIcon={saving ? <CircularProgress size={18} /> : isEdit ? <Save size={16} /> : <Plus size={16} />}
                        >
                            {saving ? (isEdit ? 'Updating...' : 'Creating...') : isEdit ? 'Update' : 'Create'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </ThemeProvider>
    );
};

export default ProductDialog;
