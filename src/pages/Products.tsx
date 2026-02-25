import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Tooltip,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  CircularProgress,
  Alert,
  Grid,
  InputLabel,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  ViewList as ViewListIcon,
  ViewModule as ViewModuleIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useLanguage } from '../contexts/languageUtils';
import useProduct from '../hooks/useProduct';
import {
  ProductList,
  ProductGrid,
  DeleteConfirmationDialog
} from '../components/products';
import { UpdateProductRequest } from '../store/features/product/types';

const Products = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Use the product hook
  const {
    useProducts,
    getCurrentPrice,
    getTotalInventory,
    useDeleteProduct,
    useUpdateProduct,
    useUpdateInventory,
    useUpdatePrice,
  } = useProduct();

  // Fetch products from API using the hook
  const { 
    products, 
    total,
    isLoading, 
    isError, 
    error,
    refetch,
    isEmpty
  } = useProducts({ 
    page: page + 1, // API uses 1-based indexing
    page_size: rowsPerPage,
    search: searchQuery || undefined,
    category: categoryFilter !== 'all' ? categoryFilter : undefined
  });

  // Delete product functionality
  const { deleteProduct, isLoading: isDeleting } = useDeleteProduct();
  
  // Update product functionality
  const { updateProduct } = useUpdateProduct();
  
  // Update inventory functionality
  const { updateInventory } = useUpdateInventory();
  
  // Update price functionality
  const { updatePrice } = useUpdatePrice();

  // Pagination handlers
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Toggle between list and grid view
  const toggleViewMode = () => {
    setViewMode(viewMode === 'list' ? 'grid' : 'list');
  };

  // Toggle expanded row
  const handleToggleExpand = (productId: string) => {
    setExpandedRow(expandedRow === productId ? null : productId);
  };

  // Navigate to product detail page
  const handleRowClick = (productId: string) => {
    setExpandedRow(expandedRow === productId ? null : productId);
  };

  // Navigate to edit product page
  const handleEditClick = (productId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    navigate(`/products/${productId}`);
  };

  // Navigate to add product page
  const handleAddProduct = () => {
    navigate('/products/new');
  };

  // Handle delete product
  const handleDeleteClick = (productId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setProductToDelete(productId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (productToDelete) {
      const result = await deleteProduct(productToDelete);
      if (result.success) {
        // Refresh the product list
        refetch();
      }
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setProductToDelete(null);
  };
  
  // Handle update product field
  const handleUpdateProductField = async (productId: string, field: string, value: string | number) => {
    console.log(`Updating product ${productId}, field: ${field}, value: ${value}`);
    
    // Create a properly typed update object
    const updateData: UpdateProductRequest = {};
    
    // Only set the field we're updating
    switch (field) {
      case 'name':
        updateData.name = String(value);
        break;
      case 'description':
        updateData.description = String(value);
        break;
      case 'sku':
        updateData.sku = String(value);
        break;
      case 'category':
        updateData.category = String(value);
        break;
      default:
        console.warn(`Unhandled field in product update: ${field}`);
        // Create a generic update object for other fields
        (updateData as Record<string, string | number>)[field] = value;
    }
    
    console.log('Update data:', updateData);
    const result = await updateProduct(productId, updateData);
    console.log('Update result:', result);
    
    if (result.success) {
      console.log('Update successful, refetching data');
      // Always refetch to ensure we have the latest data
      refetch();
    } else {
      console.error('Update failed:', result.error);
    }
  };
  
  // Handle update inventory field
  const handleUpdateInventoryField = async (inventoryId: string, field: string, value: string | number) => {
    console.log(`Updating inventory ${inventoryId}, field: ${field}, value: ${value}`);
    const updateData: Record<string, string | number> = {};
    
    // Convert quantity to number if editing quantity field
    if (field === 'quantity') {
      updateData[field] = Number(value);
    } else {
      updateData[field] = value;
    }
    
    console.log('Update inventory data:', updateData);
    const result = await updateInventory(inventoryId, updateData);
    console.log('Update inventory result:', result);
    
    if (result.success) {
      console.log('Update inventory successful, refetching data');
      refetch();
    } else {
      console.error('Update inventory failed:', result.error);
    }
  };
  
  // Handle update price field
  const handleUpdatePriceField = async (priceId: string, field: string, value: string | number) => {
    console.log(`Updating price ${priceId}, field: ${field}, value: ${value}`);
    
    // Check if priceId is valid
    if (!priceId) {
      console.error('Cannot update price: Invalid price ID');
      return;
    }
    
    const updateData: Record<string, string | number | null> = {};
    
    // Convert price to number if editing price field
    if (field === 'price') {
      updateData[field] = Number(value);
    } else if (field === 'end_date' && value === '') {
      updateData[field] = null;
    } else {
      updateData[field] = value;
    }
    
    console.log('Update price data:', updateData);
    const result = await updatePrice(priceId, updateData);
    console.log('Update price result:', result);
    
    if (result.success) {
      console.log('Update price successful, refetching data');
      refetch();
    } else {
      console.error('Update price failed:', result.error);
    }
  };

  // Apply sorting to products
  const sortedProducts = useMemo(() => {
    const filtered = [...products];
    
    // Apply sorting
    if (sortColumn) {
      filtered.sort((a, b) => {
        let valueA, valueB;
        
        switch (sortColumn) {
          case 'category':
            valueA = a.category || '';
            valueB = b.category || '';
            break;
          case 'price':
            // Access price safely with optional chaining and type casting
            valueA = (getCurrentPrice(a.prices) as { amount?: number })?.amount || 0;
            valueB = (getCurrentPrice(b.prices) as { amount?: number })?.amount || 0;
            break;
          case 'stock':
            valueA = getTotalInventory(a.inventories);
            valueB = getTotalInventory(b.inventories);
            break;
          default:
            return 0;
        }
        
        if (typeof valueA === 'string' && typeof valueB === 'string') {
          return sortDirection === 'asc' 
            ? valueA.localeCompare(valueB)
            : valueB.localeCompare(valueA);
        } else {
          return sortDirection === 'asc'
            ? (valueA as number) - (valueB as number)
            : (valueB as number) - (valueA as number);
        }
      });
    }
    
    return filtered;
  }, [products, sortColumn, sortDirection, getCurrentPrice, getTotalInventory]);
  
  // Handler for column sorting
  const handleSortByColumn = (column: string) => {
    if (sortColumn === column) {
      // Toggle direction if same column
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new column and default to ascending
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Handle search query change with debounce
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setPage(0); // Reset to first page when search changes
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          {t('products')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddProduct}
          >
            {t('addProduct')}
          </Button>
          <Button 
            startIcon={<RefreshIcon />} 
            onClick={() => refetch()}
            disabled={isLoading}
          >
            {t('refresh')}
          </Button>
          <Tooltip title={viewMode === 'list' ? t('gridView') : t('listView')}>
            <IconButton onClick={toggleViewMode} color="primary">
              {viewMode === 'list' ? <ViewModuleIcon /> : <ViewListIcon />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Filters and Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search by product name */}
          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              label={t("searchProductName")}
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t("searchProductNamePlaceholder") || "Type to search products..."}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          
          {/* Category filter */}
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel id="category-filter-label">{t("category")}</InputLabel>
              <Select
                labelId="category-filter-label"
                id="category-filter"
                value={categoryFilter}
                label={t("category")}
                onChange={(e: SelectChangeEvent) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="all">{t("allCategories")}</MenuItem>
                <MenuItem value="Running">{t('running')}</MenuItem>
                <MenuItem value="Basketball">{t('basketball')}</MenuItem>
                <MenuItem value="Casual">{t('casual')}</MenuItem>
                <MenuItem value="Training">{t('training')}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Content: Loading, Error, Empty or Products */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error instanceof Error 
            ? error.message 
            : typeof error === 'object' && error !== null && 'message' in error
              ? (error as { message: string }).message
              : t('errorLoadingProducts')}
        </Alert>
      ) : isEmpty ? (
        <Paper sx={{ p: 4, textAlign: 'center', mb: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {t('noProductsFound')}
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            {searchQuery || categoryFilter !== 'all' 
              ? t('tryChangingFilters') 
              : t('addYourFirstProduct')}
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddProduct}
            sx={{ mt: 2 }}
          >
            {t('addProduct')}
          </Button>
        </Paper>
      ) : (
        // Products content based on view mode
        viewMode === 'list' ? (
          // List view - passing the props needed by ProductList
          <ProductList
            products={sortedProducts}
            total={total || 0}
            page={page}
            rowsPerPage={rowsPerPage}
            expandedRow={expandedRow}
            getCurrentPrice={getCurrentPrice}
            getTotalInventory={getTotalInventory}
            onChangePage={handleChangePage}
            onChangeRowsPerPage={handleChangeRowsPerPage}
            onToggleExpand={handleToggleExpand}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
            onUpdateProduct={handleUpdateProductField}
            onUpdateInventory={handleUpdateInventoryField}
            onUpdatePrice={handleUpdatePriceField}
            onSort={handleSortByColumn}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
          />
        ) : (
          // Grid view
          <ProductGrid
            products={sortedProducts}
            total={total || 0}
            page={page}
            rowsPerPage={rowsPerPage}
            getCurrentPrice={getCurrentPrice}
            getTotalInventory={getTotalInventory}
            onChangePage={handleChangePage}
            onChangeRowsPerPage={handleChangeRowsPerPage}
            onRowClick={handleRowClick}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        )
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </Box>
  );
};

export default Products;
