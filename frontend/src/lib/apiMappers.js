// The API speaks camelCase; the existing UI reads snake_case rows. These
// adapters are the single place that translation happens, so pages keep their
// current field names and known shapes.

function snakeKey(key) {
  return key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function camelKey(key) {
  return key.replace(/_([a-z0-9])/g, (_, letter) => letter.toUpperCase());
}

export function toSnake(value) {
  if (Array.isArray(value)) return value.map(toSnake);
  if (!value || typeof value !== 'object' || value instanceof Date) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [snakeKey(key), toSnake(entry)]),
  );
}

export function toCamel(value) {
  if (Array.isArray(value)) return value.map(toCamel);
  if (!value || typeof value !== 'object' || value instanceof Date) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [camelKey(key), toCamel(entry)]),
  );
}

// Drop undefined values so a PATCH never clears a field the caller omitted.
export function compact(object) {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined));
}

export function mapResult(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    framework: row.framework,
    scores: row.scores ?? {},
    percentages: row.percentages ?? {},
    dimension_names: row.dimensionNames ?? {},
    primary_type_id: row.primaryTypeId ?? null,
    primary_type_name: row.primaryTypeName ?? null,
    secondary_type_id: row.secondaryTypeId ?? null,
    secondary_type_name: row.secondaryTypeName ?? null,
    blended: Boolean(row.blended),
    confidence: row.confidence ?? null,
    assessment_version: row.assessmentVersion ?? '1.0.0',
    mood: row.mood ?? null,
    completed_at: row.completedAt ?? null,
    created_at: row.createdAt ?? null,
  };
}

export function mapJournalEntry(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    title: row.title ?? null,
    content: row.content ?? '',
    category: row.category ?? 'reflection',
    tags: Array.isArray(row.tags) ? row.tags : [],
    mood: row.mood ?? null,
    prompt_used: row.promptUsed ?? null,
    personality_type: row.personalityType ?? null,
    created_at: row.createdAt ?? null,
    updated_at: row.updatedAt ?? null,
  };
}

export function journalEntryPayload(payload = {}) {
  return compact({
    title: payload.title,
    content: payload.content,
    category: payload.category,
    tags: payload.tags,
    mood: payload.mood,
    promptUsed: payload.promptUsed ?? payload.prompt_used,
    personalityType: payload.personalityType ?? payload.personality_type,
  });
}

export function mapGoal(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    title: row.title ?? '',
    category: row.category ?? '',
    next_step: row.nextStep ?? '',
    target_date: row.targetDate ?? null,
    progress: Number(row.progress ?? 0),
    status: row.status ?? 'active',
    last_reflection: row.lastReflection ?? null,
    created_at: row.createdAt ?? null,
    updated_at: row.updatedAt ?? null,
  };
}

export function goalPayload(payload = {}) {
  return compact({
    title: payload.title,
    category: payload.category,
    nextStep: payload.nextStep ?? payload.next_step,
    targetDate: payload.targetDate ?? payload.target_date,
    progress: payload.progress === undefined || payload.progress === null
      ? undefined
      : Number(payload.progress),
    status: payload.status,
    lastReflection: payload.lastReflection ?? payload.last_reflection,
  });
}

export function mapConversation(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    conversation_id: row.conversationId ?? null,
    week_key: row.weekKey ?? null,
    framework: row.framework ?? '',
    profile_label: row.profileLabel ?? '',
    title: row.title ?? null,
    messages: Array.isArray(row.messages) ? row.messages : [],
    last_message_at: row.lastMessageAt ?? null,
    storage_version: row.storageVersion ?? 2,
    created_at: row.createdAt ?? null,
  };
}

export function mapInsight(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    tool_mode: row.toolMode ?? null,
    headline: row.headline ?? '',
    summary: row.summary ?? '',
    sections: Array.isArray(row.sections) ? row.sections : [],
    next_steps: Array.isArray(row.nextSteps) ? row.nextSteps : [],
    reflection_question: row.reflectionQuestion ?? '',
    caution: row.caution ?? '',
    generated_at: row.generatedAt ?? null,
    created_at: row.createdAt ?? null,
  };
}
