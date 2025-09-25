import { yupResolver } from '@hookform/resolvers/yup';
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import axios from 'axios';
import { Plus, Save } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// ✅ Schema Validation
const schema = yup.object().shape({
    name: yup.string().required('Name is required'),
    description: yup.string().nullable(),
});

// ✅ Category type
export interface Category {
    id?: number;
    name: string;
    description?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

// ✅ Component Props
interface CategoryDialogProps {
    open: boolean;
    onClose: () => void;
    onSaved: () => void;
    dialogTheme: any;
    fullScreen?: boolean;
    showSnack: (msg: string, severity: 'success' | 'error') => void;
    zoomImage: any;
    category?: Category | null; // -> switch between create(null)/edit(value) mode
}

const CategoryDialog: React.FC<CategoryDialogProps> = ({ open, onClose, onSaved, dialogTheme, fullScreen, showSnack, category }) => {
    console.log('CategoryDialog opened with category:', category);
    const isEdit = !!category;

    const [saving, setSaving] = useState(false);
    const [backendErrors, setBackendErrors] = useState<Record<string, string>>({});

    // ✅ React Hook Form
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
            description: '',
        },
    });

    // ✅ Prefill form when editing
    useEffect(() => {
        if (category) {
            console.log('Editing category:', category);
            reset({
                name: category.name,
                description: category.description ?? '',
            });
        } else {
            reset();
        }
    }, [category, reset]);

    // ✅ Handle Submit
    const onSubmit = async (data: any) => {
        console.log('Submitting data:', data);

        setSaving(true);
        setBackendErrors({});
        try {
            const formData = new FormData();
            formData.append('name', data.name);
            formData.append('description', data.description || 'N/A');
            if (isEdit && category) {
                // update
                await axios.put(`/categories/${category.id}`, formData);
                showSnack('Category updated successfully.', 'success');
            } else {
                // create
                await axios.post('/categories', formData);
                showSnack('Category created successfully.', 'success');
            }

            onSaved();
            reset();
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
                showSnack(err?.response?.data?.message ?? err?.message ?? 'Failed to save category.', 'error');
            }
        } finally {
            setSaving(false);
        }
    };

    // ✅ Reset when dialog closes
    const handleClose = () => {
        setTimeout(() => {
            reset();
        }, 200);
        setBackendErrors({});
        onClose();
    };

    return (
        <ThemeProvider theme={dialogTheme}>
            <Dialog open={open} onClose={handleClose} fullScreen={fullScreen} maxWidth="sm" fullWidth>
                <DialogTitle>{isEdit ? 'Edit Category' : 'Create Category'}</DialogTitle>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogContent dividers>
                        <div className="mt-1 space-y-3">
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

                            {/* Description */}
                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => <TextField {...field} fullWidth multiline label="Description" sx={{ mb: 2 }} />}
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

export default CategoryDialog;
