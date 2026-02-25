import {
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Typography
} from '@mui/material';
import { useLanguage } from '../../contexts/languageUtils';
import EditableCell from './EditableCell';

interface Inventory {
  id: string;
  size?: string;
  color?: string;
  quantity?: number;
  location?: string;
}

interface ProductInventoryTableProps {
  inventories: Inventory[] | undefined | null;
  onUpdateInventory: (inventoryId: string, field: string, value: string | number) => void;
}

const ProductInventoryTable: React.FC<ProductInventoryTableProps> = ({
  inventories,
  onUpdateInventory
}) => {
  const { t } = useLanguage();

  // Check if inventories is undefined, null, or empty
  if (!inventories || !Array.isArray(inventories) || inventories.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t("noInventory")}
      </Typography>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t("size")}</TableCell>
            <TableCell>{t("color")}</TableCell>
            <TableCell>{t("location")}</TableCell>
            <TableCell align="right">{t("quantity")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {inventories.map((inventory) => (
            <TableRow key={inventory.id}>
              <TableCell>
                <EditableCell
                  value={inventory.size || ''}
                  onSave={(value) => onUpdateInventory(inventory.id, 'size', value)}
                />
              </TableCell>
              <TableCell>
                <EditableCell
                  value={inventory.color || ''}
                  onSave={(value) => onUpdateInventory(inventory.id, 'color', value)}
                />
              </TableCell>
              <TableCell>
                <EditableCell
                  value={inventory.location || ''}
                  onSave={(value) => onUpdateInventory(inventory.id, 'location', value)}
                />
              </TableCell>
              <TableCell align="right">
                <EditableCell
                  value={inventory.quantity || 0}
                  type="number"
                  onSave={(value) => onUpdateInventory(inventory.id, 'quantity', value)}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ProductInventoryTable; 