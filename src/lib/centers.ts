import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const CATEGORIES = ["Alimentos", "Roupas", "Higiene", "Infantil", "Material escolar", "Móveis", "Outros"];

export const centersQuery = queryOptions({
  queryKey: ["centers"],
  queryFn: async () => {
    const { data, error } = await supabase.from("centers").select("*").order("created_at", { ascending: false });
    if (error) throw new Error("Não foi possível carregar os centros.");
    return data;
  },
});

export function whatsappLink(phone: string, center: string) {
  const digits = phone.replace(/\D/g, "");
  const text = encodeURIComponent(`Olá! Vi o ${center} na Ponte Solidária e gostaria de doar.`);
  return `https://wa.me/${digits}?text=${text}`;
}
