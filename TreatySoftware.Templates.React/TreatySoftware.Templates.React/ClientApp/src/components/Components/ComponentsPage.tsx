import { useRef, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { makeStyles, tokens, Text } from '@fluentui/react-components'
import { TsSidebar, SECTION_ICONS } from '../Layout/TsSidebar'
import type { TsSidebarGroup } from '../Layout/TsSidebar'

// Extracted sections — Fluent UI
import { ButtonsSection } from './sections/ButtonsSection'
import { InputsSection } from './sections/InputsSection'
import { BadgesAvatarsSection } from './sections/BadgesAvatarsSection'
import { CardsSection } from './sections/CardsSection'
import { TagsSection } from './sections/TagsSection'
import { AccordionSection } from './sections/AccordionSection'
import { FeedbackSection } from './sections/FeedbackSection'
import { TooltipSection } from './sections/TooltipSection'
import { DialogSection } from './sections/DialogSection'
import { ToastsSection } from './sections/ToastsSection'
import { DataGridSection } from './sections/DataGridSection'

// New Fluent UI sections
import { BreadcrumbSection } from './sections/BreadcrumbSection'
import { ComboboxSection } from './sections/ComboboxSection'
import { DatePickerSection } from './sections/DatePickerSection'
import { TimePickerSection } from './sections/TimePickerSection'
import { TreeSection } from './sections/TreeSection'
import { SkeletonSection } from './sections/SkeletonSection'
import { RatingSection } from './sections/RatingSection'
import { InfoLabelSection } from './sections/InfoLabelSection'
import { InteractionTagSection } from './sections/InteractionTagSection'
import { LinkTextSection } from './sections/LinkTextSection'
import { TableSection } from './sections/TableSection'
import { ImageSection } from './sections/ImageSection'
import { OverflowSection } from './sections/OverflowSection'

// TS custom component sections
import { TsDataGridSection } from './sections/TsDataGridSection'
import { TsConfirmDialogSection } from './sections/TsConfirmDialogSection'
import { TsDatePickerSection } from './sections/TsDatePickerSection'
import { TsFileUploadSection } from './sections/TsFileUploadSection'
import { TsSearchInputSection } from './sections/TsSearchInputSection'
import { TsPageHeaderSection } from './sections/TsPageHeaderSection'

const useStyles = makeStyles({
    layout: {
        display: 'flex',
        height: 'calc(100vh - 52px)', // full height minus navbar
        overflow: 'hidden',
    },
    main: {
        flex: 1,
        overflowY: 'auto',
        padding: `${tokens.spacingVerticalXXL} ${tokens.spacingHorizontalXXL}`,
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalXXL,
        maxWidth: '960px',
    },
})

// All section IDs in render order
const ALL_SECTION_IDS = [
    'buttons', 'formInputs', 'badgesAvatars', 'cards', 'tags', 'accordion',
    'feedback', 'tooltip', 'dialog', 'toasts', 'dataGrid',
    'breadcrumb', 'combobox', 'datePicker', 'timePicker', 'tree', 'skeleton',
    'rating', 'infoLabel', 'interactionTag', 'linkText', 'table', 'image', 'overflow',
    'tsDataGrid', 'tsConfirmDialog', 'tsDatePicker', 'tsFileUpload', 'tsSearchInput', 'tsPageHeader',
]

export function ComponentsPage() {
    const styles = useStyles()
    const { t } = useTranslation()
    const [activeSection, setActiveSection] = useState('buttons')

    // Create a ref for each section
    const buttonsRef = useRef<HTMLDivElement>(null)
    const formInputsRef = useRef<HTMLDivElement>(null)
    const badgesAvatarsRef = useRef<HTMLDivElement>(null)
    const cardsRef = useRef<HTMLDivElement>(null)
    const tagsRef = useRef<HTMLDivElement>(null)
    const accordionRef = useRef<HTMLDivElement>(null)
    const feedbackRef = useRef<HTMLDivElement>(null)
    const tooltipRef = useRef<HTMLDivElement>(null)
    const dialogRef = useRef<HTMLDivElement>(null)
    const toastsRef = useRef<HTMLDivElement>(null)
    const dataGridRef = useRef<HTMLDivElement>(null)
    const breadcrumbRef = useRef<HTMLDivElement>(null)
    const comboboxRef = useRef<HTMLDivElement>(null)
    const datePickerRef = useRef<HTMLDivElement>(null)
    const timePickerRef = useRef<HTMLDivElement>(null)
    const treeRef = useRef<HTMLDivElement>(null)
    const skeletonRef = useRef<HTMLDivElement>(null)
    const ratingRef = useRef<HTMLDivElement>(null)
    const infoLabelRef = useRef<HTMLDivElement>(null)
    const interactionTagRef = useRef<HTMLDivElement>(null)
    const linkTextRef = useRef<HTMLDivElement>(null)
    const tableRef = useRef<HTMLDivElement>(null)
    const imageRef = useRef<HTMLDivElement>(null)
    const overflowRef = useRef<HTMLDivElement>(null)
    const tsDataGridRef = useRef<HTMLDivElement>(null)
    const tsConfirmDialogRef = useRef<HTMLDivElement>(null)
    const tsDatePickerRef = useRef<HTMLDivElement>(null)
    const tsFileUploadRef = useRef<HTMLDivElement>(null)
    const tsSearchInputRef = useRef<HTMLDivElement>(null)
    const tsPageHeaderRef = useRef<HTMLDivElement>(null)

    const sectionRefs: Record<string, React.RefObject<HTMLDivElement>> = {
        buttons: buttonsRef,
        formInputs: formInputsRef,
        badgesAvatars: badgesAvatarsRef,
        cards: cardsRef,
        tags: tagsRef,
        accordion: accordionRef,
        feedback: feedbackRef,
        tooltip: tooltipRef,
        dialog: dialogRef,
        toasts: toastsRef,
        dataGrid: dataGridRef,
        breadcrumb: breadcrumbRef,
        combobox: comboboxRef,
        datePicker: datePickerRef,
        timePicker: timePickerRef,
        tree: treeRef,
        skeleton: skeletonRef,
        rating: ratingRef,
        infoLabel: infoLabelRef,
        interactionTag: interactionTagRef,
        linkText: linkTextRef,
        table: tableRef,
        image: imageRef,
        overflow: overflowRef,
        tsDataGrid: tsDataGridRef,
        tsConfirmDialog: tsConfirmDialogRef,
        tsDatePicker: tsDatePickerRef,
        tsFileUpload: tsFileUploadRef,
        tsSearchInput: tsSearchInputRef,
        tsPageHeader: tsPageHeaderRef,
    }

    // IntersectionObserver to track active section while scrolling
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute('data-section-id')
                        if (id) setActiveSection(id)
                    }
                })
            },
            { threshold: 0.2 }
        )

        ALL_SECTION_IDS.forEach(id => {
            const el = sectionRefs[id]?.current
            if (el) {
                el.setAttribute('data-section-id', id)
                observer.observe(el)
            }
        })

        return () => observer.disconnect()
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const SIDEBAR_GROUPS: TsSidebarGroup[] = [
        {
            id: 'fluentui',
            labelKey: 'components.sidebar.fluentui',
            items: [
                { id: 'buttons', label: t('components.sections.buttons'), icon: SECTION_ICONS.buttons },
                { id: 'formInputs', label: t('components.sections.formInputs'), icon: SECTION_ICONS.formInputs },
                { id: 'badgesAvatars', label: t('components.sections.badgesAvatars'), icon: SECTION_ICONS.badgesAvatars },
                { id: 'cards', label: t('components.sections.cards'), icon: SECTION_ICONS.cards },
                { id: 'tags', label: t('components.sections.tags'), icon: SECTION_ICONS.tags },
                { id: 'accordion', label: t('components.sections.accordion'), icon: SECTION_ICONS.accordion },
                { id: 'feedback', label: t('components.sections.feedback'), icon: SECTION_ICONS.feedback },
                { id: 'tooltip', label: t('components.sections.tooltip'), icon: SECTION_ICONS.tooltip },
                { id: 'dialog', label: t('components.sections.dialog'), icon: SECTION_ICONS.dialog },
                { id: 'toasts', label: t('components.sections.toasts'), icon: SECTION_ICONS.toasts },
                { id: 'dataGrid', label: t('components.sections.dataGrid'), icon: SECTION_ICONS.dataGrid },
                { id: 'breadcrumb', label: t('components.sections.breadcrumb'), icon: SECTION_ICONS.breadcrumb },
                { id: 'combobox', label: t('components.sections.combobox'), icon: SECTION_ICONS.combobox },
                { id: 'datePicker', label: t('components.sections.datePicker'), icon: SECTION_ICONS.datePicker },
                { id: 'timePicker', label: t('components.sections.timePicker'), icon: SECTION_ICONS.timePicker },
                { id: 'tree', label: t('components.sections.tree'), icon: SECTION_ICONS.tree },
                { id: 'skeleton', label: t('components.sections.skeleton'), icon: SECTION_ICONS.skeleton },
                { id: 'rating', label: t('components.sections.rating'), icon: SECTION_ICONS.rating },
                { id: 'infoLabel', label: t('components.sections.infoLabel'), icon: SECTION_ICONS.infoLabel },
                { id: 'interactionTag', label: t('components.sections.interactionTag'), icon: SECTION_ICONS.interactionTag },
                { id: 'linkText', label: t('components.sections.linkText'), icon: SECTION_ICONS.linkText },
                { id: 'table', label: t('components.sections.table'), icon: SECTION_ICONS.table },
                { id: 'image', label: t('components.sections.image'), icon: SECTION_ICONS.image },
                { id: 'overflow', label: t('components.sections.overflow'), icon: SECTION_ICONS.overflow },
            ],
        },
        {
            id: 'tsComponents',
            labelKey: 'components.sidebar.tsComponents',
            items: [
                { id: 'tsDataGrid', label: t('components.sections.tsDataGrid'), icon: SECTION_ICONS.tsDataGrid },
                { id: 'tsConfirmDialog', label: t('components.sections.tsConfirmDialog'), icon: SECTION_ICONS.tsConfirmDialog },
                { id: 'tsDatePicker', label: t('components.sections.tsDatePicker'), icon: SECTION_ICONS.tsDatePicker },
                { id: 'tsFileUpload', label: t('components.sections.tsFileUpload'), icon: SECTION_ICONS.tsFileUpload },
                { id: 'tsSearchInput', label: t('components.sections.tsSearchInput'), icon: SECTION_ICONS.tsSearchInput },
                { id: 'tsPageHeader', label: t('components.sections.tsPageHeader'), icon: SECTION_ICONS.tsPageHeader },
            ],
        },
    ]

    return (
        <div className={styles.layout}>
            <TsSidebar
                groups={SIDEBAR_GROUPS}
                activeSection={activeSection}
                onSectionSelect={setActiveSection}
                sectionRefs={sectionRefs}
            />

            <main className={styles.main}>
                <Text as="h1" size={800} weight="bold">
                    {t('components.pageTitle')}
                </Text>

                {/* Fluent UI sections */}
                <ButtonsSection sectionRef={buttonsRef} />
                <InputsSection sectionRef={formInputsRef} />
                <BadgesAvatarsSection sectionRef={badgesAvatarsRef} />
                <CardsSection sectionRef={cardsRef} />
                <TagsSection sectionRef={tagsRef} />
                <AccordionSection sectionRef={accordionRef} />
                <FeedbackSection sectionRef={feedbackRef} />
                <TooltipSection sectionRef={tooltipRef} />
                <DialogSection sectionRef={dialogRef} />
                <ToastsSection sectionRef={toastsRef} />
                <DataGridSection sectionRef={dataGridRef} />
                <BreadcrumbSection sectionRef={breadcrumbRef} />
                <ComboboxSection sectionRef={comboboxRef} />
                <DatePickerSection sectionRef={datePickerRef} />
                <TimePickerSection sectionRef={timePickerRef} />
                <TreeSection sectionRef={treeRef} />
                <SkeletonSection sectionRef={skeletonRef} />
                <RatingSection sectionRef={ratingRef} />
                <InfoLabelSection sectionRef={infoLabelRef} />
                <InteractionTagSection sectionRef={interactionTagRef} />
                <LinkTextSection sectionRef={linkTextRef} />
                <TableSection sectionRef={tableRef} />
                <ImageSection sectionRef={imageRef} />
                <OverflowSection sectionRef={overflowRef} />

                {/* TS component sections */}
                <TsDataGridSection sectionRef={tsDataGridRef} />
                <TsConfirmDialogSection sectionRef={tsConfirmDialogRef} />
                <TsDatePickerSection sectionRef={tsDatePickerRef} />
                <TsFileUploadSection sectionRef={tsFileUploadRef} />
                <TsSearchInputSection sectionRef={tsSearchInputRef} />
                <TsPageHeaderSection sectionRef={tsPageHeaderRef} />
            </main>
        </div>
    )
}
