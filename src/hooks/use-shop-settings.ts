import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { applySettings, type ProductSetting } from "@/lib/shop-products";

let loaded: Promise<void> | null = null;
export function loadShopSettings(force = false) {
  if (!loaded || force) {
    loaded = (async () => {
      const { data } = await supabase.from("shop_product_settings").select("product_id, price, hidden, sold_out");
      applySettings((data ?? []) as ProductSetting[]);
    })();
  }
  return loaded;
}
/** 관리자 설정을 불러온 뒤 다시 그립니다. */
export function useShopSettings() {
  const [v, setV] = useState(0);
  useEffect(() => { void loadShopSettings().then(() => setV((n) => n + 1)); }, []);
  return v;
}
