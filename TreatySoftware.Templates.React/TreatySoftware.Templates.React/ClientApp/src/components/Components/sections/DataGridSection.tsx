import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
    Input, Badge, Button, Text, Select,
    DataGrid, DataGridHeader, DataGridHeaderCell, DataGridBody, DataGridRow, DataGridCell,
    createTableColumn, TableCellLayout, type TableColumnDefinition
} from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

type Person = { id: number; name: string; role: string; department: string; status: 'active' | 'inactive' }

const ALL_PEOPLE: Person[] = [
    { id: 1, name: 'Alice Brown', role: 'Developer', department: 'Engineering', status: 'active' },
    { id: 2, name: 'Bob Johnson', role: 'Designer', department: 'Product', status: 'active' },
    { id: 3, name: 'Carol White', role: 'QA Lead', department: 'Quality', status: 'inactive' },
    { id: 4, name: 'David Lee', role: 'Architect', department: 'Engineering', status: 'active' },
    { id: 5, name: 'Eve Martinez', role: 'Analyst', department: 'Data', status: 'active' },
    { id: 6, name: 'Frank Wilson', role: 'DevOps', department: 'Engineering', status: 'active' },
    { id: 7, name: 'Grace Taylor', role: 'Developer', department: 'Engineering', status: 'inactive' },
    { id: 8, name: 'Henry Davis', role: 'Scrum Master', department: 'Engineering', status: 'active' },
    { id: 9, name: 'Iris Clark', role: 'Designer', department: 'Product', status: 'active' },
    { id: 10, name: 'Jack Anderson', role: 'Developer', department: 'Engineering', status: 'active' },
    { id: 11, name: 'Karen Thomas', role: 'HR Manager', department: 'HR', status: 'active' },
    { id: 12, name: 'Liam Jackson', role: 'Sales Lead', department: 'Sales', status: 'inactive' },
    { id: 13, name: 'Mia Harris', role: 'Developer', department: 'Engineering', status: 'active' },
    { id: 14, name: 'Noah Martin', role: 'Architect', department: 'Engineering', status: 'active' },
    { id: 15, name: 'Olivia Garcia', role: 'Product Owner', department: 'Product', status: 'active' },
    { id: 16, name: 'Peter Robinson', role: 'Support', department: 'Support', status: 'active' },
    { id: 17, name: 'Quinn Lewis', role: 'Developer', department: 'Engineering', status: 'inactive' },
    { id: 18, name: 'Rachel Walker', role: 'Designer', department: 'Product', status: 'active' },
    { id: 19, name: 'Sam Hall', role: 'Data Engineer', department: 'Data', status: 'active' },
    { id: 20, name: 'Tina Young', role: 'Manager', department: 'Sales', status: 'active' },
]

export function DataGridSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [filterText, setFilterText] = useState('')
    const [pageIndex, setPageIndex] = useState(0)
    const [pageSize, setPageSize] = useState(5)
    const [sortColumn, setSortColumn] = useState<keyof Person>('name')
    const [sortDirection, setSortDirection] = useState<'ascending' | 'descending'>('ascending')

    const filteredPeople = useMemo(
        () => ALL_PEOPLE.filter(p => p.name.toLowerCase().includes(filterText.toLowerCase())),
        [filterText]
    )

    const sortedPeople = useMemo(() => {
        return [...filteredPeople].sort((a, b) => {
            const cmp = String(a[sortColumn]).localeCompare(String(b[sortColumn]))
            return sortDirection === 'ascending' ? cmp : -cmp
        })
    }, [filteredPeople, sortColumn, sortDirection])

    const totalPages = Math.max(1, Math.ceil(sortedPeople.length / pageSize))
    const pagedPeople = sortedPeople.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)

    const gridColumns: TableColumnDefinition<Person>[] = useMemo(() => [
        createTableColumn<Person>({
            columnId: 'name',
            renderHeaderCell: () => t('components.dataGrid.name'),
            renderCell: (item) => <TableCellLayout>{item.name}</TableCellLayout>,
        }),
        createTableColumn<Person>({
            columnId: 'role',
            renderHeaderCell: () => t('components.dataGrid.role'),
            renderCell: (item) => <TableCellLayout>{item.role}</TableCellLayout>,
        }),
        createTableColumn<Person>({
            columnId: 'department',
            renderHeaderCell: () => t('components.dataGrid.department'),
            renderCell: (item) => <TableCellLayout>{item.department}</TableCellLayout>,
        }),
        createTableColumn<Person>({
            columnId: 'status',
            renderHeaderCell: () => t('components.dataGrid.status'),
            renderCell: (item) => (
                <TableCellLayout>
                    <Badge appearance="tint" color={item.status === 'active' ? 'success' : 'danger'}>
                        {t('components.dataGrid.' + item.status)}
                    </Badge>
                </TableCellLayout>
            ),
        }),
    ], [t])

    return (
        <Section title={t('components.sections.dataGrid')} code={SNIPPETS.dataGrid} sectionRef={sectionRef}>
            <div>
                <Input
                    placeholder={t('components.dataGrid.filter')}
                    value={filterText}
                    onChange={(_, d) => { setFilterText(d.value); setPageIndex(0) }}
                    style={{ maxWidth: '300px', marginBottom: '12px' }}
                />
                <DataGrid
                    items={pagedPeople}
                    columns={gridColumns}
                    sortable
                    sortState={{ sortColumn, sortDirection }}
                    onSortChange={(_, data) => {
                        if (data.sortColumn) setSortColumn(data.sortColumn as keyof Person)
                        setSortDirection(data.sortDirection)
                        setPageIndex(0)
                    }}
                >
                    <DataGridHeader>
                        <DataGridRow>
                            {({ renderHeaderCell }) => <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>}
                        </DataGridRow>
                    </DataGridHeader>
                    <DataGridBody<Person>>
                        {({ item, rowId }) => (
                            <DataGridRow<Person> key={rowId}>
                                {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
                            </DataGridRow>
                        )}
                    </DataGridBody>
                </DataGrid>
                <div className={row.pagingRow}>
                    <div className={row.pagingControls}>
                        <Button size="small" appearance="outline" disabled={pageIndex === 0} onClick={() => setPageIndex(p => Math.max(0, p - 1))}>
                            {t('components.dataGrid.previous')}
                        </Button>
                        <Text size={300}>{t('components.dataGrid.page', { current: pageIndex + 1, total: totalPages })}</Text>
                        <Button size="small" appearance="outline" disabled={pageIndex >= totalPages - 1} onClick={() => setPageIndex(p => Math.min(totalPages - 1, p + 1))}>
                            {t('components.dataGrid.next')}
                        </Button>
                    </div>
                    <div className={row.pagingControls}>
                        <Text size={300}>{t('components.dataGrid.perPage')}</Text>
                        <Select value={String(pageSize)} onChange={(_, d) => { setPageSize(Number(d.value)); setPageIndex(0) }}>
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="20">20</option>
                        </Select>
                    </div>
                </div>
            </div>
        </Section>
    )
}
