import React from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, TableCellLayout, createTableColumn } from '@fluentui/react-components'
import { Section } from '../Section'
import { SNIPPETS } from '../snippets'
import { TsDataGrid } from '../../Common/TsDataGrid'

type Person = { id: number; name: string; role: string; department: string; status: 'active' | 'inactive' }

const PEOPLE: Person[] = [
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
]

const columns = [
    createTableColumn<Person>({
        columnId: 'name',
        renderHeaderCell: () => 'Name',
        renderCell: item => <TableCellLayout>{item.name}</TableCellLayout>,
    }),
    createTableColumn<Person>({
        columnId: 'role',
        renderHeaderCell: () => 'Role',
        renderCell: item => <TableCellLayout>{item.role}</TableCellLayout>,
    }),
    createTableColumn<Person>({
        columnId: 'department',
        renderHeaderCell: () => 'Department',
        renderCell: item => <TableCellLayout>{item.department}</TableCellLayout>,
    }),
    createTableColumn<Person>({
        columnId: 'status',
        renderHeaderCell: () => 'Status',
        renderCell: item => (
            <TableCellLayout>
                <Badge appearance="tint" color={item.status === 'active' ? 'success' : 'danger'}>
                    {item.status}
                </Badge>
            </TableCellLayout>
        ),
    }),
]

export function TsDataGridSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.tsDataGrid')} code={SNIPPETS.tsDataGrid} sectionRef={sectionRef}>
            <TsDataGrid
                items={PEOPLE}
                columns={columns}
                filterKeys={['name', 'role', 'department']}
                defaultPageSize={5}
                getRowId={item => String(item.id)}
            />
        </Section>
    )
}
