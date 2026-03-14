import { useState, useMemo } from 'react'
import { makeStyles, tokens, Text, Button, Select } from '@fluentui/react-components'
import {
    DataGrid, DataGridHeader, DataGridHeaderCell, DataGridBody, DataGridRow, DataGridCell,
    type TableColumnDefinition,
} from '@fluentui/react-components'
import { TsSearchInput } from './TsSearchInput'

const useStyles = makeStyles({
    wrapper: {
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalM,
    },
    toolbar: {
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacingHorizontalM,
    },
    pagingRow: {
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacingHorizontalM,
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: tokens.spacingVerticalM,
    },
    pagingControls: {
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacingHorizontalS,
    },
})

export interface TsDataGridProps<T extends object> {
    columns: TableColumnDefinition<T>[]
    items: T[]
    filterKeys?: (keyof T)[]
    pageSizes?: number[]
    defaultPageSize?: number
    getRowId?: (item: T) => string
}

export function TsDataGrid<T extends object>({
    columns,
    items,
    filterKeys,
    pageSizes = [5, 10, 20],
    defaultPageSize = 10,
    getRowId,
}: TsDataGridProps<T>) {
    const styles = useStyles()
    const [filterText, setFilterText] = useState('')
    const [pageIndex, setPageIndex] = useState(0)
    const [pageSize, setPageSize] = useState(defaultPageSize)
    const [sortColumn, setSortColumn] = useState<string | undefined>(undefined)
    const [sortDirection, setSortDirection] = useState<'ascending' | 'descending'>('ascending')

    const filtered = useMemo(() => {
        if (!filterText || !filterKeys?.length) return items
        const lower = filterText.toLowerCase()
        return items.filter(item =>
            filterKeys.some(key => String(item[key]).toLowerCase().includes(lower))
        )
    }, [items, filterText, filterKeys])

    const sorted = useMemo(() => {
        if (!sortColumn) return filtered
        return [...filtered].sort((a, b) => {
            const aVal = String((a as Record<string, unknown>)[sortColumn] ?? '')
            const bVal = String((b as Record<string, unknown>)[sortColumn] ?? '')
            const cmp = aVal.localeCompare(bVal)
            return sortDirection === 'ascending' ? cmp : -cmp
        })
    }, [filtered, sortColumn, sortDirection])

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
    const paged = sorted.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)

    return (
        <div className={styles.wrapper}>
            {filterKeys && filterKeys.length > 0 && (
                <div className={styles.toolbar}>
                    <TsSearchInput
                        value={filterText}
                        onChange={(v) => { setFilterText(v); setPageIndex(0) }}
                        placeholder="Search..."
                    />
                </div>
            )}

            <DataGrid
                items={paged}
                columns={columns}
                sortable
                sortState={{ sortColumn, sortDirection }}
                onSortChange={(_, data) => {
                    setSortColumn(data.sortColumn)
                    setSortDirection(data.sortDirection)
                    setPageIndex(0)
                }}
                getRowId={getRowId}
            >
                <DataGridHeader>
                    <DataGridRow>
                        {({ renderHeaderCell }) => (
                            <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
                        )}
                    </DataGridRow>
                </DataGridHeader>
                <DataGridBody<T>>
                    {({ item, rowId }) => (
                        <DataGridRow<T> key={rowId}>
                            {({ renderCell }) => (
                                <DataGridCell>{renderCell(item)}</DataGridCell>
                            )}
                        </DataGridRow>
                    )}
                </DataGridBody>
            </DataGrid>

            <div className={styles.pagingRow}>
                <div className={styles.pagingControls}>
                    <Button
                        size="small"
                        appearance="outline"
                        disabled={pageIndex === 0}
                        onClick={() => setPageIndex(p => Math.max(0, p - 1))}
                    >
                        Previous
                    </Button>
                    <Text size={300}>Page {pageIndex + 1} of {totalPages}</Text>
                    <Button
                        size="small"
                        appearance="outline"
                        disabled={pageIndex >= totalPages - 1}
                        onClick={() => setPageIndex(p => Math.min(totalPages - 1, p + 1))}
                    >
                        Next
                    </Button>
                </div>
                <div className={styles.pagingControls}>
                    <Text size={300}>Per page</Text>
                    <Select
                        value={String(pageSize)}
                        onChange={(_, d) => { setPageSize(Number(d.value)); setPageIndex(0) }}
                    >
                        {pageSizes.map(s => <option key={s} value={s}>{s}</option>)}
                    </Select>
                </div>
            </div>
        </div>
    )
}
