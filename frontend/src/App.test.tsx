import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

describe('LeadFlow Responsive Dashboard Shell', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders semantic landmarks (aside, nav, header, main) and all four LeadFlow stat cards', () => {
    render(<App />)

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getAllByRole('navigation', { name: 'Primary navigation' }).length).toBeGreaterThan(0)
    expect(screen.getByRole('complementary', { name: 'Sidebar navigation' })).toBeInTheDocument()

    expect(screen.getByText('Total Enquiries')).toBeInTheDocument()
    expect(screen.getByText('Interested Leads')).toBeInTheDocument()
    expect(screen.getByText('Paid Customers')).toBeInTheDocument()
    expect(screen.getByText('Follow-ups Due')).toBeInTheDocument()
  })

  it('persists and restores sidebar collapsed state in localStorage', () => {
    const { unmount } = render(<App />)

    const collapseBtn = screen.getByRole('button', { name: 'Collapse sidebar' })
    fireEvent.click(collapseBtn)

    expect(window.localStorage.getItem('leadflow.sidebar.collapsed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()

    unmount()
    render(<App />)

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
  })

  it('opens mobile drawer, traps focus while open, closes on Escape, and returns focus to hamburger', () => {
    render(<App />)

    const hamburger = screen.getByRole('button', { name: 'Open navigation menu' })
    fireEvent.click(hamburger)

    const drawer = screen.getByRole('complementary', { name: 'Mobile navigation drawer' })
    expect(drawer).toHaveAttribute('aria-hidden', 'false')

    const closeBtn = screen.getByRole('button', { name: 'Close navigation menu' })
    expect(document.activeElement).toBe(closeBtn)

    // Shift+Tab on first focusable element inside drawer wraps to last focusable inside drawer
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(drawer.contains(document.activeElement)).toBe(true)
    expect(document.activeElement).not.toBe(closeBtn)

    // Tab on last focusable wraps back to first focusable inside drawer
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(document.activeElement).toBe(closeBtn)

    // Escape closes drawer and returns focus to hamburger toggle
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(drawer).toHaveAttribute('aria-hidden', 'true')
    expect(document.activeElement).toBe(hamburger)
  })

  it('opens user-avatar menu and closes on Escape', () => {
    render(<App />)

    const avatarBtn = screen.getByRole('button', { name: /User menu for/i })
    fireEvent.click(avatarBtn)

    expect(screen.getByRole('menu', { name: 'User account options' })).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('menu', { name: 'User account options' })).not.toBeInTheDocument()
  })

  it('renders identical-height skeleton cards when loading', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Preview Skeletons' }))
    const skeletons = screen.getAllByRole('status')
    expect(skeletons).toHaveLength(4)
    skeletons.forEach((skeleton) => {
      expect(skeleton.className).toContain('h-36')
    })
  })
})
