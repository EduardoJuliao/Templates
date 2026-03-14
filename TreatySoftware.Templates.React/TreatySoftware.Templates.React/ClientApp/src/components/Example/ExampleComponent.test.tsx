import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { ExampleComponent } from './ExampleComponent'

const renderWithFluent = (ui: React.ReactElement) =>
    render(<FluentProvider theme={webLightTheme}>{ui}</FluentProvider>)

describe('ExampleComponent', () => {
    it('renders the component text', () => {
        renderWithFluent(<ExampleComponent />)
        expect(screen.getByText('Example Component')).toBeInTheDocument()
    })

    it('increments the counter on button click', async () => {
        const user = userEvent.setup()
        renderWithFluent(<ExampleComponent />)

        expect(screen.getByText('0')).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: /increment/i }))

        expect(screen.getByText('1')).toBeInTheDocument()
    })
})
