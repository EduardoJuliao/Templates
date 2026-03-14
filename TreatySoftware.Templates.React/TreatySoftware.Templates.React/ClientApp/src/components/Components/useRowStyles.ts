import { makeStyles, tokens } from '@fluentui/react-components'

export const useRowStyles = makeStyles({
    row: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: tokens.spacingHorizontalM,
        alignItems: 'center',
    },
    cardGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: tokens.spacingHorizontalM,
    },
    cardBody: {
        color: tokens.colorNeutralForeground2,
        paddingLeft: tokens.spacingHorizontalM,
        paddingRight: tokens.spacingHorizontalM,
        paddingBottom: tokens.spacingVerticalM,
    },
    column: {
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalM,
        maxWidth: '360px',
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
