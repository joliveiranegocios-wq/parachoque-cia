"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { ConfiguracaoEmpresa } from "./types";

export function useConfiguracao() {
  return useQuery({
    queryKey: ["configuracao"],
    queryFn: async () => (await api.get<ConfiguracaoEmpresa>("/configuracao")).data,
  });
}
