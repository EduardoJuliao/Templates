import React from 'react'
import { useTranslation } from 'react-i18next'
import {
    Table, TableHeader, TableRow, TableHeaderCell,
    TableBody, TableCell, TableCellLayout,
    Badge, Text, tokens
} from '@fluentui/react-components'
import { Section } from '../Section'
import { SNIPPETS } from '../snippets'

const TABLE_DATA = [
    { name: 'Alice Brown', role: 'Developer', department: 'Engineering', status: 'active' as const },
    { name: 'Bob Johnson', role: 'Designer', department: 'Product', status: 'active' as const },
    { name: 'Carol White', role: 'QA Lead', department: 'Quality', status: 'inactive' as const },
    { name: 'David Lee', role: 'Architect', department: 'Engineering', status: 'active' as const },
]

export function TableSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.table')} code={SNIPPETS.table} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Static table (non-interactive)</Text>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHeaderCell>Name</TableHeaderCell>
                        <TableHeaderCell>Role</TableHeaderCell>
                        <TableHeaderCell>Department</TableHeaderCell>
                        <TableHeaderCell>Status</TableHeaderCell>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {TABLE_DATA.map(item => (
                        <TableRow key={item.name}>
                            <TableCell><TableCellLayout>{item.name}</TableCellLayout></TableCell>
                            <TableCell><TableCellLayout>{item.role}</TableCellLayout></TableCell>
                            <TableCell><TableCellLayout>{item.department}</TableCellLayout></TableCell>
                            <TableCell>
                                <TableCellLayout>
                                    <Badge appearance="tint" color={item.status === 'active' ? 'success' : 'danger'}>
                                        {item.status}
                                    </Badge>
                                </TableCellLayout>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Section>
    )
}
