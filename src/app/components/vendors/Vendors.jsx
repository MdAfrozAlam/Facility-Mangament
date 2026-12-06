"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Settings } from "lucide-react";
import { DataGrid } from "@mui/x-data-grid";
import {
  Alert,
  Avatar,
  Chip,
  IconButton,
  Snackbar,
  Tooltip,
} from "@mui/material";
import { DeleteOutlined, EditOutlined } from "@mui/icons-material";

import PageHeader from "../common/PageHeader/PageHeader";
import Breadcrumbs from "../common/Breadcrumbs/Breadcrumbs";
import DataTableToolbar from "../common/DataTableToolbar/DataTableToolbar";
import DataTableActions from "../common/DataTableActions/DataTableActions";
import ConfirmDialog from "../common/ConfirmDialog/ConfirmDialog";
import { exportToExcel } from "../../utils/excel/exportExcel";
import { exportToPDF } from "../../utils/excel/exportPDF";
import { getDateTimeStamp } from "../../utils/date/formatTimestamp";
import { mockVendors } from "../../data/vendors";

import styles from "./Vendors.module.css";

const ADD_VENDOR_PATH = "/admin/core/administration/vendors/add-vendor";

const statusColors = {
  Active: "success",
  Inactive: "default",
  Pending: "warning",
};

// Up to two initials, shown when a vendor has no logo.
const getInitials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

// flex lets columns stretch to fill the grid; minWidth keeps them readable.
const columns = [
  {
    field: "code",
    headerName: "Code",
    flex: 0.8,
    minWidth: 140,
  },
  {
    field: "name",
    headerName: "Name",
    flex: 1.3,
    minWidth: 220,
    hideable: false,
  },
  {
    field: "status",
    headerName: "Status",
    flex: 0.6,
    minWidth: 120,
    renderCell: (params) => (
      <div className={styles.statusCell}>
        <Chip
          size="small"
          label={params.value}
          color={statusColors[params.value] ?? "default"}
          variant="outlined"
        />
      </div>
    ),
  },
  {
    field: "refNo",
    headerName: "Ref No",
    flex: 0.6,
    minWidth: 120,
  },
  {
    field: "email",
    headerName: "Email",
    flex: 1.3,
    minWidth: 240,
  },
  {
    field: "mobile",
    headerName: "Mobile",
    flex: 0.8,
    minWidth: 160,
  },
  {
    field: "type",
    headerName: "Type",
    flex: 0.8,
    minWidth: 150,
  },
];

export default function Vendors() {
  const router = useRouter();

  // Dummy data until the vendor API is ready.
  const [vendors, setVendors] = useState(mockVendors);

  const [searchText, setSearchText] = useState("");
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({});

  const [vendorToDelete, setVendorToDelete] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const handleCloseMessage = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const filteredVendors = useMemo(() => {
    const search = searchText.toLowerCase().trim();

    if (!search) return vendors;

    return vendors.filter((vendor) =>
      columns.some((column) =>
        String(vendor[column.field] ?? "")
          .toLowerCase()
          .includes(search)
      )
    );
  }, [vendors, searchText]);

  const handleAdd = () => {
    router.push(ADD_VENDOR_PATH);
  };

  // TODO: open the edit vendor form once it is designed.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleEdit = (vendor) => {};

  const handleConfirmDelete = () => {
    setVendors((prev) =>
      prev.filter((vendor) => vendor.id !== vendorToDelete.id)
    );

    setVendorToDelete(null);

    setSnackbar({
      open: true,
      message: "Vendor deleted successfully.",
      severity: "success",
    });
  };

  const handleExportExcel = () => {
    exportToExcel({
      data: filteredVendors,
      columns,
      columnVisibilityModel,
      fileName: `vendors-${getDateTimeStamp()}`,
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      data: filteredVendors,
      columns,
      columnVisibilityModel,
      fileName: `vendors-${getDateTimeStamp()}`,
      title: "Vendors",
    });
  };

  // Logo and row actions stay out of `columns` so they are not exported,
  // searched or toggled.
  const gridColumns = [
    {
      field: "logo",
      headerName: "Logo",
      width: 80,
      sortable: false,
      filterable: false,
      hideable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className={styles.logoCell}>
          <Avatar
            src={params.value || undefined}
            alt={`${params.row.name} logo`}
            className={styles.logo}
          >
            {getInitials(params.row.name)}
          </Avatar>
        </div>
      ),
    },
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
              aria-label="Edit vendor"
              onClick={() => handleEdit(params.row)}
            >
              <EditOutlined fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete">
            <IconButton
              size="small"
              color="error"
              aria-label="Delete vendor"
              onClick={() => setVendorToDelete(params.row)}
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
        title="Vendors"
        subtitle="Manage vendors"
        actions={
          <DataTableActions
            showAdd
            addLabel="Add Vendor"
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
            label: "Vendors",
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
          rows={filteredVendors}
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

      <ConfirmDialog
        open={Boolean(vendorToDelete)}
        title="Delete Vendor"
        message={`Are you sure you want to delete "${vendorToDelete?.name ?? ""}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setVendorToDelete(null)}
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
