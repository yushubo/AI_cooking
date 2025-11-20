import './NavigationHint.css'

interface NavigationHintProps {
  currentStep: 1 | 2 | 3 | 4
}

const steps = [
  { number: 1, label: '输入食材' },
  { number: 2, label: '选择菜谱' },
  { number: 3, label: '烹饪挑战' },
  { number: 4, label: '完成' }
]

export const NavigationHint = ({ currentStep }: NavigationHintProps) => {
  return (
    <div className="navigation-hint">
      {steps.map((step, index) => (
        <div key={step.number} className="nav-step-wrapper">
          <div 
            className={`nav-step ${step.number === currentStep ? 'active' : ''} ${step.number < currentStep ? 'completed' : ''}`}
          >
            <div className="nav-step-number">
              {step.number < currentStep ? '✓' : step.number}
            </div>
            <div className="nav-step-label">{step.label}</div>
          </div>
          {index < steps.length - 1 && (
            <div className={`nav-arrow ${step.number < currentStep ? 'completed' : ''}`}>→</div>
          )}
        </div>
      ))}
    </div>
  )
}
