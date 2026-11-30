"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/http/client";

export interface MediaOption {
  id: string;
  originalName: string;
  altText: string;
  mediaType: string;
  visibility: string;
  consentVerified: boolean;
}

export function useMediaOptions(): MediaOption[] {
  const [media, setMedia] = useState<MediaOption[]>([]);

  useEffect(() => {
    let active = true;
    apiRequest<{ items: MediaOption[] }>("/api/admin/media?limit=50").then((res) => {
      if (active && res.ok) setMedia(res.data.items);
    });
    return () => {
      active = false;
    };
  }, []);

  return media;
}

export function useCollection<T>(endpoint: string): [T[], () => Promise<void>] {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    let active = true;
    apiRequest<{ items: T[] }>(endpoint).then((res) => {
      if (active && res.ok) setItems(res.data.items);
    });
    return () => {
      active = false;
    };
  }, [endpoint]);

  const reload = useCallback(async () => {
    const res = await apiRequest<{ items: T[] }>(endpoint);
    if (res.ok) setItems(res.data.items);
  }, [endpoint]);

  return [items, reload];
}
