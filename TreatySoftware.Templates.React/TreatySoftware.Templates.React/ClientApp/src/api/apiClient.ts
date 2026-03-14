// ─── Domain types ─────────────────────────────────────────────────────────────

export type ExampleStatus = 'Active' | 'Inactive'

export interface ExampleResult {
    id: number
    itemGuid: string
    name: string
    status: ExampleStatus
    itemCreatedWhen: string
}

export interface ExampleFilter {
    name?: string
    status?: ExampleStatus
    createdFrom?: string
    createdTo?: string
}

export interface CreateExampleInput {
    name: string
}

export interface UpdateExampleInput {
    name: string
    status: ExampleStatus
}

// ─── Core fetch wrapper ────────────────────────────────────────────────────────

import { LANGUAGE_KEY } from '../i18n/i18n'

export interface ApiError {
    message: string
    status: number
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
    const language = localStorage.getItem(LANGUAGE_KEY) || 'en'

    const response = await fetch(url, {
        headers: {
            'Content-Type': 'application/json',
            'app-culture': language,  // Propagate language to API
            ...options?.headers
        },
        credentials: 'same-origin',
        ...options,
    })

    if (!response.ok) {
        const message = await response.text().catch(() => response.statusText)
        const error: ApiError = { message, status: response.status }
        throw error
    }

    if (response.status === 204) return undefined as T
    return response.json() as Promise<T>
}

function buildQuery(params: Record<string, string | undefined>): string {
    const search = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== '') search.append(key, value)
    }
    const qs = search.toString()
    return qs ? `?${qs}` : ''
}

// ─── Example API ───────────────────────────────────────────────────────────────

export const exampleApi = {
    getAll: (filter?: ExampleFilter) =>
        apiFetch<ExampleResult[]>(
            `/api/example${buildQuery({
                name: filter?.name,
                status: filter?.status,
                createdFrom: filter?.createdFrom,
                createdTo: filter?.createdTo,
            })}`
        ),

    getById: (id: number) =>
        apiFetch<ExampleResult>(`/api/example/${id}`),

    create: (input: CreateExampleInput) =>
        apiFetch<ExampleResult>('/api/example', {
            method: 'POST',
            body: JSON.stringify(input),
        }),

    update: (id: number, input: UpdateExampleInput) =>
        apiFetch<ExampleResult>(`/api/example/${id}`, {
            method: 'PUT',
            body: JSON.stringify(input),
        }),

    delete: (id: number) =>
        apiFetch<void>(`/api/example/${id}`, { method: 'DELETE' }),
}
