"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "./store";

export function AddedToast() {
  const { lastAdded, drawerOpen, lines, products } = useStore();
  const [visible, setVisible] = useState(false);
  const last = lines[lines.length - 1];
  const name = last ? products.get(last.productId)?.name : undefined;

  const drawerRef = useRef(drawerOpen);
  drawerRef.current = drawerOpen;
  useEffect(() => {
    // só avisa quando o item entra sem abrir a sacola
    if (!lastAdded) return;
    const check = setTimeout(() => {
      if (!drawerRef.current) setVisible(true);
    }, 30);
    const hide = setTimeout(() => setVisible(false), 2300);
    return () => {
      clearTimeout(check);
      clearTimeout(hide);
    };
  }, [lastAdded]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed left-1/2 top-[calc(var(--header-h)+12px)] z-[70] -translate-x-1/2 rounded-full bg-cream px-5 py-3 text-sm font-semibold text-coal shadow-2xl transition-[opacity,transform] duration-500 ${
        visible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
      }`}
    >
      {visible && name ? `${name} na sacola` : ""}
    </div>
  );
}
