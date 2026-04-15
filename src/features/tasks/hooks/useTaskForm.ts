'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { fullTaskSchema, step1Schema, step2Schema, type TaskWizardData } from '@/features/tasks/types/schemas'

const TOTAL_STEPS = 3

export function useTaskForm() {
  const [currentStep, setCurrentStep] = useState(1)

  const form = useForm<TaskWizardData>({
    resolver: zodResolver(fullTaskSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      assigneeId: '',
      dueDate: '',
    },
    mode: 'onTouched',
  })

  async function goNext() {
    let valid = false

    if (currentStep === 1) {
      valid = await form.trigger(Object.keys(step1Schema.shape) as (keyof TaskWizardData)[])
    } else if (currentStep === 2) {
      valid = await form.trigger(Object.keys(step2Schema.shape) as (keyof TaskWizardData)[])
    } else {
      valid = true
    }

    if (valid) setCurrentStep((s) => Math.min(s + 1, TOTAL_STEPS))
  }

  function goPrev() {
    setCurrentStep((s) => Math.max(s - 1, 1))
  }

  function reset() {
    form.reset()
    setCurrentStep(1)
  }

  return {
    form,
    currentStep,
    totalSteps: TOTAL_STEPS,
    isFirstStep: currentStep === 1,
    isLastStep: currentStep === TOTAL_STEPS,
    goNext,
    goPrev,
    reset,
  }
}
