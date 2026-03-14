// ---------------------------------------------------------------------------
// Code snippets displayed in the "Code" tab of each component section.
// These are representative JSX strings, not executable code.
// ---------------------------------------------------------------------------

export const SNIPPETS = {
    buttons: `import { Button, CompoundButton, ToggleButton } from '@fluentui/react-components'
import { useState } from 'react'

// Appearances
<Button appearance="primary">Primary</Button>
<Button appearance="secondary">Secondary</Button>
<Button appearance="outline">Outline</Button>
<Button appearance="subtle">Subtle</Button>
<Button appearance="transparent">Transparent</Button>
<Button disabled>Disabled</Button>

// Sizes
<Button size="small">Small</Button>
<Button size="medium">Medium</Button>
<Button size="large">Large</Button>

// Compound button (with secondary text)
<CompoundButton appearance="primary" secondaryContent="Helper text">
    Compound Button
</CompoundButton>

// Toggle button with controlled state
const [on, setOn] = useState(false)
<ToggleButton appearance="outline" checked={on} onClick={() => setOn(v => !v)}>
    Toggle — {on ? 'On' : 'Off'}
</ToggleButton>`,

    formInputs: `import { Field, Input, Textarea, Select, Dropdown, Option,
         Slider, Checkbox, Switch, RadioGroup, Radio } from '@fluentui/react-components'
import { useState } from 'react'

const [sliderVal, setSliderVal] = useState(40)
const [checked, setChecked] = useState(false)
const [on, setOn] = useState(true)
const [choice, setChoice] = useState('a')

<Field label="Name">
    <Input placeholder="Enter your name" />
</Field>

<Field label="Description">
    <Textarea rows={3} placeholder="Optional description" />
</Field>

<Field label="Country">
    <Select>
        <option value="us">United States</option>
        <option value="pt">Portugal</option>
    </Select>
</Field>

// Combobox with search
<Dropdown placeholder="Select a fruit">
    <Option>Apple</Option>
    <Option>Banana</Option>
</Dropdown>

// Slider with live label
<Field label={"Volume: " + sliderVal}>
    <Slider min={0} max={100} value={sliderVal}
            onChange={(_, d) => setSliderVal(d.value)} />
</Field>

<Checkbox label="Accept terms" checked={checked}
          onChange={(_, d) => setChecked(Boolean(d.checked))} />

<Switch label="Enabled" checked={on}
        onChange={(_, d) => setOn(d.checked)} />

<RadioGroup value={choice} onChange={(_, d) => setChoice(d.value)} layout="horizontal">
    <Radio value="a" label="Option A" />
    <Radio value="b" label="Option B" />
    <Radio value="c" label="Option C" />
</RadioGroup>`,

    badgesAvatars: `import { Badge, CounterBadge, Avatar, Persona } from '@fluentui/react-components'

// Badge — appearance: filled | tint | ghost | outline
// Badge — color: brand | success | warning | danger | informative | subtle
<Badge appearance="filled" color="brand">Brand</Badge>
<Badge appearance="filled" color="success">Success</Badge>
<Badge appearance="tint" color="warning">Warning</Badge>
<Badge appearance="ghost" color="informative">Ghost</Badge>

// Counter badge (notification count)
<CounterBadge count={12} color="danger" />
<CounterBadge count={0} showZero color="informative" />

// Avatar — badge.status: available | busy | away | offline | out-of-office
<Avatar name="Jane Doe" />
<Avatar name="Jane Doe" color="colorful" badge={{ status: 'available' }} />
<Avatar name="John Smith" badge={{ status: 'busy' }} />

// Persona (avatar + name + secondary text)
<Persona
    name="Jane Doe"
    secondaryText="Developer"
    presence={{ status: 'available' }}
    size="medium"
/>`,

    cards: `import { Card, CardHeader, Text } from '@fluentui/react-components'

// appearance: elevated (default) | outline | subtle | filled-alternative

// Default elevated card
<Card>
    <CardHeader
        header={<Text weight="semibold">Card Title</Text>}
        description="Subtitle text"
    />
    <Text>Card body content here.</Text>
</Card>

// Outlined card
<Card appearance="outline">
    <CardHeader header={<Text weight="semibold">Outline Card</Text>} />
</Card>

// Subtle card (blends with background)
<Card appearance="subtle">
    <CardHeader header={<Text weight="semibold">Subtle Card</Text>} />
</Card>`,

    tags: `import { Tag } from '@fluentui/react-components'

// appearance: filled (default) | outline | brand
// shape: rounded (default) | circular | square
<Tag>Default</Tag>
<Tag appearance="outline">Outline</Tag>
<Tag appearance="brand">Brand</Tag>
<Tag shape="circular">Circular</Tag>
<Tag shape="circular" appearance="outline">Circular Outline</Tag>

// Dismissible tag
<Tag dismissible onDismiss={() => console.log('dismissed')}>
    Closeable Tag
</Tag>`,

    accordion: `import { Accordion, AccordionItem, AccordionHeader,
         AccordionPanel, Text } from '@fluentui/react-components'

// collapsible: all items can be closed simultaneously
// multiple: multiple items can be open simultaneously
<Accordion collapsible>
    <AccordionItem value="1">
        <AccordionHeader>First Section</AccordionHeader>
        <AccordionPanel>
            <Text>Content for the first section.</Text>
        </AccordionPanel>
    </AccordionItem>
    <AccordionItem value="2">
        <AccordionHeader>Second Section</AccordionHeader>
        <AccordionPanel>
            <Text>Content for the second section.</Text>
        </AccordionPanel>
    </AccordionItem>
</Accordion>

// Controlled open state
const [openItems, setOpenItems] = useState(['1'])
<Accordion openItems={openItems} onToggle={(_, d) => setOpenItems(d.openItems)}>
    ...
</Accordion>`,

    feedback: `import { Spinner, ProgressBar, MessageBar, MessageBarTitle,
         MessageBarBody, Field } from '@fluentui/react-components'

// Spinner — size: tiny | extra-small | small | medium | large | extra-large | huge
<Spinner size="medium" label="Loading…" />
<Spinner size="small" labelPosition="after" label="Saving…" />

// Determinate progress bar (value 0.0 – 1.0)
<Field label="Upload progress">
    <ProgressBar value={0.65} />
</Field>

// Indeterminate progress bar
<Field label="Processing…">
    <ProgressBar />
</Field>

// MessageBar — intent: success | warning | error | info
<MessageBar intent="success">
    <MessageBarBody>
        <MessageBarTitle>Success</MessageBarTitle>
        Your changes have been saved.
    </MessageBarBody>
</MessageBar>

<MessageBar intent="error">
    <MessageBarBody>
        <MessageBarTitle>Error</MessageBarTitle>
        Something went wrong. Please try again.
    </MessageBarBody>
</MessageBar>`,

    tooltip: `import { Tooltip, Button } from '@fluentui/react-components'

// relationship:
//   'label'       — tooltip IS the accessible name of the trigger
//   'description' — trigger has a visible label; tooltip adds extra info
//   'inaccessible' — decorative, not read by screen readers

<Tooltip content="Delete this item" relationship="label">
    <Button icon={<DeleteIcon />} aria-label="Delete" />
</Tooltip>

// positioning: above | below | before | after (+ -start / -center / -end variants)
<Tooltip content="Appears above" positioning="above" relationship="description">
    <Button>Above</Button>
</Tooltip>

<Tooltip content="Appears to the right" positioning="after" relationship="description">
    <Button>Right</Button>
</Tooltip>`,

    dialog: `import { Dialog, DialogTrigger, DialogSurface, DialogBody,
         DialogTitle, DialogContent, DialogActions,
         Button } from '@fluentui/react-components'

// Basic modal dialog
<Dialog>
    <DialogTrigger disableButtonEnhancement>
        <Button appearance="primary">Open</Button>
    </DialogTrigger>
    <DialogSurface>
        <DialogBody>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogContent>
                Are you sure you want to continue?
            </DialogContent>
            <DialogActions>
                <DialogTrigger disableButtonEnhancement>
                    <Button appearance="secondary">Cancel</Button>
                </DialogTrigger>
                <Button appearance="primary">Confirm</Button>
            </DialogActions>
        </DialogBody>
    </DialogSurface>
</Dialog>

// Alert dialog — blocks backdrop click and Escape key
// Use for destructive or critical actions
<Dialog modalType="alert">
    <DialogTrigger disableButtonEnhancement>
        <Button>Delete Item</Button>
    </DialogTrigger>
    <DialogSurface>
        <DialogBody>
            <DialogTitle>Delete item?</DialogTitle>
            <DialogContent>This action cannot be undone.</DialogContent>
            <DialogActions>
                <DialogTrigger disableButtonEnhancement>
                    <Button appearance="secondary">Cancel</Button>
                </DialogTrigger>
                <Button appearance="primary">Delete</Button>
            </DialogActions>
        </DialogBody>
    </DialogSurface>
</Dialog>

// ── or, using TsModal ────────────────────────────────────────────────────────
import { TsModal } from '../Common/TsModal'

// Trigger-based — TsModal manages open state internally
<TsModal
    title="Confirm Action"
    confirmLabel="Confirm"
    cancelLabel="Cancel"
    trigger={<Button appearance="primary">Open</Button>}
    onConfirm={() => console.log('confirmed')}
>
    Are you sure you want to continue?
</TsModal>

// Alert variant
<TsModal
    title="Delete item?"
    confirmLabel="Delete"
    cancelLabel="Cancel"
    modalType="alert"
    trigger={<Button appearance="outline">Delete Item</Button>}
    onConfirm={() => console.log('deleted')}
>
    This action cannot be undone.
</TsModal>

// Controlled — open from a button on a different page or after an async operation
const [open, setOpen] = useState(false)

<Button onClick={() => setOpen(true)}>Open from code</Button>

<TsModal
    title="Confirm Action"
    open={open}
    onOpenChange={setOpen}
    onConfirm={() => {
        // perform action, then close
        setOpen(false)
    }}
>
    Are you sure you want to continue?
</TsModal>`,

    toasts: `import { Toaster, Toast, ToastTitle, ToastBody, ToastFooter,
         useToastController, useId,
         type ToastIntent, type ToastPosition } from '@fluentui/react-components'
import { useState } from 'react'

// 1. Generate a stable ID and get the dispatch function
const toasterId = useId('toaster')
const { dispatchToast } = useToastController(toasterId)
const [position, setPosition] = useState<ToastPosition>('top-end')

// 2. Render <Toaster> once near the root of your component
<Toaster toasterId={toasterId} />

// 3. Dispatch toasts from event handlers
const fireToast = (intent: ToastIntent) => {
    dispatchToast(
        <Toast>
            <ToastTitle>Title</ToastTitle>
            <ToastBody>Message body</ToastBody>
            <ToastFooter>
                <Button appearance="transparent" size="small">Undo</Button>
            </ToastFooter>
        </Toast>,
        {
            intent,          // 'success' | 'error' | 'warning' | 'info'
            position,        // 'top-start' | 'top' | 'top-end'
            timeout: 4000,   // 'bottom-start' | 'bottom' | 'bottom-end'
            pauseOnHover: true,
        }
    )
}

// 4. Trigger buttons
<Button onClick={() => fireToast('success')}>Success</Button>
<Button onClick={() => fireToast('error')}>Error</Button>
<Button onClick={() => fireToast('warning')}>Warning</Button>
<Button onClick={() => fireToast('info')}>Info</Button>

// ── or, using TsNotify ───────────────────────────────────────────────────────
import { TsNotify, useTsNotify } from '../Common/TsNotify'
import { useId } from '@fluentui/react-components'

// 1. Generate a stable ID and get typed notify methods
const notifyId = useId('notify')
const notify = useTsNotify(notifyId)

// 2. Render <TsNotify> once near the root of the component (replaces <Toaster>)
<TsNotify id={notifyId} />

// 3. Dispatch typed notifications — no boilerplate required
notify.success('Saved!', 'Your changes have been persisted.')
notify.error('Failed', 'Something went wrong. Please try again.')
notify.warning('Heads up', 'This action may have side effects.')
notify.info('FYI', 'Here is some useful context.')

// Per-call overrides (position and timeout)
notify.success('Done', 'Exported 42 rows.', { position: 'bottom-end' })
notify.error('Timeout', undefined, { timeout: 8000 })`,

    dataGrid: `import { DataGrid, DataGridHeader, DataGridHeaderCell, DataGridBody,
         DataGridRow, DataGridCell, createTableColumn,
         TableCellLayout, Badge, Input, Button, Select } from '@fluentui/react-components'
import { useState, useMemo } from 'react'

type Person = {
    id: number; name: string; role: string
    department: string; status: 'active' | 'inactive'
}

const ALL_PEOPLE: Person[] = [ /* your dataset */ ]

// State
const [filter, setFilter] = useState('')
const [page, setPage] = useState(0)
const [pageSize, setPageSize] = useState(5)
const [sortState, setSortState] = useState({
    sortColumn: 'name' as string | undefined,
    sortDirection: 'ascending' as 'ascending' | 'descending',
})

// Derived data
const filtered = useMemo(() =>
    ALL_PEOPLE.filter(p =>
        p.name.toLowerCase().includes(filter.toLowerCase())
    ), [filter])

const sorted = useMemo(() => {
    if (!sortState.sortColumn) return [...filtered]
    return [...filtered].sort((a, b) => {
        const key = sortState.sortColumn as keyof Person
        const cmp = String(a[key]).localeCompare(String(b[key]))
        return sortState.sortDirection === 'ascending' ? cmp : -cmp
    })
}, [filtered, sortState])

const totalPages = Math.ceil(sorted.length / pageSize)
const paged = sorted.slice(page * pageSize, (page + 1) * pageSize)

// Columns
const columns = [
    createTableColumn<Person>({
        columnId: 'name',
        renderHeaderCell: () => 'Name',
        renderCell: item => <TableCellLayout>{item.name}</TableCellLayout>,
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
            <Badge color={item.status === 'active' ? 'success' : 'danger'}>
                {item.status}
            </Badge>
        ),
    }),
]

// Render
<Input placeholder="Filter by name…" value={filter}
       onChange={(_, d) => { setFilter(d.value); setPage(0) }} />

<DataGrid items={paged} columns={columns} sortable
    sortState={sortState}
    onSortChange={(_, data) => {
        setSortState({ sortColumn: data.sortColumn, sortDirection: data.sortDirection })
        setPage(0)
    }}>
    <DataGridHeader>
        <DataGridRow>
            {({ renderHeaderCell }) => (
                <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
            )}
        </DataGridRow>
    </DataGridHeader>
    <DataGridBody>
        {({ item, rowId }) => (
            <DataGridRow key={rowId}>
                {({ renderCell }) => (
                    <DataGridCell>{renderCell(item)}</DataGridCell>
                )}
            </DataGridRow>
        )}
    </DataGridBody>
</DataGrid>

// Paging controls
<Button disabled={page === 0} onClick={() => setPage(p => p - 1)}>Prev</Button>
<span>Page {page + 1} of {totalPages}</span>
<Select value={String(pageSize)} onChange={(_, d) => { setPageSize(Number(d.value)); setPage(0) }}>
    <option value="5">5</option>
    <option value="10">10</option>
</Select>
<Button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>`,

    breadcrumb: `import { Breadcrumb, BreadcrumbItem, BreadcrumbButton, BreadcrumbDivider } from '@fluentui/react-components'

<Breadcrumb>
    <BreadcrumbItem>
        <BreadcrumbButton onClick={() => {}}>Home</BreadcrumbButton>
    </BreadcrumbItem>
    <BreadcrumbDivider />
    <BreadcrumbItem>
        <BreadcrumbButton onClick={() => {}}>Section</BreadcrumbButton>
    </BreadcrumbItem>
    <BreadcrumbDivider />
    <BreadcrumbItem>
        <BreadcrumbButton current>Current Page</BreadcrumbButton>
    </BreadcrumbItem>
</Breadcrumb>`,

    combobox: `import { Combobox, Option, OptionGroup } from '@fluentui/react-components'

<Combobox placeholder="Select a fruit">
    <OptionGroup label="Popular">
        <Option>Apple</Option>
        <Option>Banana</Option>
    </OptionGroup>
    <OptionGroup label="Citrus">
        <Option>Lemon</Option>
        <Option>Orange</Option>
    </OptionGroup>
</Combobox>`,

    datePicker: `import { DatePicker } from '@fluentui/react-datepicker-compat'

<DatePicker
    placeholder="Select a date..."
    onSelectDate={(date) => console.log(date)}
/>`,

    timePicker: `import { TimePicker } from '@fluentui/react-timepicker-compat'

<TimePicker
    placeholder="Select a time..."
    onTimeChange={(_, data) => console.log(data.selectedTime)}
/>`,

    tree: `import { Tree, TreeItem, TreeItemLayout } from '@fluentui/react-components'

<Tree>
    <TreeItem itemType="branch">
        <TreeItemLayout>Parent Item</TreeItemLayout>
        <Tree>
            <TreeItem itemType="leaf">
                <TreeItemLayout>Child 1</TreeItemLayout>
            </TreeItem>
            <TreeItem itemType="leaf">
                <TreeItemLayout>Child 2</TreeItemLayout>
            </TreeItem>
        </Tree>
    </TreeItem>
</Tree>`,

    skeleton: `import { Skeleton, SkeletonItem } from '@fluentui/react-components'

// Row skeleton
<Skeleton>
    <SkeletonItem size={16} style={{ width: '100%' }} />
    <SkeletonItem size={12} style={{ width: '75%' }} />
</Skeleton>

// Shape variants
<SkeletonItem shape="circle" size={32} />
<SkeletonItem shape="rectangle" size={16} style={{ width: '120px' }} />`,

    rating: `import { Rating, RatingDisplay } from '@fluentui/react-rating-preview'

// Interactive rating
<Rating defaultValue={3} max={5} />

// Read-only rating display
<RatingDisplay value={4.2} max={5} compact />`,

    infoLabel: `import { InfoLabel, InfoButton } from '@fluentui/react-components'

// InfoLabel — label with a built-in info popover
<InfoLabel info="Additional context about this field">
    Field Label
</InfoLabel>

// Standalone InfoButton
<InfoButton content="This provides more details about the current option." />`,

    interactionTag: `import { InteractionTag, TagGroup } from '@fluentui/react-components'

<TagGroup>
    <InteractionTag>
        React
    </InteractionTag>
    <InteractionTag>
        TypeScript
    </InteractionTag>
    <InteractionTag>
        Fluent UI
    </InteractionTag>
</TagGroup>`,

    linkText: `import { Link, Text } from '@fluentui/react-components'

// Text sizes (100–900)
<Text size={100}>Size 100 — caption</Text>
<Text size={300}>Size 300 — body small</Text>
<Text size={400}>Size 400 — body (default)</Text>
<Text size={600}>Size 600 — subtitle</Text>
<Text size={800}>Size 800 — title large</Text>

// Weights
<Text weight="regular">Regular weight</Text>
<Text weight="medium">Medium weight</Text>
<Text weight="semibold">Semibold weight</Text>
<Text weight="bold">Bold weight</Text>

// Link
<Link href="#">Internal link</Link>
<Link href="https://example.com" target="_blank">External link</Link>`,

    table: `import { Table, TableHeader, TableRow, TableHeaderCell,
         TableBody, TableCell } from '@fluentui/react-components'

<Table>
    <TableHeader>
        <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Role</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
        </TableRow>
    </TableHeader>
    <TableBody>
        <TableRow>
            <TableCell>Alice Brown</TableCell>
            <TableCell>Developer</TableCell>
            <TableCell>Active</TableCell>
        </TableRow>
    </TableBody>
</Table>`,

    image: `import { Image } from '@fluentui/react-components'

// Fit variants
<Image src="/placeholder.png" alt="Cover fit" fit="cover" width={200} height={120} />
<Image src="/placeholder.png" alt="Contain fit" fit="contain" width={200} height={120} />
<Image src="/placeholder.png" alt="None fit" fit="none" width={200} height={120} />

// Shape variants
<Image src="/placeholder.png" alt="Rounded" shape="rounded" width={80} height={80} />
<Image src="/placeholder.png" alt="Circular" shape="circular" width={80} height={80} />`,

    overflow: `import { Overflow, OverflowItem, useOverflowMenu,
         useIsOverflowItemVisible, Button, Menu,
         MenuTrigger, MenuPopover, MenuList, MenuItem } from '@fluentui/react-components'

// Each item will be hidden when there is not enough horizontal space
<Overflow>
    <div style={{ display: 'flex', gap: '8px' }}>
        {items.map(item => (
            <OverflowItem key={item.id} id={item.id}>
                <Button>{item.label}</Button>
            </OverflowItem>
        ))}
        <OverflowMenu items={items} />
    </div>
</Overflow>`,

    tsDataGrid: `import { TsDataGrid } from '../Common/TsDataGrid'
import { createTableColumn, TableCellLayout, Badge } from '@fluentui/react-components'

type Person = { id: number; name: string; role: string; status: 'active' | 'inactive' }

const columns = [
    createTableColumn<Person>({
        columnId: 'name',
        renderHeaderCell: () => 'Name',
        renderCell: item => <TableCellLayout>{item.name}</TableCellLayout>,
    }),
    createTableColumn<Person>({
        columnId: 'status',
        renderHeaderCell: () => 'Status',
        renderCell: item => (
            <Badge color={item.status === 'active' ? 'success' : 'danger'}>
                {item.status}
            </Badge>
        ),
    }),
]

<TsDataGrid
    items={people}
    columns={columns}
    filterKeys={['name', 'role']}
    defaultPageSize={5}
/>`,

    tsConfirmDialog: `import { TsConfirmDialog } from '../Common/TsConfirmDialog'
import { Button } from '@fluentui/react-components'

<TsConfirmDialog
    title="Delete Item"
    message="Are you sure you want to delete this item? This action cannot be undone."
    confirmLabel="Delete"
    cancelLabel="Cancel"
    trigger={<Button appearance="primary">Delete Item</Button>}
    onConfirm={() => console.log('confirmed')}
/>`,

    tsDatePicker: `import { TsDatePicker } from '../Common/TsDatePicker'
import { useState } from 'react'

const [date, setDate] = useState<Date | null>(null)

<TsDatePicker
    label="Select Date"
    value={date}
    onChange={setDate}
/>`,

    tsFileUpload: `import { TsFileUpload } from '../Common/TsFileUpload'

<TsFileUpload
    accept=".pdf,.doc,.docx"
    multiple
    maxSizeMB={10}
    onFilesSelected={(files) => console.log('Selected:', files)}
/>`,

    tsSearchInput: `import { TsSearchInput } from '../Common/TsSearchInput'
import { useState } from 'react'

const [query, setQuery] = useState('')

<TsSearchInput
    value={query}
    onChange={setQuery}
    placeholder="Search..."
    debounceMs={300}
/>`,

    tsPageHeader: `import { TsPageHeader } from '../Common/TsPageHeader'
import { Button } from '@fluentui/react-components'

<TsPageHeader
    title="Page Title"
    subtitle="Optional subtitle text"
    breadcrumbs={[
        { label: 'Home', onClick: () => {} },
        { label: 'Section', onClick: () => {} },
        { label: 'Current Page' },
    ]}
    actions={<Button appearance="primary">New Item</Button>}
/>`,
}
