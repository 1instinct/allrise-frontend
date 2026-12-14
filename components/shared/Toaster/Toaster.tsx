import React, { useEffect, useState } from "react";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";

/**
 * A tiny toast queue on MUI `Snackbar` + `Alert`: call `toast()` from
 * anywhere, render `<Toaster />` once (pages/_app.tsx). Alerts are live
 * regions (`role="alert"` for errors, `role="status"` otherwise).
 */
export interface ToastOptions {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

interface ToastItem extends ToastOptions {
  id: number;
}

type Listener = (item: ToastItem) => void;

const listeners = new Set<Listener>();
let counter = 0;

export const toast = (options: ToastOptions) => {
  counter += 1;
  const item = { ...options, id: counter };
  listeners.forEach((listener) => listener(item));
  return item.id;
};

const AUTO_HIDE_MS = 6000;

export const Toaster = () => {
  const [queue, setQueue] = useState<ToastItem[]>([]);
  const [open, setOpen] = useState(false);
  const current = queue[0];

  useEffect(() => {
    const listener: Listener = (item) => {
      setQueue((items) => [...items, item]);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  // Show the next toast once the previous one has gone.
  useEffect(() => {
    if (queue.length) setOpen(true);
  }, [queue]);

  if (!current) return null;
  const destructive = current.variant === "destructive";

  return (
    <Snackbar
      key={current.id}
      open={open}
      autoHideDuration={AUTO_HIDE_MS}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      onClose={(_, reason) => {
        if (reason === "clickaway") return;
        setOpen(false);
      }}
      TransitionProps={{
        onExited: () => setQueue((items) => items.slice(1))
      }}
    >
      <Alert
        role={destructive ? "alert" : "status"}
        severity={destructive ? "error" : "success"}
        variant="filled"
        onClose={() => setOpen(false)}
        sx={{
          maxWidth: 420,
          fontFamily: "Roboto, Helvetica, Arial, sans-serif"
        }}
      >
        <AlertTitle sx={{ fontWeight: 600 }}>{current.title}</AlertTitle>
        {current.description}
      </Alert>
    </Snackbar>
  );
};

export default Toaster;
