import { api } from '@/lib/apiClient';
import { compact, mapResult } from '@/lib/apiMappers';

// Unified storage for all 16 frameworks. Rows come back in the snake_case
// shape the result pages already read.

export function resultPayload(values = {}) {
  return compact({
    framework: values.framework,
    scores: values.scores ?? {},
    percentages: values.percentages ?? {},
    dimensionNames: values.dimensionNames ?? values.dimension_names ?? {},
    primaryTypeId: values.primaryTypeId ?? values.primary_type_id ?? null,
    primaryTypeName: values.primaryTypeName ?? values.primary_type_name ?? null,
    secondaryTypeId: values.secondaryTypeId ?? values.secondary_type_id ?? null,
    secondaryTypeName: values.secondaryTypeName ?? values.secondary_type_name ?? null,
    blended: values.blended === undefined ? undefined : Boolean(values.blended),
    confidence: values.confidence ?? null,
    assessmentVersion: values.assessmentVersion ?? values.assessment_version ?? '1.0.0',
    mood: values.mood ?? null,
    completedAt: values.completedAt ?? values.completed_at,
  });
}

export async function listResults({ framework } = {}) {
  const query = framework ? `?framework=${encodeURIComponent(framework)}` : '';
  const data = await api.get(`/results${query}`);
  return (data?.results ?? []).map(mapResult);
}

export async function saveResult(values) {
  const data = await api.post('/results', resultPayload(values));
  return mapResult(data?.result);
}

export async function deleteResult(id) {
  await api.delete(`/results/${id}`);
  return true;
}

// Newest result per framework, keyed by framework id.
export async function latestResultsByFramework(rows) {
  const list = rows ?? await listResults();
  const latest = new Map();
  for (const row of list) {
    if (!latest.has(row.framework)) latest.set(row.framework, row);
  }
  return latest;
}
