"use client";

import { useEffect } from "react";

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  TextField,
} from "@mui/material";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { costCenterSchema } from "../../../schemas/costCenterSchema";

import DialogHeader from "../../common/DialogHeader/DialogHeader";

import styles from "./CostCenterDialog.module.css";

const defaultValues = {
  code: "",
  name: "",
};

/*
 * Add / Edit cost center dialog.
 * Pass `costCenter` to edit an existing one, leave it empty to add.
 */
export default function CostCenterDialog({
  open,
  costCenter = null,
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(costCenter);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(costCenterSchema),
    defaultValues,
    mode: "onSubmit",
  });

  // Fill the form when the dialog opens, clear it when it closes
  useEffect(() => {
    reset(
      open && costCenter
        ? { code: costCenter.code ?? "", name: costCenter.name ?? "" }
        : defaultValues
    );
  }, [open, costCenter, reset]);

  const handleCancel = () => {
    if (isSubmitting) return;

    onClose();
  };

  const fieldProps = (name) => ({
    fullWidth: true,
    size: "small",
    ...register(name),
    error: Boolean(errors[name]),
    helperText: errors[name]?.message,
  });

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      maxWidth="sm"
      fullWidth
    >
      <DialogHeader
        title={isEdit ? "Edit Cost Center" : "Add Cost Center"}
        onClose={handleCancel}
      />

      <DialogContent>
        <Box
          component="form"
          id="cost-center-form"
          className={styles.formGrid}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <TextField label="Code" {...fieldProps("code")} />

          <TextField label="Name" {...fieldProps("name")} />
        </Box>
      </DialogContent>

      <DialogActions className={styles.actions}>
        <Button onClick={handleCancel} disabled={isSubmitting}>
          Cancel
        </Button>

        <Button
          type="submit"
          form="cost-center-form"
          variant="contained"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Saving..."
            : isEdit
              ? "Update Cost Center"
              : "Add Cost Center"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
