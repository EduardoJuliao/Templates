import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    makeStyles,
    tokens,
    Text,
    Button,
    Accordion,
    AccordionItem,
    AccordionHeader,
    AccordionPanel,
    Tooltip,
} from '@fluentui/react-components'
import {
    ChevronDoubleLeftRegular,
    ChevronDoubleRightRegular,
    CursorClickRegular,
    FormNewRegular,
    BadgeRegular,
    CardUiRegular,
    TagRegular,
    LayoutCellFourRegular,
    ChatBubblesQuestionRegular,
    InfoRegular,
    WindowNewRegular,
    AlertOnRegular,
    TableRegular,
    NavigationRegular,
    ChevronCircleDownRegular,
    CalendarRegular,
    ClockRegular,
    TreeDeciduousRegular,
    TextBulletListSquareRegular,
    StarRegular,
    QuestionCircleRegular,
    TagMultipleRegular,
    TextFontRegular,
    TableSimpleRegular,
    ImageRegular,
    MoreHorizontalRegular,
    DataHistogramRegular,
    CheckmarkCircleRegular,
    CalendarEditRegular,
    ArrowUploadRegular,
    SearchRegular,
    DocumentHeaderRegular,
} from '@fluentui/react-icons'

const SIDEBAR_WIDTH = 240
const SIDEBAR_COLLAPSED_WIDTH = 52

const useStyles = makeStyles({
    sidebar: {
        display: 'flex',
        flexDirection: 'column',
        width: `${SIDEBAR_WIDTH}px`,
        minWidth: `${SIDEBAR_WIDTH}px`,
        backgroundColor: tokens.colorNeutralBackground2,
        borderInlineEndWidth: '1px',
        borderInlineEndStyle: 'solid',
        borderInlineEndColor: tokens.colorNeutralStroke2,
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        transition: 'width 0.2s ease, min-width 0.2s ease',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
    },
    sidebarCollapsed: {
        width: `${SIDEBAR_COLLAPSED_WIDTH}px`,
        minWidth: `${SIDEBAR_COLLAPSED_WIDTH}px`,
    },
    toggleRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderBottomColor: tokens.colorNeutralStroke2,
        flexShrink: 0,
    },
    groupLabel: {
        paddingInlineStart: tokens.spacingHorizontalS,
        color: tokens.colorNeutralForeground3,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacingHorizontalS,
        width: '100%',
        paddingInlineStart: tokens.spacingHorizontalM,
        paddingInlineEnd: tokens.spacingHorizontalS,
        paddingTop: tokens.spacingVerticalXS,
        paddingBottom: tokens.spacingVerticalXS,
        borderRadius: tokens.borderRadiusMedium,
        cursor: 'pointer',
        border: 'none',
        backgroundColor: 'transparent',
        color: tokens.colorNeutralForeground1,
        textAlign: 'start',
        transition: 'background-color 0.1s',
        ':hover': {
            backgroundColor: tokens.colorNeutralBackground3,
        },
    },
    navItemActive: {
        backgroundColor: tokens.colorBrandBackground2,
        ':hover': {
            backgroundColor: tokens.colorBrandBackground2Hover,
        },
    },
    navItemLabel: {
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        flex: 1,
    },
    navItemLabelActive: {
        color: tokens.colorBrandForeground1,
        fontWeight: tokens.fontWeightSemibold,
    },
    icon: {
        flexShrink: 0,
        color: tokens.colorNeutralForeground2,
    },
    iconActive: {
        color: tokens.colorBrandForeground1,
    },
    accordionPanel: {
        padding: `0 ${tokens.spacingHorizontalXS}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
    },
    collapsedIconsCol: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '2px',
        paddingTop: tokens.spacingVerticalXS,
        paddingBottom: tokens.spacingVerticalXS,
    },
})

export interface TsSidebarItem {
    id: string
    label: string
    icon: React.ReactElement
}

export interface TsSidebarGroup {
    id: string
    labelKey: string
    items: TsSidebarItem[]
}

export interface TsSidebarProps {
    groups: TsSidebarGroup[]
    activeSection: string
    onSectionSelect: (id: string) => void
    sectionRefs: Record<string, React.RefObject<HTMLDivElement>>
}

export function TsSidebar({ groups, activeSection, onSectionSelect, sectionRefs }: TsSidebarProps) {
    const styles = useStyles()
    const { t } = useTranslation()
    const [collapsed, setCollapsed] = useState(false)

    const handleItemClick = (id: string) => {
        const ref = sectionRefs[id]
        if (ref?.current) {
            ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        onSectionSelect(id)
    }

    // Collapsed mode: show icon-only buttons with tooltips
    if (collapsed) {
        return (
            <nav className={`${styles.sidebar} ${styles.sidebarCollapsed}`} aria-label="Component sections">
                <div className={styles.toggleRow}>
                    <Button
                        appearance="subtle"
                        size="small"
                        icon={<ChevronDoubleRightRegular />}
                        onClick={() => setCollapsed(false)}
                        aria-label="Expand sidebar"
                    />
                </div>
                <div className={styles.collapsedIconsCol}>
                    {groups.flatMap(g => g.items).map(item => (
                        <Tooltip key={item.id} content={item.label} relationship="label" positioning="after">
                            <Button
                                appearance={activeSection === item.id ? 'primary' : 'subtle'}
                                size="small"
                                icon={item.icon}
                                onClick={() => handleItemClick(item.id)}
                                aria-label={item.label}
                            />
                        </Tooltip>
                    ))}
                </div>
            </nav>
        )
    }

    return (
        <nav className={styles.sidebar} aria-label="Component sections">
            <div className={styles.toggleRow}>
                <Button
                    appearance="subtle"
                    size="small"
                    icon={<ChevronDoubleLeftRegular />}
                    onClick={() => setCollapsed(true)}
                    aria-label="Collapse sidebar"
                />
            </div>
            <Accordion multiple collapsible defaultOpenItems={groups.map(g => g.id)}>
                {groups.map(group => (
                    <AccordionItem key={group.id} value={group.id}>
                        <AccordionHeader size="small">
                            <Text size={100} weight="semibold" className={styles.groupLabel}>
                                {t(group.labelKey)}
                            </Text>
                        </AccordionHeader>
                        <AccordionPanel>
                            <div className={styles.accordionPanel}>
                                {group.items.map(item => (
                                    <button
                                        key={item.id}
                                        className={`${styles.navItem} ${activeSection === item.id ? styles.navItemActive : ''}`}
                                        onClick={() => handleItemClick(item.id)}
                                        aria-current={activeSection === item.id ? 'true' : undefined}
                                    >
                                        <span className={`${styles.icon} ${activeSection === item.id ? styles.iconActive : ''}`}>
                                            {item.icon}
                                        </span>
                                        <Text
                                            size={300}
                                            className={`${styles.navItemLabel} ${activeSection === item.id ? styles.navItemLabelActive : ''}`}
                                        >
                                            {item.label}
                                        </Text>
                                    </button>
                                ))}
                            </div>
                        </AccordionPanel>
                    </AccordionItem>
                ))}
            </Accordion>
        </nav>
    )
}

// Icon map for all sections
export const SECTION_ICONS: Record<string, React.ReactElement> = {
    buttons: <CursorClickRegular />,
    formInputs: <FormNewRegular />,
    badgesAvatars: <BadgeRegular />,
    cards: <CardUiRegular />,
    tags: <TagRegular />,
    accordion: <LayoutCellFourRegular />,
    feedback: <ChatBubblesQuestionRegular />,
    tooltip: <InfoRegular />,
    dialog: <WindowNewRegular />,
    toasts: <AlertOnRegular />,
    dataGrid: <TableRegular />,
    breadcrumb: <NavigationRegular />,
    combobox: <ChevronCircleDownRegular />,
    datePicker: <CalendarRegular />,
    timePicker: <ClockRegular />,
    tree: <TreeDeciduousRegular />,
    skeleton: <TextBulletListSquareRegular />,
    rating: <StarRegular />,
    infoLabel: <QuestionCircleRegular />,
    interactionTag: <TagMultipleRegular />,
    linkText: <TextFontRegular />,
    table: <TableSimpleRegular />,
    image: <ImageRegular />,
    overflow: <MoreHorizontalRegular />,
    tsDataGrid: <DataHistogramRegular />,
    tsConfirmDialog: <CheckmarkCircleRegular />,
    tsDatePicker: <CalendarEditRegular />,
    tsFileUpload: <ArrowUploadRegular />,
    tsSearchInput: <SearchRegular />,
    tsPageHeader: <DocumentHeaderRegular />,
}
