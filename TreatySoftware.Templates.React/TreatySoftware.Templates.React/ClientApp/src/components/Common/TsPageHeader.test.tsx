import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FluentProvider, webLightTheme, Button } from '@fluentui/react-components'
import { TsPageHeader } from './TsPageHeader'

const renderWithFluent = (ui: React.ReactElement) =>
    render(<FluentProvider theme={webLightTheme}>{ui}</FluentProvider>)

describe('TsPageHeader', () => {
    it('renders the title', () => {
        renderWithFluent(<TsPageHeader title="Dashboard" />)
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
    })

    it('renders subtitle when provided', () => {
        renderWithFluent(<TsPageHeader title="Dashboard" subtitle="Overview of your data" />)
        expect(screen.getByText('Overview of your data')).toBeInTheDocument()
    })

    it('does not render subtitle when omitted', () => {
        renderWithFluent(<TsPageHeader title="Dashboard" />)
        expect(screen.queryByText('Overview of your data')).not.toBeInTheDocument()
    })

    it('renders breadcrumb labels', () => {
        renderWithFluent(
            <TsPageHeader
                title="Detail"
                breadcrumbs={[
                    { label: 'Home' },
                    { label: 'Settings' },
                    { label: 'Detail' },
                ]}
            />
        )
        expect(screen.getByText('Home')).toBeInTheDocument()
        expect(screen.getByText('Settings')).toBeInTheDocument()
        expect(screen.getByText('Detail')).toBeInTheDocument()
    })

    it('calls breadcrumb onClick when clicked', async () => {
        const user = userEvent.setup()
        const onClick = vi.fn()
        renderWithFluent(
            <TsPageHeader
                title="Detail"
                breadcrumbs={[
                    { label: 'Home', onClick },
                    { label: 'Detail' },
                ]}
            />
        )
        await user.click(screen.getByText('Home'))
        expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('renders actions element', () => {
        renderWithFluent(
            <TsPageHeader
                title="With Actions"
                actions={<Button>New Item</Button>}
            />
        )
        expect(screen.getByRole('button', { name: /new item/i })).toBeInTheDocument()
    })

    it('does not render breadcrumbs section when breadcrumbs is undefined', () => {
        renderWithFluent(<TsPageHeader title="No Breadcrumbs" />)
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    })
})
