// Unit tests for useTaskForm hook
// Verifies step navigation, validation per step, and reset behavior.

import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTaskForm } from '../hooks/useTaskForm'

describe('useTaskForm', () => {
  it('starts at step 1', () => {
    const { result } = renderHook(() => useTaskForm())
    expect(result.current.currentStep).toBe(1)
    expect(result.current.isFirstStep).toBe(true)
    expect(result.current.isLastStep).toBe(false)
    expect(result.current.totalSteps).toBe(3)
  })

  it('does not advance to step 2 when title is empty (step 1 validation fails)', async () => {
    const { result } = renderHook(() => useTaskForm())

    await act(async () => {
      await result.current.goNext()
    })

    expect(result.current.currentStep).toBe(1)
  })

  it('advances to step 2 when step 1 fields are valid', async () => {
    const { result } = renderHook(() => useTaskForm())

    act(() => {
      result.current.form.setValue('title', '테스트 태스크')
      result.current.form.setValue('priority', 'high')
    })

    await act(async () => {
      await result.current.goNext()
    })

    expect(result.current.currentStep).toBe(2)
    expect(result.current.isFirstStep).toBe(false)
  })

  it('advances from step 2 to step 3 (step 2 has optional fields)', async () => {
    const { result } = renderHook(() => useTaskForm())

    // Step 1 → 2
    act(() => {
      result.current.form.setValue('title', '테스트 태스크')
      result.current.form.setValue('priority', 'medium')
    })
    await act(async () => { await result.current.goNext() })

    // Step 2 → 3
    await act(async () => { await result.current.goNext() })

    expect(result.current.currentStep).toBe(3)
    expect(result.current.isLastStep).toBe(true)
  })

  it('does not exceed the last step', async () => {
    const { result } = renderHook(() => useTaskForm())

    // Navigate to step 3
    act(() => {
      result.current.form.setValue('title', '태스크')
      result.current.form.setValue('priority', 'low')
    })
    await act(async () => { await result.current.goNext() })
    await act(async () => { await result.current.goNext() })
    await act(async () => { await result.current.goNext() })

    expect(result.current.currentStep).toBe(3)
  })

  it('goes back to previous step with goPrev', async () => {
    const { result } = renderHook(() => useTaskForm())

    act(() => {
      result.current.form.setValue('title', '태스크')
      result.current.form.setValue('priority', 'low')
    })
    await act(async () => { await result.current.goNext() })
    expect(result.current.currentStep).toBe(2)

    act(() => { result.current.goPrev() })
    expect(result.current.currentStep).toBe(1)
  })

  it('does not go below step 1 with goPrev', () => {
    const { result } = renderHook(() => useTaskForm())

    act(() => { result.current.goPrev() })
    expect(result.current.currentStep).toBe(1)
  })

  it('reset returns to step 1 and clears form values', async () => {
    const { result } = renderHook(() => useTaskForm())

    act(() => {
      result.current.form.setValue('title', '태스크')
      result.current.form.setValue('priority', 'high')
    })
    await act(async () => { await result.current.goNext() })
    expect(result.current.currentStep).toBe(2)

    act(() => { result.current.reset() })

    expect(result.current.currentStep).toBe(1)
    expect(result.current.form.getValues('title')).toBe('')
  })
})
