import React, { useState } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import { useLanguage } from '../../../contexts/languageUtils';
import { TabPanel } from './TabPanel';
import { a11yProps } from './tabPanelUtils';
import { InventoryTab, PricesTab, ImagesTab } from './index';
import { Product, MultipleInventoryState, MultiplePriceState } from './types';

interface ProductTabsProps {
  product: Product;
  inventoryState: MultipleInventoryState;
  priceState: MultiplePriceState;
  handleInventoryChange: (index: number, field: string, value: string | number) => void;
  handlePriceChange: (index: number, field: string, value: string | number) => void;
  handleAddInventory: () => void;
  handleRemoveInventory: (index: number) => void;
  handleAddPrice: () => void;
  handleRemovePrice: (index: number) => void;
  handleImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleMultipleImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleRemoveImage: (imageId: string) => void;
  handleSetPrimaryImage: (imageId: string) => void;
  isLoading: boolean;
}

const ProductTabs: React.FC<ProductTabsProps> = ({
  product,
  inventoryState,
  priceState,
  handleInventoryChange,
  handlePriceChange,
  handleAddInventory,
  handleRemoveInventory,
  handleAddPrice,
  handleRemovePrice,
  handleImageUpload,
  handleMultipleImageUpload,
  handleRemoveImage,
  handleSetPrimaryImage,
  isLoading
}) => {
  const { t } = useLanguage();
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          aria-label="product tabs"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label={t('inventory')} {...a11yProps(0)} />
          <Tab label={t('prices')} {...a11yProps(1)} />
          <Tab label={t('images')} {...a11yProps(2)} />
        </Tabs>
      </Box>
      
      <TabPanel value={tabValue} index={0}>
        <InventoryTab 
          inventoryItems={inventoryState.items}
          handleInventoryChange={handleInventoryChange}
          handleAddInventory={handleAddInventory}
          handleRemoveInventory={handleRemoveInventory}
          isLoading={isLoading}
        />
      </TabPanel>
      
      <TabPanel value={tabValue} index={1}>
        <PricesTab 
          priceItems={priceState.items}
          handlePriceChange={handlePriceChange}
          handleAddPrice={handleAddPrice}
          handleRemovePrice={handleRemovePrice}
          isLoading={isLoading}
        />
      </TabPanel>
      
      <TabPanel value={tabValue} index={2}>
        <ImagesTab 
          images={product.images || []}
          handleImageUpload={handleImageUpload}
          handleMultipleImageUpload={handleMultipleImageUpload}
          handleRemoveImage={handleRemoveImage}
          handleSetPrimaryImage={handleSetPrimaryImage}
          isLoading={isLoading}
        />
      </TabPanel>
    </Box>
  );
};

export default ProductTabs; 