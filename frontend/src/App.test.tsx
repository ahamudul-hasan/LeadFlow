import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

describe('LeadFlow Dark Enterprise Dashboard & Phase 1 Journey', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders semantic landmarks, grouped sidebar, breadcrumb, sparklines, AI insight bar, and enquiries table', () => {
    render(<App />)

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar navigation' })
    expect(sidebar).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent('Overview')

    expect(within(sidebar).getByText('Main Menu')).toBeInTheDocument()
    expect(within(sidebar).getByText('Leads & Pipeline')).toBeInTheDocument()
    expect(within(sidebar).getByText('Knowledge & AI')).toBeInTheDocument()
    expect(within(sidebar).getByText('Pro Plan')).toBeInTheDocument()

    expect(screen.getByText('Total Enquiries')).toBeInTheDocument()
    expect(screen.getByText('Monthly Lead Volume vs. Qualified Leads')).toBeInTheDocument()
    expect(screen.getByText(/Bangla & Banglish accuracy within 2\.3%/i)).toBeInTheDocument()
    expect(screen.getByText('Recent Enquiries')).toBeInTheDocument()

    // Mobile drawer focus trap & Escape restore
    const hamburger = screen.getByRole('button', { name: 'Open navigation menu' })
    fireEvent.click(hamburger)
    const drawer = screen.getByRole('complementary', { name: 'Mobile navigation drawer' })
    expect(drawer).toHaveAttribute('aria-hidden', 'false')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(drawer).toHaveAttribute('aria-hidden', 'true')
    expect(document.activeElement).toBe(hamburger)
  })

  it('supports login validation, sign out, and sign back in', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /User menu for/i }))
    fireEvent.click(screen.getByRole('menuitem', { name: /Sign out/i }))
    expect(screen.getByRole('heading', { name: /Sign in to AI LeadFlow CRM/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/valid work email/i)

    fireEvent.click(screen.getByRole('button', { name: 'Fill Staff' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeInTheDocument()
  })

  it('navigates across all CRM pages and enforces Responsible AI guardrails', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Preview Skeletons' }))
    expect(screen.getAllByRole('status').length).toBeGreaterThanOrEqual(4)
    fireEvent.click(screen.getByRole('button', { name: 'Show Loaded Cards' }))

    // Unified Inbox: abstention + non-autofocused Approve
    fireEvent.click(screen.getAllByRole('button', { name: /Unified Inbox/i })[0])
    expect(screen.getByRole('heading', { name: 'Unified Inbox' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Tahmina Akter/i }))
    expect(screen.getByText('Not enough evidence — staff confirmation needed')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Rafi Ahmed/i }))
    const approveBtn = screen.getByRole('button', { name: /Approve & Queue Send/i })
    expect(document.activeElement).not.toBe(approveBtn)
    fireEvent.click(approveBtn)
    expect(screen.getByText(/Decision recorded:/i)).toBeInTheDocument()

    // AI Reply Assistant
    fireEvent.click(screen.getAllByRole('button', { name: /AI Reply Assistant/i })[0])
    expect(screen.getByRole('heading', { name: 'AI Reply Assistant' })).toBeInTheDocument()

    // Lead Pipeline
    fireEvent.click(screen.getAllByRole('button', { name: /Lead Pipeline/i })[0])
    expect(screen.getByRole('heading', { name: /Lead Pipeline/i })).toBeInTheDocument()

    // Leads Table: add lead
    fireEvent.click(screen.getAllByRole('button', { name: /Leads Table/i })[0])
    fireEvent.click(screen.getByRole('button', { name: 'Add Lead' }))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Imran Hossain' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save Lead' }))
    expect(screen.getByText('Imran Hossain')).toBeInTheDocument()

    // Follow-ups
    fireEvent.click(screen.getAllByRole('button', { name: /Follow-ups/i })[0])
    expect(screen.getByText(/Blocked by do_not_contact opt-out rule/i)).toBeInTheDocument()

    // Knowledge Base
    fireEvent.click(screen.getAllByRole('button', { name: /Knowledge Base/i })[0])
    expect(screen.getByRole('heading', { name: 'Knowledge Base' })).toBeInTheDocument()

    // Reports
    fireEvent.click(screen.getAllByRole('button', { name: /Reports/i })[0])
    expect(screen.getByText(/Every number verified against SQL/i)).toBeInTheDocument()

    // AI Quality Admin vs Staff RBAC
    fireEvent.click(screen.getAllByRole('button', { name: /AI Quality/i })[0])
    expect(screen.getByText(/Gate 0 Fairness Check/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /User menu for/i }))
    fireEvent.click(screen.getByRole('menuitem', { name: /Switch to Staff preview/i }))
    expect(screen.getByText('Admin role required')).toBeInTheDocument()

    // Settings & Audit Log
    fireEvent.click(screen.getAllByRole('button', { name: /Settings & Logs/i })[0])
    expect(screen.getByRole('heading', { name: /Settings & Audit Log/i })).toBeInTheDocument()
    expect(screen.getByText(/Imran Hossain/)).toBeInTheDocument()
  })
})
