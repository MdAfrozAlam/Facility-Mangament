"use client";

import { useMemo, useState } from "react";
import { Settings } from "lucide-react";
import { DataGrid } from "@mui/x-data-grid";
import { Alert, Chip, IconButton, Snackbar, Tooltip } from "@mui/material";
import { DeleteOutlined, EditOutlined } from "@mui/icons-material";

import PageHeader from "../common/PageHeader/PageHeader";
import Breadcrumbs from "../common/Breadcrumbs/Breadcrumbs";
import DataTableToolbar from "../common/DataTableToolbar/DataTableToolbar";
import DataTableActions from "../common/DataTableActions/DataTableActions";
import ConfirmDialog from "../common/ConfirmDialog/ConfirmDialog";
import { exportToExcel } from "../../utils/excel/exportExcel";
import { exportToPDF } from "../../utils/excel/exportPDF";
import { getDateTimeStamp } from "../../utils/date/formatTimestamp";
import { mockCostCenters } from "../../data/costCenters";
import CostCenterDialog from "./CostCenterDialog/CostCenterDialog";

import styles from "./CostCenter.module.css";

// How many association chips fit in the cell before collapsing into "+N"
const VISIBLE_ASSOCIATIONS = 2;

const associationColors = {
  Project: "primary",
  Account: "secondary",
  Asset: "default",
};

const formatAssociations = (associations = []) =>
  associations
    .map((item) => `${item.type}: ${item.name}`)
    .join(", ");

// Plain-text `associatedWith` is what search and the Excel/PDF exports read;
// the grid cell renders the structured `associations` as chips instead.
const toRow = (costCenter) => ({
  ...costCenter,
  associations: costCenter.associations ?? [],
  associatedWith: formatAssociations(costCenter.associations),
});

// Dummy data until the cost center API is ready.
const initialRows = mockCostCenters.map(toRow);

const AssociationChips = ({ associations }) => {
  if (!associations.length) {
    return <span className={styles.muted}>Not associated</span>;
  }

  const visible = associations.slice(0, VISIBLE_ASSOCIATIONS);
  const hidden = associations.slice(VISIBLE_ASSOCIATIONS);

  return (
    <div className={styles.associations}>
      {visible.map((item) => (
        <Tooltip key={`${item.type}-${item.name}`} title={item.type}>
          <Chip
            size="small"
            variant="outlined"
            color={associationColors[item.type] ?? "default"}
            label={item.name}
          />
        </Tooltip>
      ))}

      {hidden.length > 0 && (
        <Tooltip
          title={hidden
            .map((item) => `${item.type}: ${item.name}`)
            .join("\n")}
          slotProps={{
            tooltip: { sx: { whiteSpace: "pre-line" } },
          }}
        >
          <Chip size="small" label={`+${hidden.length}`} />
        </Tooltip>
      )}
    </div>
  );
};

// flex lets columns stretch to fill the grid; minWidth keeps them readable.
const columns = [
  {
    field: "refNo",
    headerName: "Ref No",
    flex: 0.6,
    minWidth: 120,
  },
  {
    field: "code",
    headerName: "Code",
    flex: 0.8,
    minWidth: 140,
  },
  {
    field: "name",
    headerName: "Name",
    flex: 1.2,
    minWidth: 200,
    hideable: false,
  },
  {
    field: "associatedWith",
    headerName: "Associated With",
    flex: 2,
    minWidth: 320,
    renderCell: (params) => (
      <AssociationChips associations={params.row.associations} />
    ),
  },
];

const getNextRefNo = (rows) => {
  const max = rows.reduce((highest, row) => {
    const number = Number(String(row.refNo).replace(/\D/g, ""));

    return Number.isFinite(number) ? Math.max(highest, number) : highest;
  }, 0);

  return `CC-${String(max + 1).padStart(4, "0")}`;
};

export default function CostCenter() {
  const [costCenters, setCostCenters] = useState(initialRows);

  const [searchText, setSearchText] = useState("");
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({});

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCostCenter, setSelectedCostCenter] = useState(null);
  const [costCenterToDelete, setCostCenterToDelete] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showMessage = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseMessage = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const filteredCostCenters = useMemo(() => {
    const search = searchText.toLowerCase().trim();

    if (!search) return costCenters;

    return costCenters.filter((costCenter) =>
      columns.some((column) =>
        String(costCenter[column.field] ?? "")
          .toLowerCase()
          .includes(search)
      )
    );
  }, [costCenters, searchText]);

  /*
   * Create / Update
   */
  const handleAdd = () => {
    setSelectedCostCenter(null);
    setDialogOpen(true);
  };

  const handleEdit = (costCenter) => {
    setSelectedCostCenter(costCenter);
    setDialogOpen(true);
  };

  const handleSave = async (payload) => {
    const isEdit = Boolean(selectedCostCenter);

    if (isEdit) {
      setCostCenters((prev) =>
        prev.map((costCenter) =>
          costCenter.id === selectedCostCenter.id
            ? toRow({ ...costCenter, ...payload })
            : costCenter
        )
      );
    } else {
      setCostCenters((prev) => {
        const refNo = getNextRefNo(prev);

        return [...prev, toRow({ ...payload, id: refNo, refNo })];
      });
    }

    setDialogOpen(false);

    showMessage(`Cost center ${isEdit ? "updated" : "added"} successfully.`);
  };

  /*
   * Delete
   */
  const handleConfirmDelete = () => {
    setCostCenters((prev) =>
      prev.filter((costCenter) => costCenter.id !== costCenterToDelete.id)
    );

    setCostCenterToDelete(null);

    showMessage("Cost center deleted successfully.");
  };

  /*
   * Export
   */
  const handleExportExcel = () => {
    exportToExcel({
      data: filteredCostCenters,
      columns,
      columnVisibilityModel,
      fileName: `cost-centers-${getDateTimeStamp()}`,
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      data: filteredCostCenters,
      columns,
      columnVisibilityModel,
      fileName: `cost-centers-${getDateTimeStamp()}`,
      title: "Cost Centers",
    });
  };

  // Row actions stay out of `columns` so they are not exported or toggled.
  const gridColumns = [
    ...columns,
    {
      field: "actions",
      headerName: "Actions",
      width: 110,
      sortable: false,
      filterable: false,
      hideable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className={styles.rowActions}>
          <Tooltip title="Edit">
            <IconButton
              size="small"
              color="primary"
              aria-label="Edit cost center"
              onClick={() => handleEdit(params.row)}
            >
              <EditOutlined fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete">
            <IconButton
              size="small"
              color="error"
              aria-label="Delete cost center"
              onClick={() => setCostCenterToDelete(params.row)}
            >
              <DeleteOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <PageHeader
        title="Cost Center"
        subtitle="Manage cost centers"
        actions={
          <DataTableActions
            showAdd
            addLabel="Add Cost Center"
            onAdd={handleAdd}
          />
        }
      />

      <Breadcrumbs
        items={[
          {
            label: "Core",
            icon: <Settings size={18} />,
          },
          {
            label: "Administration",
          },
          {
            label: "Cost Center",
          },
        ]}
      />

      <div className={styles.actionsToolbar}>
        <DataTableActions
          showExportExcel
          showExportPDF
          onExportExcel={handleExportExcel}
          onExportPDF={handleExportPDF}
        />

        <DataTableToolbar
          searchValue={searchText}
          onSearchChange={setSearchText}
          onClearFilters={() => setSearchText("")}
          columns={columns}
          columnVisibilityModel={columnVisibilityModel}
          onColumnVisibilityChange={setColumnVisibilityModel}
        />
      </div>

      <div className={styles.gridContainer}>
        <DataGrid
          rows={filteredCostCenters}
          columns={gridColumns}
          getRowId={(row) => row.id}
          columnVisibilityModel={columnVisibilityModel}
          onColumnVisibilityModelChange={setColumnVisibilityModel}
          pageSizeOptions={[5, 10, 25]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 10,
                page: 0,
              },
            },
          }}
          disableRowSelectionOnClick
        />
      </div>

      <CostCenterDialog
        open={dialogOpen}
        costCenter={selectedCostCenter}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(costCenterToDelete)}
        title="Delete Cost Center"
        message={`Are you sure you want to delete "${costCenterToDelete?.name ?? ""}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setCostCenterToDelete(null)}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseMessage}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={handleCloseMessage}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
