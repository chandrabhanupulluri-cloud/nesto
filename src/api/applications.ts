import { api } from "./client";
import type { Application, CreateApplication } from "../types/api";

export async function fetchApplications(): Promise<Application[]> {
  const { data } = await api.get<Application[]>("/applications");
  return data;
}

export async function fetchApplication(id: string): Promise<Application> {
  const { data } = await api.get<Application>(`/applications/${id}`);
  return data;
}

export async function createApplication(
  body: CreateApplication,
): Promise<Application> {
  const { data } = await api.post<Application>("/applications", body);
  return data;
}

export async function updateApplication(
  id: string,
  body: Partial<Application>,
): Promise<Application> {
  const { data } = await api.put<Application>(`/applications/${id}`, body);
  return data;
}
