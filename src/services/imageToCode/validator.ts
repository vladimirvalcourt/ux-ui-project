import type { UISchema, Warning } from '../../store/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Validates schema and generated code
 */
export function validateSchema(schema: UISchema): { warnings: Warning[]; isValid: boolean } {
  const warnings: Warning[] = [];
  
  // Check for required fields
  if (!schema.metadata.screenType) {
    warnings.push({
      id: uuidv4(),
      severity: 'warning',
      message: 'Screen type not detected - using generic container',
      actionable: true,
    });
  }
  
  if (!schema.layoutTree) {
    warnings.push({
      id: uuidv4(),
      severity: 'error',
      message: 'Layout tree is empty - cannot generate code',
      actionable: true,
    });
  }
  
  // Check design tokens
  if (schema.designTokens.colors.length === 0) {
    warnings.push({
      id: uuidv4(),
      severity: 'info',
      message: 'No color tokens extracted - using defaults',
      actionable: false,
    });
  }
  
  return {
    warnings,
    isValid: warnings.filter(w => w.severity === 'error').length === 0,
  };
}
